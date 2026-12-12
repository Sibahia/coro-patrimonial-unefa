import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
let viewerToken;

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
    // Las respuestas estáticas no son JSON.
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

async function createPoi(token, overrides = {}) {
  const result = await request('/api/points-of-interest', {
    method: 'POST',
    token,
    body: {
      name: `Punto ${Date.now()}-${Math.random().toString(16).slice(2)}`,
      category: 'plaza',
      publicationStatus: 'published',
      location: { type: 'Point', coordinates: [-69.677, 11.405], address: 'Centro Histórico' },
      ...overrides
    }
  });
  assert.equal(result.response.status, 201, JSON.stringify(result.data));
  return result.data.data;
}

async function createHouse(token, overrides = {}) {
  const result = await request('/api/heritage-houses', {
    method: 'POST',
    token,
    body: {
      name: `Casona ${Date.now()}-${Math.random().toString(16).slice(2)}`,
      code: `CAS-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      heritageLevel: 'national',
      publicationStatus: 'published',
      location: { type: 'Point', coordinates: [-69.676, 11.406], address: 'Calle Zamora' },
      ...overrides
    }
  });
  assert.equal(result.response.status, 201, JSON.stringify(result.data));
  return result.data.data;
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
  const userModel = await import('../api/users/user.model.js');
  User = userModel.default;

  server = new WebServer();
  const port = await server.listen();
  base = `http://127.0.0.1:${port}`;

  const passwordHash = await bcrypt.hash('password123', 10);
  await User.create([
    { name: 'Admin API', email: 'admin@api.test', passwordHash, role: 'admin' },
    { name: 'Editor API', email: 'editor@api.test', passwordHash, role: 'editor' },
    { name: 'Viewer API', email: 'viewer@api.test', passwordHash, role: 'viewer' }
  ]);

  adminToken = await login('admin@api.test');
  editorToken = await login('editor@api.test');
  viewerToken = await login('viewer@api.test');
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

test('health, CORS, 404 y JSON malformado siguen el contrato', async () => {
  const health = await request('/api/health');
  assert.equal(health.response.status, 200);
  assert.equal(health.data.ok, true);
  assert.equal(health.data.data.status, 'ok');
  assert.match(health.data.data.domain, /Centro Histórico de Coro/);

  const allowed = await request('/api/health', { origin: 'http://localhost:4200' });
  assert.equal(allowed.response.headers.get('access-control-allow-origin'), 'http://localhost:4200');

  const denied = await request('/api/health', { origin: 'http://evil.test' });
  assert.equal(denied.response.status, 403);
  assert.equal(denied.data.error.code, 'FORBIDDEN');

  const missing = await request('/api/no-existe');
  assert.equal(missing.response.status, 404);
  assert.equal(missing.data.error.code, 'NOT_FOUND');

  const malformed = await request('/api/points-of-interest', {
    method: 'POST',
    token: adminToken,
    raw: '{ "name": '
  });
  assert.equal(malformed.response.status, 400);
  assert.equal(malformed.data.error.code, 'VALIDATION_ERROR');
});

test('roles restringen la administración y la edición', async () => {
  const usersAsViewer = await request('/api/users', { token: viewerToken });
  assert.equal(usersAsViewer.response.status, 403);

  const usersAsAdmin = await request('/api/users', { token: adminToken });
  assert.equal(usersAsAdmin.response.status, 200);

  const createAsViewer = await request('/api/points-of-interest', {
    method: 'POST',
    token: viewerToken,
    body: { name: 'Punto vetado', category: 'plaza' }
  });
  assert.equal(createAsViewer.response.status, 403);

  const created = await createPoi(editorToken);
  assert.equal(created.status, true);
  assert.equal(created.publicationStatus, 'published');
});

test('users: alta, duplicado, edición y baja lógica con status', async () => {
  const email = `usuario-${Date.now()}@api.test`;
  const created = await request('/api/users', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Usuario temporal', email, password: 'password123', role: 'editor' }
  });
  assert.equal(created.response.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.data.email, email);
  assert.equal(created.data.data.status, true);
  assert.ok(!('passwordHash' in created.data.data));
  const id = created.data.data.id;

  const duplicate = await request('/api/users', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Duplicado', email, password: 'password123' }
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(duplicate.data.error.code, 'CONFLICT');

  const updated = await request(`/api/users/${id}`, {
    method: 'PUT',
    token: adminToken,
    body: { name: 'Usuario editado', role: 'viewer' }
  });
  assert.equal(updated.response.status, 200, JSON.stringify(updated.data));
  assert.equal(updated.data.data.role, 'viewer');

  const removed = await request(`/api/users/${id}`, { method: 'DELETE', token: adminToken });
  assert.equal(removed.response.status, 200);
  assert.equal(removed.data.data.deleted, true);

  const loginRemoved = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password: 'password123' }
  });
  assert.equal(loginRemoved.response.status, 401);

  const invalidId = await request('/api/users/no-es-un-id', { token: adminToken });
  assert.equal(invalidId.response.status, 400);
  assert.equal(invalidId.data.error.code, 'VALIDATION_ERROR');
});

test('puntos de interés: publicación, visibilidad pública y borrado lógico', async () => {
  const stamp = Date.now();
  const published = await createPoi(editorToken, {
    name: `Plaza publicada ${stamp}`,
    publicationStatus: 'published'
  });
  const draft = await createPoi(editorToken, {
    name: `Plaza borrador ${stamp}`,
    publicationStatus: 'draft'
  });

  const publicList = await request(`/api/points-of-interest?search=${stamp}`);
  assert.equal(publicList.response.status, 200);
  assert.ok(publicList.data.data.items.some((item) => item._id === published._id));
  assert.ok(!publicList.data.data.items.some((item) => item._id === draft._id));
  assert.ok(publicList.data.data.items.every((item) => item.publicationStatus === 'published'));

  const publicDraft = await request(`/api/points-of-interest/${draft._id}`);
  assert.equal(publicDraft.response.status, 404);

  const adminDraft = await request(`/api/points-of-interest/${draft._id}`, { token: adminToken });
  assert.equal(adminDraft.response.status, 200);

  const publish = await request(`/api/points-of-interest/${draft._id}`, {
    method: 'PUT',
    token: editorToken,
    body: { publicationStatus: 'published' }
  });
  assert.equal(publish.response.status, 200, JSON.stringify(publish.data));

  const nowPublic = await request(`/api/points-of-interest/${draft._id}`);
  assert.equal(nowPublic.response.status, 200);

  const removed = await request(`/api/points-of-interest/${published._id}`, {
    method: 'DELETE',
    token: editorToken
  });
  assert.equal(removed.response.status, 200);
  assert.equal(removed.data.data.deleted, true);

  const deletedDetail = await request(`/api/points-of-interest/${published._id}`);
  assert.equal(deletedDetail.response.status, 404);

  const adminDeleted = await request('/api/points-of-interest?includeDeleted=true', {
    token: adminToken
  });
  assert.ok(adminDeleted.data.data.items.some((item) => item._id === published._id && item.status === false));

  const restored = await request(`/api/points-of-interest/${published._id}/restore`, {
    method: 'POST',
    token: adminToken
  });
  assert.equal(restored.response.status, 200);
  assert.equal(restored.data.data.status, true);
});

test('puntos de interés: validación Zod y subida de imágenes', async () => {
  const invalid = await request('/api/points-of-interest', {
    method: 'POST',
    token: editorToken,
    body: { name: '', category: 'inventada' }
  });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.data.error.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(invalid.data.error.details));
  assert.ok(invalid.data.error.details.length >= 2);

  const created = await request('/api/points-of-interest', {
    method: 'POST',
    token: editorToken,
    body: form(
      {
        name: `Punto con imagen ${Date.now()}`,
        category: 'museo',
        publicationStatus: 'published'
      },
      [{ field: 'images', name: 'punto.png', mime: 'image/png', content: 'imagen punto' }]
    )
  });
  assert.equal(created.response.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.data.images.length, 1);
  const url = created.data.data.images[0];
  assert.match(url, /^\/uploads\/images\/\d+-[0-9a-f]{12}\.png$/);
  await assert.doesNotReject(() => fs.access(trackUpload(url)));

  const served = await fetch(`${base}${url}`);
  assert.equal(served.status, 200);
  assert.equal(await served.text(), 'imagen punto');
});

