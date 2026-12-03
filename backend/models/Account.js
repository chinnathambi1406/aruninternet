import mongoose from 'mongoose';
export default mongoose.model('Account', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  kind: { type: String, enum: ['bank', 'platform'], required: true },
  opening: { type: Number, default: 0 },
}, { timestamps: true }));
