import mongoose from 'mongoose';
import { geoPointSchema, visitInfoSchema } from '../shared/schemas.js';
import { slugify } from '../../helpers/slug.js';

const { Schema } = mongoose;

const pointOfInterestSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
  category: {
    type: String,
    required: true,
    enum: ['plaza', 'iglesia', 'museo', 'monumento', 'teatro', 'mercado', 'otro']
  },
  shortDescription: { type: String, trim: true, maxlength: 280 },
  description: { type: String, trim: true },
  history: { type: String, trim: true },
  location: { type: geoPointSchema },
  images: [{ type: String, trim: true }],
  audioGuideUrl: { type: String, trim: true },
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

pointOfInterestSchema.index({ slug: 1 }, { unique: true });
pointOfInterestSchema.index(
  { name: 'text', description: 'text', history: 'text', tags: 'text' },
  { language_override: 'textLanguage' }
);
pointOfInterestSchema.index({ status: 1, publicationStatus: 1 });
pointOfInterestSchema.index({ category: 1, status: 1 });
pointOfInterestSchema.index({ location: '2dsphere' });

pointOfInterestSchema.pre('validate', function buildSlug() {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  if (!this.location || !Array.isArray(this.location.coordinates) || this.location.coordinates.length !== 2) {
    this.location = undefined;
  }
});

export default mongoose.model('PointOfInterest', pointOfInterestSchema);