test('casonas: CRUD, validación y visibilidad pública', async () => {
  const invalid = await request('/api/heritage-houses', {
    method: 'POST',
    token: editorToken,
    body: { name: 'Sin código' }
  });
  assert.equal(invalid.response.status, 400);

  const house = await createHouse(editorToken, {
    name: `Casona API ${Date.now()}`,
    heritageLevel: 'national'
  });
  assert.ok(house.slug);
  assert.equal(house.publicationStatus, 'published');

  const publicList = await request('/api/heritage-houses?search=Casona API');
  assert.ok(publicList.data.data.items.some((item) => item._id === house._id));

  const updated = await request(`/api/heritage-houses/${house._id}`, {
    method: 'PUT',
    token: editorToken,
    body: { architecturalStyle: 'Colonial restaurado' }
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.data.architecturalStyle, 'Colonial restaurado');
});

test('recorridos: paradas, regla de publicación y visibilidad', async () => {
  const poi = await createPoi(editorToken, {
    name: `Parada POI ${Date.now()}`,
    publicationStatus: 'published'
  });
  const house = await createHouse(editorToken, {
    name: `Parada Casona ${Date.now()}`,
    publicationStatus: 'published'
  });

  const incomplete = await request('/api/tour-routes', {
    method: 'POST',
    token: editorToken,
    body: {
      name: `Ruta incompleta ${Date.now()}`,
      publicationStatus: 'published',
      stops: [
        { order: 1, placeType: 'pointOfInterest', placeId: poi._id, title: poi.name }
      ]
    }
  });
  assert.equal(incomplete.response.status, 400);
  assert.equal(incomplete.data.error.code, 'VALIDATION_ERROR');

  const draft = await request('/api/tour-routes', {
    method: 'POST',
    token: editorToken,
    body: {
      name: `Ruta borrador ${Date.now()}`,
      publicationStatus: 'draft',
      stops: [
        { order: 1, placeType: 'pointOfInterest', placeId: poi._id, title: poi.name }
      ]
    }
  });
  assert.equal(draft.response.status, 201, JSON.stringify(draft.data));
  const draftId = draft.data.data._id;

  const publishIncomplete = await request(`/api/tour-routes/${draftId}`, {
    method: 'PUT',
    token: editorToken,
    body: { publicationStatus: 'published' }
  });
  assert.equal(publishIncomplete.response.status, 400);

  const published = await request('/api/tour-routes', {
    method: 'POST',
    token: editorToken,
    body: {
      name: `Ruta publicada ${Date.now()}`,
      theme: 'casonas',
      durationMinutes: 75,
      publicationStatus: 'published',
      stops: [
        { order: 1, placeType: 'pointOfInterest', placeId: poi._id, title: poi.name },
        { order: 2, placeType: 'heritageHouse', placeId: house._id, title: house.name }
      ]
    }
  });
  assert.equal(published.response.status, 201, JSON.stringify(published.data));
  assert.equal(published.data.data.stops.length, 2);

  const publicList = await request('/api/tour-routes?theme=casonas');
  assert.ok(publicList.data.data.items.some((item) => item._id === published.data.data._id));
});

test('reportes: alta pública, privacidad y flujo reportStatus', async () => {
  const created = await request('/api/reports', {
    method: 'POST',
    body: {
      title: `Reporte público ${Date.now()}`,
      description: 'Luminaria dañada frente a la plaza',
      category: 'lighting',
      location: { type: 'Point', coordinates: [-69.677, 11.405], address: 'Plaza Mayor' },
      reporter: { name: 'Ciudadano', email: 'ciudadano@example.com' }
    }
  });
  assert.equal(created.response.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.data.reportStatus, 'pending');
  assert.equal(created.data.data.status, true);
  const id = created.data.data._id;

  const publicList = await request('/api/reports?search=Reporte público');
  const publicItem = publicList.data.data.items.find((item) => item._id === id);
  assert.ok(publicItem);
  assert.equal(publicItem.reporter, undefined);

  const adminList = await request('/api/reports?search=Reporte público', { token: adminToken });
  const adminItem = adminList.data.data.items.find((item) => item._id === id);
  assert.ok(adminItem);
  assert.equal(adminItem.reporter.email, 'ciudadano@example.com');

  const resolved = await request(`/api/reports/${id}`, {
    method: 'PUT',
    token: editorToken,
    body: { reportStatus: 'resolved', resolutionNotes: 'Se reemplazó la luminaria.' }
  });
  assert.equal(resolved.response.status, 200, JSON.stringify(resolved.data));
  assert.equal(resolved.data.data.reportStatus, 'resolved');
  assert.ok(resolved.data.data.resolvedAt);

  const publicDetail = await request(`/api/reports/${id}`);
  assert.equal(publicDetail.data.data.reportStatus, 'resolved');

  const removed = await request(`/api/reports/${id}`, { method: 'DELETE', token: editorToken });
  assert.equal(removed.response.status, 200);
  const gone = await request(`/api/reports/${id}`);
  assert.equal(gone.response.status, 404);

  const invalid = await request('/api/reports', {
    method: 'POST',
    body: { title: 'Sin descripción', category: 'inventada' }
  });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.data.error.code, 'VALIDATION_ERROR');
});

