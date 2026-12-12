import crypto from 'crypto';
import GuideConversation from './guide-conversation.model.js';
import PointOfInterest from '../points-of-interest/point-of-interest.model.js';
import HeritageHouse from '../heritage-houses/heritage-house.model.js';
import TourRoute from '../tour-routes/tour-route.model.js';
import { ok, fail } from '../../helpers/response.js';

const STOPWORDS = new Set([
  'que', 'como', 'donde', 'cual', 'cuales', 'para', 'por', 'con', 'sin', 'los', 'las',
  'una', 'uno', 'unos', 'unas', 'del', 'esta', 'este', 'esto', 'hay', 'puedo', 'puede',
  'quiero', 'visitar', 'conocer', 'sobre', 'más', 'mas', 'centro', 'histórico', 'historico',
  'coro', 'guía', 'guia', 'turístico', 'turistico', 'recomienda', 'recomiendas'
]);

const normalize = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function termsFrom(message) {
  const variants = new Set();
  for (const term of normalize(message)
    .split(/[^a-z0-9áéíóúñ]+/i)
    .map((item) => item.trim())
    .filter((item) => item.length > 2 && !STOPWORDS.has(item))
    .slice(0, 8)) {
    variants.add(term);
    if (term.endsWith('es')) variants.add(term.slice(0, -2));
    if (term.endsWith('s')) variants.add(term.slice(0, -1));
  }
  return [...variants].filter(Boolean);
}

function regexFor(terms) {
  return new RegExp(terms.map(escapeRegex).join('|'), 'i');
}

async function searchKnowledge(message) {
  const terms = termsFrom(message);
  const rx = terms.length ? regexFor(terms) : null;

  const poiFilter = { status: true, publicationStatus: 'published' };
  const houseFilter = { status: true, publicationStatus: 'published' };
  const routeFilter = { status: true, publicationStatus: 'published' };

  if (rx) {
    poiFilter.$or = [
      { name: rx }, { category: rx }, { shortDescription: rx }, { description: rx },
      { history: rx }, { tags: rx }, { 'location.address': rx }
    ];
    houseFilter.$or = [
      { name: rx }, { code: rx }, { shortDescription: rx }, { history: rx },
      { ownersHistory: rx }, { tags: rx }, { address: rx }
    ];
    routeFilter.$or = [
      { name: rx }, { description: rx }, { theme: rx }, { 'stops.title': rx }
    ];
  }

  const [points, houses, routes] = await Promise.all([
    PointOfInterest.find(poiFilter).sort({ isFeatured: -1, name: 1 }).limit(5),
    HeritageHouse.find(houseFilter).sort({ isFeatured: -1, name: 1 }).limit(5),
    TourRoute.find(routeFilter).sort({ isFeatured: -1, name: 1 }).limit(3)
  ]);

  if (!points.length && !houses.length && !routes.length) {
    const [featuredPoints, featuredHouses, featuredRoutes] = await Promise.all([
      PointOfInterest.find({ status: true, publicationStatus: 'published', isFeatured: true })
        .sort({ name: 1 }).limit(3),
      HeritageHouse.find({ status: true, publicationStatus: 'published', isFeatured: true })
        .sort({ name: 1 }).limit(3),
      TourRoute.find({ status: true, publicationStatus: 'published', isFeatured: true })
        .sort({ name: 1 }).limit(2)
    ]);
    return { points: featuredPoints, houses: featuredHouses, routes: featuredRoutes, fallback: true };
  }

  return { points, houses, routes, fallback: false };
}

function buildSources({ points, houses, routes }) {
  return [
    ...points.map((item) => ({
      entity: 'PointOfInterest',
      id: item._id,
      title: item.name,
      url: `/puntos-de-interes/${item.slug || item._id}`
    })),
    ...houses.map((item) => ({
      entity: 'HeritageHouse',
      id: item._id,
      title: item.name,
      url: `/casonas/${item.slug || item._id}`
    })),
    ...routes.map((item) => ({
      entity: 'TourRoute',
      id: item._id,
      title: item.name,
      url: `/recorridos/${item.slug || item._id}`
    }))
  ];
}

function localAnswer({ points, houses, routes, fallback }, language) {
  const lines = [];

  if (language === 'en') {
    lines.push('I am the intelligent guide of the Historic Center of Coro. These are my recommendations:');
    if (points.length) lines.push(`Points of interest: ${points.map((item) => item.name).join(', ')}.`);
    if (houses.length) lines.push(`Heritage houses: ${houses.map((item) => item.name).join(', ')}.`);
    if (routes.length) lines.push(`Walking routes: ${routes.map((item) => `${item.name} (${item.durationMinutes || 60} min)`).join(', ')}.`);
    if (fallback) lines.push('Ask me for a category, a casona, a route or a specific place to get more detail.');
    return lines.join(' ');
  }

  lines.push('Soy el guía inteligente del Centro Histórico de Coro. Estas son mis recomendaciones:');
  if (points.length) {
    lines.push(`Puntos de interés: ${points.map((item) => item.name).join(', ')}.`);
  }
  if (houses.length) {
    lines.push(`Casonas patrimoniales: ${houses.map((item) => item.name).join(', ')}.`);
  }
  if (routes.length) {
    lines.push(`Recorridos: ${routes.map((item) => `${item.name} (${item.durationMinutes || 60} min)`).join(', ')}.`);
  }
  if (fallback) {
    lines.push('Pregúntame por una categoría, una casona, un recorrido o un lugar concreto para darte más detalle.');
  }
  return lines.join(' ');
}

