import PointOfInterest from './model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(PointOfInterest, {
  searchFields: ['name', 'code', 'description', 'location.address'],
  allowedFilters: ['category', 'isPartner', 'isFeatured', 'publicationStatus'],
  tagFilter: true,
  featuredFilter: true,
  publishedField: 'publicationStatus',
  publishedValue: 'published',
  entity: 'PointOfInterest'
});
