import { test } from 'node:test';
import assert from 'node:assert/strict';

import User from '../api/users/user.model.js';
import RefreshToken from '../api/auth/refresh-token.model.js';
import Asset from '../api/uploads/asset.model.js';
import PointOfInterest from '../api/points-of-interest/point-of-interest.model.js';
import HeritageHouse from '../api/heritage-houses/heritage-house.model.js';
import TourRoute from '../api/tour-routes/tour-route.model.js';
import CitizenReport from '../api/reports/citizen-report.model.js';
import GuideConversation from '../api/guide/guide-conversation.model.js';

const models = [
  ['User', User],
  ['RefreshToken', RefreshToken],
  ['Asset', Asset],
  ['PointOfInterest', PointOfInterest],
  ['HeritageHouse', HeritageHouse],
  ['TourRoute', TourRoute],
  ['CitizenReport', CitizenReport],
  ['GuideConversation', GuideConversation]
];

test('los 8 modelos tienen status Boolean, timestamps e índices', () => {
  for (const [name, Model] of models) {
    const statusPath = Model.schema.path('status');
    assert.ok(statusPath, `${name} debe tener status`);
    assert.equal(statusPath.instance, 'Boolean', `${name}.status debe ser Boolean`);
    assert.equal(statusPath.options.default, true, `${name}.status debe iniciar en true`);
    assert.equal(Model.schema.options.timestamps, true, `${name} debe usar timestamps`);
    assert.ok(Model.schema.indexes().length > 0, `${name} debe declarar índices`);
  }
});

test('status se separa de publicationStatus y reportStatus', () => {
  for (const Model of [PointOfInterest, HeritageHouse, TourRoute]) {
    assert.ok(Model.schema.path('publicationStatus'), `${Model.modelName} debe tener publicationStatus`);
    assert.notEqual(Model.schema.path('publicationStatus').instance, 'Boolean');
  }

  assert.ok(CitizenReport.schema.path('reportStatus'), 'CitizenReport debe tener reportStatus');
  assert.notEqual(CitizenReport.schema.path('reportStatus').instance, 'Boolean');
  assert.equal(CitizenReport.schema.path('status').instance, 'Boolean');
});

test('los campos editoriales usan enums explícitos', () => {
  assert.deepEqual(
    PointOfInterest.schema.path('publicationStatus').enumValues,
    ['draft', 'published', 'archived']
  );
  assert.deepEqual(
    CitizenReport.schema.path('reportStatus').enumValues,
    ['pending', 'reviewing', 'resolved', 'rejected']
  );
  assert.deepEqual(
    User.schema.path('role').enumValues,
    ['admin', 'editor', 'viewer']
  );
});