async function externalAnswer(message, context, language) {
  const apiKey = process.env.GUIDE_LLM_API_KEY;
  if (!apiKey) return null;

  const baseUrl = process.env.GUIDE_LLM_BASE_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.GUIDE_MODEL || 'gpt-4o-mini';
  const system = language === 'en'
    ? 'You are an autonomous tourist guide for the Historic Center of Coro, Venezuela. Answer using only the provided context. Be concise and cite places by name.'
    : 'Eres un guía turístico autónomo del Centro Histórico de Coro, Venezuela. Responde usando únicamente el contexto entregado. Sé breve y menciona los lugares por su nombre.';

  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: `Contexto:\n${JSON.stringify(context)}\n\nPregunta: ${message}` }
      ]
    }),
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`Proveedor LLM respondió ${response.status}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  return typeof content === 'string' && content.trim() ? content.trim() : null;
}

function plainContext({ points, houses, routes }) {
  return {
    pointsOfInterest: points.map((item) => ({
      name: item.name,
      category: item.category,
      description: item.shortDescription || item.description,
      address: item.location?.address
    })),
    heritageHouses: houses.map((item) => ({
      name: item.name,
      code: item.code,
      description: item.shortDescription || item.history,
      address: item.address || item.location?.address
    })),
    routes: routes.map((item) => ({
      name: item.name,
      theme: item.theme,
      durationMinutes: item.durationMinutes,
      stops: item.stops?.map((stop) => stop.title)
    }))
  };
}

export async function chat(req, res) {
  const { message, sessionId: incomingSessionId, language = 'es' } = req.body;
  const sessionId = incomingSessionId || crypto.randomUUID();

  let conversation = await GuideConversation.findOne({ sessionId, status: true });
  if (!conversation) {
    conversation = new GuideConversation({
      sessionId,
      userId: req.user?.id || null,
      language
    });
  }

  const knowledge = await searchKnowledge(message);
  const sources = buildSources(knowledge);
  let reply = localAnswer(knowledge, language);
  let provider = 'local';

  try {
    const external = await externalAnswer(message, plainContext(knowledge), language);
    if (external) {
      reply = external;
      provider = 'external';
    }
  } catch (error) {
    console.warn('[guide] proveedor externo no disponible:', error.message);
  }

  conversation.messages.push({ role: 'user', content: message });
  conversation.messages.push({
    role: 'assistant',
    content: reply,
    sources,
    provider
  });
  conversation.provider = provider;
  conversation.language = language;

  const context = conversation.context || {};
  const ids = (entity) => sources.filter((source) => source.entity === entity).map((source) => source.id);
  conversation.context = {
    pointOfInterestIds: [...new Set([...(context.pointOfInterestIds || []).map(String), ...ids('PointOfInterest')])],
    heritageHouseIds: [...new Set([...(context.heritageHouseIds || []).map(String), ...ids('HeritageHouse')])],
    routeIds: [...new Set([...(context.routeIds || []).map(String), ...ids('TourRoute')])]
  };

  await conversation.save();

  return ok(res, {
    sessionId: conversation.sessionId,
    reply,
    sources,
    provider,
    messageCount: conversation.messages.length
  });
}

export async function getSession(req, res) {
  const conversation = await GuideConversation.findOne({
    sessionId: req.params.sessionId,
    status: true
  });
  if (!conversation) return fail(res, 404, 'NOT_FOUND', 'Conversación no encontrada');

  const owner = conversation.userId?.toString();
  if (owner && req.user?.id !== owner && req.user?.role !== 'admin') {
    return fail(res, 403, 'FORBIDDEN', 'No tienes permisos para ver esta conversación');
  }

  return ok(res, conversation);
}

export async function listSessions(req, res) {
  const filter = { status: true };
  if (req.user.role !== 'admin') filter.userId = req.user.id;

  const items = await GuideConversation.find(filter)
    .sort({ updatedAt: -1 })
    .limit(50);
  return ok(res, { items, total: items.length });
}

export async function deleteSession(req, res) {
  const conversation = await GuideConversation.findOne({ sessionId: req.params.sessionId, status: true });
  if (!conversation) return fail(res, 404, 'NOT_FOUND', 'Conversación no encontrada');

  const owner = conversation.userId?.toString();
  if (owner && req.user.id !== owner && req.user.role !== 'admin') {
    return fail(res, 403, 'FORBIDDEN', 'No tienes permisos para borrar esta conversación');
  }

  conversation.status = false;
  conversation.deletedAt = new Date();
  await conversation.save();
  return ok(res, { sessionId: conversation.sessionId, deleted: true });
}
