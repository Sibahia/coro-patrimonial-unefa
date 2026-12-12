import mongoose from 'mongoose';

const { Schema } = mongoose;

const waypointSchema = new Schema({
  order: { type: Number, required: true, min: 1 },
  label: { type: String, required: true, trim: true },
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  monumentId: { type: Schema.Types.ObjectId, ref: 'Monument', default: null },
  poiId: { type: Schema.Types.ObjectId, ref: 'PointOfInterest', default: null }
}, { _id: false });

const tourRouteSchema = new Schema({
  title: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true, uppercase: true },
  description: { type: String },
  theme: {
    type: String,
    enum: ['Colonial', 'Religioso', 'Arquitectonico', 'Gastronomico', 'Nocturno'],
    default: 'Colonial'
  },
  difficulty: {
    type: String,
    enum: ['Facil', 'Moderada', 'Exigente'],
    default: 'Facil'
  },
  estimatedMinutes: { type: Number, min: 5, default: 60 },
  distanceMeters: { type: Number, min: 50, default: 1200 },
  monumentIds: [{ type: Schema.Types.ObjectId, ref: 'Monument' }],
  poiIds: [{ type: Schema.Types.ObjectId, ref: 'PointOfInterest' }],
  waypoints: [waypointSchema],
  audioGuideUrl: { type: String, trim: true },
  coverImage: { type: String, trim: true },
  publicationStatus: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  status: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

tourRouteSchema.index({ code: 1 }, { unique: true });
tourRouteSchema.index({ theme: 1, publicationStatus: 1, status: 1 });
tourRouteSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('TourRoute', tourRouteSchema);
