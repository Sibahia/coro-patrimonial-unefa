import TourRoute from './model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(TourRoute, {
  searchFields: ['title', 'code', 'description'],
  allowedFilters: ['theme', 'difficulty', 'publicationStatus'],
  publishedField: 'publicationStatus',
  publishedValue: 'published',
  populate: [
    { path: 'monumentIds', select: 'title code category constructionType location images' },
    { path: 'poiIds', select: 'name code category location schedule isPartner' }
  ],
  entity: 'TourRoute'
});
