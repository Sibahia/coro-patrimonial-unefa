import mongoose from 'mongoose';
import { slugify } from '../../helpers/slug.js';

const { Schema } = mongoose;

const stopSchema = new Schema({
  order: { type: Number, required: true, min: 1 },
  placeType: {
    type: String,
    required: true,
    enum: ['pointOfInterest', 'heritageHouse']
  },
  placeId: { type: Schema.Types.ObjectId, required: true },
  title: { type: String, required: true, trim: true },
  notes: { type: String, trim: true },
  estimatedMinutes: { type: Number, min: 0, default: 10 }
}, { _id: false });

const tourRouteSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
  description: { type: String, trim: true },
  theme: {
    type: String,
    enum: ['casonas', 'religioso', 'republicano', 'general'],
    default: 'general'
  },
  durationMinutes: { type: Number, min: 1, max: 1440 },
  distanceMeters: { type: Number, min: 0 },
  difficulty: {
    type: String,
    enum: ['easy', 'moderate', 'demanding'],
    default: 'easy'
  },
  stops: { type: [stopSchema], default: [] },
  images: [{ type: String, trim: true }],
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

tourRouteSchema.index({ slug: 1 }, { unique: true });
tourRouteSchema.index(
  { name: 'text', description: 'text' },
  { language_override: 'textLanguage' }
);
tourRouteSchema.index({ status: 1, publicationStatus: 1 });
tourRouteSchema.index({ 'stops.placeId': 1 });
tourRouteSchema.index({ theme: 1, status: 1 });

tourRouteSchema.pre('validate', function validateRoute() {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  if (this.publicationStatus === 'published' && (!Array.isArray(this.stops) || this.stops.length < 2)) {
    this.invalidate('stops', 'Un recorrido publicado debe tener al menos 2 paradas');
  }
});

export default mongoose.model('TourRoute', tourRouteSchema);
