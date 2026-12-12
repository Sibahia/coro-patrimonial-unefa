import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const uploadsRoot = fileURLToPath(new URL('../uploads/', import.meta.url));
const createdFiles = [];

let mongo;
let server;
let base;
let User;
let adminToken;
let editorToken;
let guideToken;
let citizenToken;

function trackUpload(url) {
  const file = path.join(uploadsRoot, url.replace(/^\/uploads\//, ''));
  createdFiles.push(file);
  return file;
}

async function request(route, options = {}) {
  const headers = {};
  const isForm = options.body instanceof FormData;

  if (options.raw !== undefined || (!isForm && options.body !== undefined)) {
    headers['content-type'] = 'application/json';
  }
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.origin) headers.origin = options.origin;

  const body = options.raw !== undefined
    ? options.raw
    : options.body === undefined
      ? undefined
      : isForm ? options.body : JSON.stringify(options.body);

  const response = await fetch(`${base}${route}`, {
    method: options.method || 'GET',
    headers,
    body
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // No JSON
  }
  return { response, data };
}

async function login(email, password = 'password123') {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password }
  });
  assert.equal(result.response.status, 200, JSON.stringify(result.data));
  return result.data.data.accessToken;
}

function form(fields, files = []) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  for (const file of files) {
    data.append(file.field, new Blob([file.content || 'contenido de prueba'], { type: file.mime }), file.name);
  }
  return data;
}

before(async () => {
  process.env.NODE_ENV = 'test';
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.JWT_ACCESS_SECRET = 'api-test-access-secret';
  process.env.JWT_REFRESH_SECRET = 'api-test-refresh-secret';
  process.env.PORT = '0';
  process.env.CORS_ORIGINS = 'http://localhost:4200';

  const { default: WebServer } = await import('../bin/server.js');
  const userModel = await import('../api/users/model.js');
  User = userModel.default;

  server = new WebServer();
  const port = await server.listen();
  base = `http://127.0.0.1:${port}`;

  const passwordHash = await bcrypt.hash('password123', 10);
  await User.create([
    { name: 'Admin API', email: 'admin@api.test', passwordHash, role: 'admin' },
    { name: 'Editor API', email: 'editor@api.test', passwordHash, role: 'editor' },
    { name: 'Guide API', email: 'guide@api.test', passwordHash, role: 'guide' },
    { name: 'Citizen API', email: 'citizen@api.test', passwordHash, role: 'citizen' }
  ]);

  adminToken = await login('admin@api.test');
  editorToken = await login('editor@api.test');
  guideToken = await login('guide@api.test');
  citizenToken = await login('citizen@api.test');
});

after(async () => {
  await Promise.allSettled(createdFiles.map((file) => fs.unlink(file).catch(() => {})));
  await mongoose.disconnect().catch(() => {});
  if (server) {
    server.server.closeAllConnections?.();
    await new Promise((resolve) => server.server.close(resolve));
  }
  if (mongo) await mongo.stop();
});

test('health y sanitización NoSQL responden según contrato', async () => {
  const health = await request('/api/health');
  assert.equal(health.response.status, 200);
  assert.equal(health.data.ok, true);
  assert.equal(health.data.data.status, 'ok');

  const missing = await request('/api/no-existe');
  assert.equal(missing.response.status, 404);
  assert.equal(missing.data.error.code, 'NOT_FOUND');

  const nosqlAttempt = await request('/api/auth/login', {
    method: 'POST',
    body: { email: { $ne: '' }, password: 'password123' }
  });
  assert.equal(nosqlAttempt.response.status, 400);
  assert.equal(nosqlAttempt.data.error.code, 'VALIDATION_ERROR');
});

test('CORS solo acepta orígenes de la lista blanca', async () => {
  const allowed = await request('/api/health', { origin: 'http://localhost:4200' });
  assert.equal(allowed.response.headers.get('access-control-allow-origin'), 'http://localhost:4200');

  const denied = await request('/api/health', { origin: 'http://evil.test' });
  assert.equal(denied.response.status, 403);
});

test('users: alta, edición, baja lógica con status Boolean y rechazo de login', async () => {
  const email = `usuario-${Date.now()}@api.test`;
  const created = await request('/api/users', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Guía Temporal', email, password: 'password123', role: 'guide' }
  });
  assert.equal(created.response.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.data.status, true);
  const id = created.data.data.id;

  const removed = await request(`/api/users/${id}`, { method: 'DELETE', token: adminToken });
  assert.equal(removed.response.status, 200);
  assert.equal(removed.data.data.status, false);

  const loginRemoved = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password: 'password123' }
  });
  assert.equal(loginRemoved.response.status, 401);
});

