import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Coordenada GeoJSON reutilizable por puntos de interés, casonas y reportes.
 * `coordinates` sigue el orden [longitud, latitud] exigido por MongoDB.
 */
export const geoPointSchema = new Schema({
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: {
    type: [Number],
    validate: {
      validator(value) {
        if (value == null) return true;
        if (!Array.isArray(value)) return false;
        if (value.length === 0) return true;
        if (value.length !== 2) return false;
        const [lng, lat] = value;
        return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
      },
      message: 'Las coordenadas deben ser [longitud, latitud] válidas'
    }
  },
  address: { type: String, trim: true }
}, { _id: false });

export const visitInfoSchema = new Schema({
  schedule: { type: String, trim: true },
  ticketPrice: { type: String, trim: true },
  accessibility: { type: String, trim: true },
  website: { type: String, trim: true },
  phone: { type: String, trim: true }
}, { _id: false });

export const reporterSchema = new Schema({
  name: { type: String, trim: true, maxlength: 120 },
  email: { type: String, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, trim: true, maxlength: 40 }
}, { _id: false });

export const sourceSchema = new Schema({
  entity: {
    type: String,
    enum: ['PointOfInterest', 'HeritageHouse', 'TourRoute'],
    required: true
  },
  id: { type: Schema.Types.ObjectId, required: true },
  title: { type: String, required: true, trim: true },
  url: { type: String, trim: true }
}, { _id: false });

export const guideMessageSchema = new Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true, trim: true },
  sources: { type: [sourceSchema], default: [] },
  provider: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });
