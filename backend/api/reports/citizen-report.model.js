import mongoose from 'mongoose';
import { geoPointSchema, reporterSchema } from '../shared/schemas.js';

const { Schema } = mongoose;

const citizenReportSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  category: {
    type: String,
    required: true,
    enum: ['damage', 'cleaning', 'lighting', 'insecurity', 'accessibility', 'other']
  },
  placeType: {
    type: String,
    enum: ['pointOfInterest', 'heritageHouse', 'other'],
    default: 'other'
  },
  placeId: { type: Schema.Types.ObjectId, default: null },
  location: { type: geoPointSchema },
  images: [{ type: String, trim: true }],
  reporter: { type: reporterSchema, default: () => ({}) },
  reporterId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reportStatus: {
    type: String,
    enum: ['pending', 'reviewing', 'resolved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  resolutionNotes: { type: String, trim: true, maxlength: 2000 },
  resolvedAt: { type: Date, default: null },
  resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

citizenReportSchema.index({ status: 1, reportStatus: 1 });
citizenReportSchema.index({ placeType: 1, placeId: 1 });
citizenReportSchema.index({ createdAt: -1 });
citizenReportSchema.index({ category: 1, status: 1 });
citizenReportSchema.index({ location: '2dsphere' });

citizenReportSchema.pre('validate', function clearLocation() {
  if (!this.location || !Array.isArray(this.location.coordinates) || this.location.coordinates.length !== 2) {
    this.location = undefined;
  }
});

export default mongoose.model('CitizenReport', citizenReportSchema);
