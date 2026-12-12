import mongoose from 'mongoose';

const { Schema } = mongoose;

const poiLocationSchema = new Schema({
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  address: { type: String, trim: true }
}, { _id: false });

const pointOfInterestSchema = new Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true, uppercase: true },
  category: {
    type: String,
    required: true,
    enum: ['Museo', 'Plaza', 'Posada', 'Restaurante', 'Artesania', 'Comercio', 'Mirador']
  },
  description: { type: String },
  location: { type: poiLocationSchema, required: true },
  schedule: { type: String, trim: true },
  contactPhone: { type: String, trim: true },
  whatsappUrl: { type: String, trim: true },
  images: [{ type: String, trim: true }],
  tags: [{ type: String, trim: true }],
  isPartner: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  publicationStatus: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  status: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

pointOfInterestSchema.index({ code: 1 }, { unique: true });
pointOfInterestSchema.index({ category: 1, publicationStatus: 1, status: 1 });
pointOfInterestSchema.index({ isPartner: 1, isFeatured: 1, status: 1 });
pointOfInterestSchema.index({ name: 'text', description: 'text', 'location.address': 'text' });

export default mongoose.model('PointOfInterest', pointOfInterestSchema);
