import HeritageHouse from './heritage-house.model.js';
import { createCrudController } from '../../helpers/crud.js';

export default createCrudController(HeritageHouse, {
  searchFields: ['name', 'code', 'history', 'ownersHistory', 'tags', 'address'],
  allowedFilters: ['heritageLevel', 'architecturalStyle', 'publicationStatus'],
  tagFilter: true,
  featuredFilter: true,
  publishedField: 'publicationStatus',
  publishedValue: 'published',
  entity: 'HeritageHouse',
  imageField: 'images',
  sort: { name: 1 }
});
