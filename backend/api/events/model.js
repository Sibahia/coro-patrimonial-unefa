import mongoose from 'mongoose';

const { Schema } = mongoose;

const venueSchema = new Schema({
  name: { type: String, trim: true },
  address: { type: String, trim: true },
  city: { type: String, trim: true, default: 'Santa Ana de Coro' },
  lat: { type: Number, min: -90, max: 90 },
  lng: { type: Number, min: -180, max: 180 }
}, { _id: false });

const eventSchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String },
  startAt: { type: Date, required: true },
  endAt: { type: Date, default: null },
  venue: { type: venueSchema, default: () => ({}) },
  category: {
    type: String,
    enum: ['Visita Guiada', 'Exposicion', 'Feria Cultural', 'Taller', 'Recorrido Nocturno'],
    default: 'Visita Guiada'
  },
  guideName: { type: String, trim: true },
  monumentIds: [{ type: Schema.Types.ObjectId, ref: 'Monument' }],
  tourRouteId: { type: Schema.Types.ObjectId, ref: 'TourRoute', default: null },
  coverUrl: { type: String, trim: true },
  capacity: { type: Number, min: 1 },
  eventStatus: {
    type: String,
    enum: ['draft', 'published', 'finished', 'cancelled'],
    default: 'draft'
  },
  status: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

eventSchema.index({ startAt: 1, eventStatus: 1, status: 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Event', eventSchema);