test('guía turístico: responde, cita fuentes y persiste la conversación', async () => {
  await createHouse(adminToken, {
    name: 'Casona para el guía',
    publicationStatus: 'published',
    tags: ['casona', 'guía']
  });

  const first = await request('/api/guide/chat', {
    method: 'POST',
    body: { message: '¿Qué casonas puedo visitar?', language: 'es' }
  });
  assert.equal(first.response.status, 200, JSON.stringify(first.data));
  assert.equal(typeof first.data.data.reply, 'string');
  assert.ok(first.data.data.reply.length > 20);
  assert.ok(Array.isArray(first.data.data.sources));
  assert.ok(first.data.data.sources.some((source) => source.entity === 'HeritageHouse'));
  assert.ok(first.data.data.sessionId);
  assert.equal(first.data.data.provider, 'local');

  const sessionId = first.data.data.sessionId;
  const session = await request(`/api/guide/sessions/${sessionId}`);
  assert.equal(session.response.status, 200);
  assert.equal(session.data.data.messages.length, 2);

  const second = await request('/api/guide/chat', {
    method: 'POST',
    body: { message: '¿Y algún recorrido corto?', sessionId }
  });
  assert.equal(second.response.status, 200);
  assert.equal(second.data.data.sessionId, sessionId);

  const updated = await request(`/api/guide/sessions/${sessionId}`);
  assert.equal(updated.data.data.messages.length, 4);
});

