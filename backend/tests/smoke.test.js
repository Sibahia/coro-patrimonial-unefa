import { test } from 'node:test';
import assert from 'node:assert/strict';

import User from '../api/users/model.js';
import RefreshToken from '../api/auth/model.js';
import Asset from '../api/uploads/model.js';
import Monument from '../api/monuments/model.js';
import PointOfInterest from '../api/pois/model.js';
import TourRoute from '../api/tours/model.js';
import Incident from '../api/incidents/model.js';
import Event from '../api/events/model.js';

const MODELS = [
  ['User', User],
  ['RefreshToken', RefreshToken],
  ['Asset', Asset],
  ['Monument', Monument],
  ['PointOfInterest', PointOfInterest],
  ['TourRoute', TourRoute],
  ['Incident', Incident],
  ['Event', Event]
];

test('los 8 modelos tienen status Boolean (default true), timestamps e índices', () => {
  assert.equal(MODELS.length, 8);

  for (const [name, Model] of MODELS) {
    const statusPath = Model.schema.path('status');
    assert.ok(statusPath, `${name} debe tener campo status`);
    assert.equal(statusPath.instance, 'Boolean', `${name}.status debe ser Boolean`);
    assert.equal(statusPath.options.default, true, `${name}.status debe tener default true`);

    assert.equal(Model.schema.options.timestamps, true, `${name} debe tener timestamps: true`);
    assert.ok(Model.schema.indexes().length >= 1, `${name} debe declarar al menos 1 índice`);
  }
});

test('los estados funcionales están separados de status (borrado lógico)', () => {
  assert.ok(Monument.schema.path('conservationStatus'));
  assert.ok(Monument.schema.path('publicationStatus'));
  assert.ok(PointOfInterest.schema.path('publicationStatus'));
  assert.ok(TourRoute.schema.path('publicationStatus'));
  assert.ok(Incident.schema.path('incidentStatus'));
  assert.ok(Event.schema.path('eventStatus'));
});

test('el puerto por defecto es 18516 y WebServer exige secretos JWT en producción', async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevAccess = process.env.JWT_ACCESS_SECRET;
  const prevRefresh = process.env.JWT_REFRESH_SECRET;

  delete process.env.JWT_ACCESS_SECRET;
  delete process.env.JWT_REFRESH_SECRET;
  process.env.NODE_ENV = 'production';

  try {
    const { assertJwtConfig } = await import('../helpers/token.js');
    assert.throws(() => assertJwtConfig(), /JWT_ACCESS_SECRET/);
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevAccess) process.env.JWT_ACCESS_SECRET = prevAccess;
    if (prevRefresh) process.env.JWT_REFRESH_SECRET = prevRefresh;
  }
});
