import mongoose from 'mongoose';
export default mongoose.model('Admin', new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));
