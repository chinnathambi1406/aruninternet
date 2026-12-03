import mongoose from 'mongoose';
const TYPES = ['cash_in', 'deposit', 'withdraw', 'transfer', 'platform_use', 'income', 'expense'];
export default mongoose.model('Transaction', new mongoose.Schema({
  type: { type: String, enum: TYPES, required: true },
  day: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  toAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  category: { type: String, trim: true, default: '' },
  note: { type: String, trim: true, default: '' },
}, { timestamps: true }));
export { TYPES };
