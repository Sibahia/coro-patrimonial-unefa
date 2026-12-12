import PointOfInterest from './point-of-interest.model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(PointOfInterest, {
  searchFields: ['name', 'shortDescription', 'description', 'history', 'tags', 'location.address'],
  allowedFilters: ['category', 'publicationStatus'],
  tagFilter: true,
  featuredFilter: true,
  publishedField: 'publicationStatus',
  publishedValue: 'published',
  entity: 'PointOfInterest',
  imageField: 'images',
  sort: { name: 1 }
});
