import Event from './model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(Event, {
  searchFields: ['title', 'description', 'venue.name', 'guideName'],
  allowedFilters: ['category', 'eventStatus'],
  publishedField: 'eventStatus',
  publishedValue: 'published',
  populate: [
    { path: 'monumentIds', select: 'title code category location' },
    { path: 'tourRouteId', select: 'title code theme estimatedMinutes distanceMeters' }
  ],
  sort: { startAt: 1 },
  entity: 'Event'
});
