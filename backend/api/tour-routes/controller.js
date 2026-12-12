import TourRoute from './tour-route.model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(TourRoute, {
  searchFields: ['name', 'description', 'theme'],
  allowedFilters: ['theme', 'difficulty', 'publicationStatus'],
  featuredFilter: true,
  publishedField: 'publicationStatus',
  publishedValue: 'published',
  entity: 'TourRoute',
  imageField: 'images',
  sort: { name: 1 },
  validateUpdate: async (req, data) => {
    const current = await TourRoute.findById(req.params.id);
    if (!current) return;
    const publicationStatus = data.publicationStatus ?? current.publicationStatus;
    const stops = data.stops ?? current.stops;
    if (publicationStatus === 'published' && (!Array.isArray(stops) || stops.length < 2)) {
      const error = new Error('Un recorrido publicado debe tener al menos 2 paradas');
      error.name = 'ValidationError';
      error.errors = { stops: { path: 'stops', message: error.message } };
      throw error;
    }
  }
});