test('monuments: Zod, conservationStatus, publicationStatus, borrado lógico e imágenes', async () => {
  const invalid = await request('/api/monuments', {
    method: 'POST',
    token: editorToken,
    body: { title: 'Inválido', code: 'BAD', category: 'Desconocida', constructionType: 'Tapia' }
  });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.data.error.code, 'VALIDATION_ERROR');

  const draft = await request('/api/monuments', {
    method: 'POST',
    token: editorToken,
    body: {
      title: 'Casona Borrador',
      code: `MON-DRAFT-${Date.now()}`,
      category: 'Casona',
      constructionType: 'Adobe',
      conservationStatus: 'Deteriorado',
      publicationStatus: 'draft',
      location: { lat: 11.405, lng: -69.674, address: 'Calle Zamora' }
    }
  });
  assert.equal(draft.response.status, 201, JSON.stringify(draft.data));
  assert.equal(draft.data.data.status, true);
  const draftId = draft.data.data._id;

  const publicDraft = await request(`/api/monuments/${draftId}`);
  assert.equal(publicDraft.response.status, 404);

  const multiImg = await request('/api/monuments', {
    method: 'POST',
    token: adminToken,
    body: form(
      {
        title: 'Casona con Fotos',
        code: `MON-IMG-${Date.now()}`,
        category: 'Casona',
        constructionType: 'Tapia',
        location: JSON.stringify({ lat: 11.406, lng: -69.675, address: 'Centro' })
      },
      [
        { field: 'images', name: 'uno.png', mime: 'image/png' },
        { field: 'images', name: 'dos.jpg', mime: 'image/jpeg' }
      ]
    )
  });
  assert.equal(multiImg.response.status, 201, JSON.stringify(multiImg.data));
  assert.equal(multiImg.data.data.images.length, 2);
  for (const url of multiImg.data.data.images) {
    await assert.doesNotReject(() => fs.access(trackUpload(url)));
  }

  const removed = await request(`/api/monuments/${multiImg.data.data._id}`, {
    method: 'DELETE',
    token: editorToken
  });
  assert.equal(removed.response.status, 200);
  assert.equal(removed.data.data.status, false);

  const afterDelete = await request(`/api/monuments/${multiImg.data.data._id}`, { token: adminToken });
  assert.equal(afterDelete.response.status, 404);
});

test('pois y tours: creación, filtros, población de paradas y visibilidad pública', async () => {
  const monument = await request('/api/monuments', {
    method: 'POST',
    token: editorToken,
    body: {
      title: 'Catedral Test',
      code: `MON-TOUR-${Date.now()}`,
      category: 'Religioso',
      constructionType: 'Mampostería',
      location: { lat: 11.4079, lng: -69.6753, address: 'Plaza Bolívar' },
      publicationStatus: 'published'
    }
  });
  assert.equal(monument.response.status, 201);

  const poi = await request('/api/pois', {
    method: 'POST',
    token: editorToken,
    body: {
      name: 'Posada Colonial Test',
      code: `POI-${Date.now()}`,
      category: 'Posada',
      location: { lat: 11.4058, lng: -69.6742, address: 'Calle Federación' },
      isPartner: true,
      isFeatured: true,
      tags: ['posada'],
      publicationStatus: 'published'
    }
  });
  assert.equal(poi.response.status, 201, JSON.stringify(poi.data));

  const tour = await request('/api/tours', {
    method: 'POST',
    token: editorToken,
    body: {
      title: 'Recorrido Colonial Test',
      code: `TOUR-${Date.now()}`,
      theme: 'Colonial',
      estimatedMinutes: 60,
      distanceMeters: 900,
      monumentIds: [monument.data.data._id],
      poiIds: [poi.data.data._id],
      waypoints: [
        { order: 1, label: 'Catedral', lat: 11.4079, lng: -69.6753, monumentId: monument.data.data._id }
      ],
      publicationStatus: 'published'
    }
  });
  assert.equal(tour.response.status, 201, JSON.stringify(tour.data));

  const publicTour = await request(`/api/tours/${tour.data.data._id}`);
  assert.equal(publicTour.response.status, 200);
  assert.equal(publicTour.data.data.monumentIds[0].title, 'Catedral Test');
  assert.equal(publicTour.data.data.poiIds[0].name, 'Posada Colonial Test');
});

