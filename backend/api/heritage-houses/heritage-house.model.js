import mongoose from 'mongoose';
import { geoPointSchema, visitInfoSchema } from '../shared/schemas.js';
import { slugify } from '../../helpers/slug.js';

const { Schema } = mongoose;

const heritageHouseSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, trim: true, lowercase: true, maxlength: 200 },
  code: { type: String, required: true, trim: true, uppercase: true, maxlength: 60 },
  address: { type: String, trim: true, maxlength: 220 },
  constructionPeriod: { type: String, trim: true, maxlength: 120 },
  architecturalStyle: { type: String, trim: true, maxlength: 120 },
  heritageLevel: {
    type: String,
    enum: ['national', 'regional', 'local'],
    default: 'local'
  },
  shortDescription: { type: String, trim: true, maxlength: 280 },
  history: { type: String, trim: true },
  ownersHistory: { type: String, trim: true },
  facadeImageUrl: { type: String, trim: true },
  images: [{ type: String, trim: true }],
  location: { type: geoPointSchema },
  visitInfo: { type: visitInfoSchema, default: () => ({}) },
  tags: [{ type: String, trim: true, lowercase: true }],
  publicationStatus: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isFeatured: { type: Boolean, default: false },
  status: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

heritageHouseSchema.index({ code: 1 }, { unique: true });
heritageHouseSchema.index({ slug: 1 }, { unique: true });
heritageHouseSchema.index(
  { name: 'text', history: 'text', ownersHistory: 'text', tags: 'text' },
  { language_override: 'textLanguage' }
);
heritageHouseSchema.index({ status: 1, publicationStatus: 1 });
heritageHouseSchema.index({ heritageLevel: 1, status: 1 });
heritageHouseSchema.index({ location: '2dsphere' });

heritageHouseSchema.pre('validate', function buildSlug() {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  if (!this.location || !Array.isArray(this.location.coordinates) || this.location.coordinates.length !== 2) {
    this.location = undefined;
  }
});

export default mongoose.model('HeritageHouse', heritageHouseSchema);
