import mongoose from 'mongoose';

const { Schema } = mongoose;

const gpsLocationSchema = new Schema({
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  address: { type: String, trim: true }
}, { _id: false });

const incidentSchema = new Schema({
  monumentId: { type: Schema.Types.ObjectId, ref: 'Monument', default: null },
  poiId: { type: Schema.Types.ObjectId, ref: 'PointOfInterest', default: null },
  reporterName: { type: String, required: true, trim: true },
  reporterPhone: { type: String, required: true, trim: true },
  reporterEmail: { type: String, lowercase: true, trim: true },
  title: { type: String, trim: true },
  description: { type: String, required: true, trim: true },
  damageType: {
    type: String,
    enum: ['Grieta', 'Humedad', 'Filtracion', 'Vandalismo', 'Desprendimiento', 'Otro'],
    default: 'Otro'
  },
  severity: {
    type: String,
    required: true,
    enum: ['Baja', 'Media', 'Alta', 'Urgente'],
    default: 'Media'
  },
  incidentStatus: {
    type: String,
    enum: ['Registrada', 'En Inspección', 'En Restauración', 'Resuelta'],
    default: 'Registrada'
  },
  photoUrl: { type: String, trim: true },
  gpsLocation: { type: gpsLocationSchema, required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  resolutionNotes: { type: String, trim: true },
  status: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

incidentSchema.index({ incidentStatus: 1, severity: 1, status: 1 });
incidentSchema.index({ monumentId: 1, status: 1 });
incidentSchema.index({ createdAt: -1 });

export default mongoose.model('Incident', incidentSchema);