test('incidents: reporte ciudadano con regex venezolano, foto, Socket.IO y transición de estado', async () => {
  const badPhone = await request('/api/incidents', {
    method: 'POST',
    body: {
      reporterName: 'Ciudadano',
      reporterPhone: '12345',
      description: 'Grieta en muro lateral de la casona.',
      gpsLocation: { lat: 11.405, lng: -69.674 }
    }
  });
  assert.equal(badPhone.response.status, 400);
  assert.equal(badPhone.data.error.code, 'VALIDATION_ERROR');

  const realIo = server.app.get('io');
  const emitted = [];
  server.app.set('io', { emit: (event, payload) => emitted.push({ event, payload }) });

  let createdId;
  try {
    const created = await request('/api/incidents', {
      method: 'POST',
      body: form(
        {
          reporterName: 'Carlos Pérez',
          reporterPhone: '0414-1234567',
          damageType: 'Grieta',
          severity: 'Alta',
          description: 'Grieta vertical visible en la fachada principal de tapia.',
          gpsLocation: JSON.stringify({ lat: 11.4063, lng: -69.6761, address: 'Calle Zamora' })
        },
        [{ field: 'photo', name: 'grieta.jpg', mime: 'image/jpeg' }]
      )
    });
    assert.equal(created.response.status, 201, JSON.stringify(created.data));
    assert.equal(created.data.data.incidentStatus, 'Registrada');
    assert.equal(created.data.data.status, true);
    assert.ok(created.data.data.photoUrl);
    trackUpload(created.data.data.photoUrl);
    createdId = created.data.data._id;
  } finally {
    server.app.set('io', realIo);
  }

  assert.ok(emitted.some((e) => e.event === 'new_incident' && e.payload._id.toString() === createdId));

  const forbiddenUpdate = await request(`/api/incidents/${createdId}`, {
    method: 'PUT',
    token: citizenToken,
    body: { incidentStatus: 'Resuelta' }
  });
  assert.equal(forbiddenUpdate.response.status, 403);

  const updated = await request(`/api/incidents/${createdId}`, {
    method: 'PUT',
    token: guideToken,
    body: { incidentStatus: 'En Inspección', resolutionNotes: 'Equipo técnico en ruta.' }
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.data.incidentStatus, 'En Inspección');
});

test('events: ciclo draft → published → finished separado de status Boolean', async () => {
  const payload = {
    title: `Visita Guiada ${Date.now()}`,
    startAt: new Date(Date.now() + 86400000).toISOString(),
    venue: { name: 'Plaza San Clemente', city: 'Santa Ana de Coro' },
    category: 'Visita Guiada',
    eventStatus: 'draft'
  };

  const draft = await request('/api/events', {
    method: 'POST',
    token: guideToken,
    body: payload
  });
  assert.equal(draft.response.status, 201, JSON.stringify(draft.data));
  assert.equal(draft.data.data.status, true);
  assert.equal(draft.data.data.eventStatus, 'draft');
  const id = draft.data.data._id;

  const publicBefore = await request(`/api/events/${id}`);
  assert.equal(publicBefore.response.status, 404);

  const published = await request(`/api/events/${id}`, {
    method: 'PUT',
    token: editorToken,
    body: { ...payload, eventStatus: 'published' }
  });
  assert.equal(published.response.status, 200);
  assert.equal(published.data.data.eventStatus, 'published');

  const publicAfter = await request(`/api/events/${id}`);
  assert.equal(publicAfter.response.status, 200);

  const missingVenue = await request('/api/events', {
    method: 'POST',
    token: editorToken,
    body: { title: 'Sin lugar', startAt: new Date().toISOString(), eventStatus: 'published' }
  });
  assert.equal(missingVenue.response.status, 400);
});

test('uploads y guía turístico (/api/guide/summary) funcionan según contrato', async () => {
  const uploaded = await request('/api/uploads', {
    method: 'POST',
    token: editorToken,
    body: form({ folder: 'images' }, [{ field: 'file', name: 'coro.png', mime: 'image/png', content: 'img' }])
  });
  assert.equal(uploaded.response.status, 201, JSON.stringify(uploaded.data));
  assert.equal(uploaded.data.data.status, true);
  trackUpload(uploaded.data.data.url);

  const guide = await request('/api/guide/summary');
  assert.equal(guide.response.status, 200);
  assert.equal(guide.data.data.destination.unescoSince, 1993);
  assert.ok(Array.isArray(guide.data.data.monuments));
  assert.ok(Array.isArray(guide.data.data.pois));
  assert.ok(Array.isArray(guide.data.data.tours));
});
