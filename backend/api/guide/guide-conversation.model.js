import mongoose from 'mongoose';
import { guideMessageSchema } from '../shared/schemas.js';

const { Schema } = mongoose;

const guideConversationSchema = new Schema({
  sessionId: { type: String, required: true, trim: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  language: { type: String, enum: ['es', 'en'], default: 'es' },
  messages: { type: [guideMessageSchema], default: [] },
  context: {
    pointOfInterestIds: [{ type: Schema.Types.ObjectId, ref: 'PointOfInterest' }],
    heritageHouseIds: [{ type: Schema.Types.ObjectId, ref: 'HeritageHouse' }],
    routeIds: [{ type: Schema.Types.ObjectId, ref: 'TourRoute' }]
  },
  provider: { type: String, enum: ['local', 'external'], default: 'local' },
  status: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

guideConversationSchema.index({ sessionId: 1 }, { unique: true });
guideConversationSchema.index({ userId: 1, createdAt: -1 });
guideConversationSchema.index({ status: 1 });

export default mongoose.model('GuideConversation', guideConversationSchema);