test('recomendaciones automatizadas responden con criterios', async () => {
  const result = await request('/api/recommendations?interests=casonas,historia&minutes=90');
  assert.equal(result.response.status, 200);
  assert.ok(Array.isArray(result.data.data.items));
  assert.ok(result.data.data.items.length > 0);
  assert.ok(result.data.data.items.every((item) => item.title && item.type && item.reason));
  assert.deepEqual(result.data.data.criteria.interests, ['casonas', 'historia']);
});

test('uploads: subida válida, entrega estática y rechazos', async () => {
  const valid = await request('/api/uploads', {
    method: 'POST',
    token: editorToken,
    body: form({ folder: 'images' }, [
      { field: 'file', name: 'asset.png', mime: 'image/png', content: 'contenido asset' }
    ])
  });
  assert.equal(valid.response.status, 201, JSON.stringify(valid.data));
  assert.equal(valid.data.data.folder, 'images');
  assert.ok(valid.data.data.ownerId);
  const url = valid.data.data.url;
  trackUpload(url);

  const served = await fetch(`${base}${url}`);
  assert.equal(served.status, 200);
  assert.equal(await served.text(), 'contenido asset');

  const badFolder = await request('/api/uploads', {
    method: 'POST',
    token: editorToken,
    body: form({ folder: 'scripts' }, [{ field: 'file', name: 'x.png', mime: 'image/png' }])
  });
  assert.equal(badFolder.response.status, 400);

  const badMime = await request('/api/uploads', {
    method: 'POST',
    token: editorToken,
    body: form({ folder: 'images' }, [{ field: 'file', name: 'x.txt', mime: 'text/plain' }])
  });
  assert.equal(badMime.response.status, 400);

  const noFile = await request('/api/uploads', {
    method: 'POST',
    token: editorToken,
    body: form({ folder: 'images' })
  });
  assert.equal(noFile.response.status, 400);

  const forbidden = await request('/api/uploads', {
    method: 'POST',
    token: viewerToken,
    body: form({ folder: 'images' }, [{ field: 'file', name: 'x.png', mime: 'image/png' }])
  });
  assert.equal(forbidden.response.status, 403);
});

test('socket: publicar y reportar emite eventos de tiempo real', async () => {
  const realIo = server.app.get('io');
  const emitted = [];
  server.app.set('io', { emit: (event, payload) => emitted.push({ event, payload }) });

  try {
    const poi = await createPoi(adminToken, {
      name: `Socket POI ${Date.now()}`,
      publicationStatus: 'published'
    });
    const house = await createHouse(adminToken, {
      name: `Socket casona ${Date.now()}`,
      publicationStatus: 'published'
    });
    const route = await request('/api/tour-routes', {
      method: 'POST',
      token: adminToken,
      body: {
        name: `Socket ruta ${Date.now()}`,
        publicationStatus: 'published',
        stops: [
          { order: 1, placeType: 'pointOfInterest', placeId: poi._id, title: poi.name },
          { order: 2, placeType: 'heritageHouse', placeId: house._id, title: house.name }
        ]
      }
    });
    assert.equal(route.response.status, 201, JSON.stringify(route.data));

    const report = await request('/api/reports', {
      method: 'POST',
      body: {
        title: `Socket reporte ${Date.now()}`,
        description: 'Reporte para evento de socket',
        category: 'other'
      }
    });
    assert.equal(report.response.status, 201, JSON.stringify(report.data));
  } finally {
    server.app.set('io', realIo);
  }

  const entities = emitted
    .filter((item) => item.event === 'content:published')
    .map((item) => item.payload.entity)
    .sort();
  assert.deepEqual(entities, ['HeritageHouse', 'PointOfInterest', 'TourRoute']);
  assert.ok(emitted.some((item) => item.event === 'report:created'));
});
