import PointOfInterest from '../points-of-interest/point-of-interest.model.js';
import HeritageHouse from '../heritage-houses/heritage-house.model.js';
import TourRoute from '../tour-routes/tour-route.model.js';
import { ok } from '../../helpers/response.js';

const normalize = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

function interestTerms(query) {
  return String(query || '')
    .split(/[,\s]+/)
    .map((term) => normalize(term).trim())
    .filter((term) => term.length > 2);
}

function matchesInterests(text, terms) {
  if (!terms.length) return 0;
  const haystack = normalize(text);
  return terms.reduce((score, term) => (haystack.includes(term) ? score + 3 : score), 0);
}

function reasonFor(item, terms, category) {
  if (category && item.category === category) return `Coincide con la categoría ${category}`;
  const matched = terms.find((term) => normalize(`${item.name} ${item.description || ''} ${item.tags || ''}`).includes(term));
  if (matched) return `Relacionado con "${matched}"`;
  if (item.isFeatured) return 'Lugar destacado del Centro Histórico';
  return 'Recomendado para tu visita';
}

export async function recommend(req, res) {
  const terms = interestTerms(req.query.interests);
  const category = req.query.category ? String(req.query.category) : null;
  const minutes = Math.max(0, parseInt(req.query.minutes, 10) || 0);
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));

  const [points, houses, routes] = await Promise.all([
    PointOfInterest.find({ status: true, publicationStatus: 'published' }),
    HeritageHouse.find({ status: true, publicationStatus: 'published' }),
    TourRoute.find({ status: true, publicationStatus: 'published' })
  ]);

  const candidates = [
    ...points.map((item) => {
      let score = 1 + (item.isFeatured ? 2 : 0);
      if (category && item.category === category) score += 5;
      score += matchesInterests(
        `${item.name} ${item.category} ${item.shortDescription || ''} ${item.description || ''} ${(item.tags || []).join(' ')}`,
        terms
      );
      return {
        type: 'PointOfInterest',
        id: item._id,
        title: item.name,
        subtitle: item.category,
        description: item.shortDescription || item.description || '',
        image: item.images?.[0] || null,
        location: item.location,
        url: `/puntos-de-interes/${item.slug || item._id}`,
        score,
        reason: reasonFor(item, terms, category)
      };
    }),
    ...houses.map((item) => {
      let score = 1 + (item.isFeatured ? 2 : 0);
      score += matchesInterests(
        `${item.name} ${item.code} ${item.heritageLevel} ${item.shortDescription || ''} ${item.history || ''} ${(item.tags || []).join(' ')}`,
        terms
      );
      return {
        type: 'HeritageHouse',
        id: item._id,
        title: item.name,
        subtitle: `Casona ${item.heritageLevel}`,
        description: item.shortDescription || item.history || '',
        image: item.facadeImageUrl || item.images?.[0] || null,
        location: item.location,
        url: `/casonas/${item.slug || item._id}`,
        score,
        reason: reasonFor(item, terms, category)
      };
    }),
    ...routes.map((item) => {
      let score = 1 + (item.isFeatured ? 2 : 0);
      if (minutes && item.durationMinutes && item.durationMinutes <= minutes) score += 3;
      if (category && item.theme === category) score += 3;
      score += matchesInterests(
        `${item.name} ${item.theme} ${item.description || ''} ${(item.stops || []).map((stop) => stop.title).join(' ')}`,
        terms
      );
      return {
        type: 'TourRoute',
        id: item._id,
        title: item.name,
        subtitle: item.theme,
        description: item.description || '',
        image: item.images?.[0] || null,
        location: item.stops?.[0]?.title || null,
        url: `/recorridos/${item.slug || item._id}`,
        durationMinutes: item.durationMinutes,
        stops: item.stops?.length || 0,
        score,
        reason: reasonFor(item, terms, category)
      };
    })
  ];

  candidates.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

  return ok(res, {
    criteria: { interests: terms, category, minutes, limit },
    items: candidates.slice(0, limit).map(({ score, ...item }) => item)
  });
}
