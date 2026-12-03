import mongoose from 'mongoose';
export default mongoose.model('Borrower', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  amount: { type: Number, required: true, min: 1 },
  day: { type: String, required: true },
  note: { type: String, default: '' },
  payments: [{ amount: Number, day: String, note: String }],
}, { timestamps: true }));
