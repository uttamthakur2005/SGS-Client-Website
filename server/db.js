import { istDayRange } from './dates.js';

// Database + circuit breaker
let Quote = null;
if (process.env.MONGODB_URI) {
  const { default: mongoose } = await import('mongoose');
  mongoose.set('bufferTimeoutMS', 5000);
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const schema = new mongoose.Schema({ name: String, phone: String, from: String, to: String, goods: String, read: { type: Boolean, default: false } }, { timestamps: true });
  schema.index({ createdAt: -1 });
  schema.index({ read: 1, createdAt: -1 });
  Quote = mongoose.model('Quote', schema);
}

// Stop database calls for 30 seconds after three consecutive failures
let fails = 0, openUntil = 0;
async function guard(fn) {
  if (!Quote || Date.now() < openUntil) throw new Error('Database unavailable');
  try { const out = await fn(); fails = 0; return out; }
  catch (e) { if (++fails >= 3) openUntil = Date.now() + 30000; throw e; }
}
const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const db = {
  save: data => guard(() => Quote.create(data)),
  counts: () => guard(() => Promise.all([
    Quote.countDocuments(),
    Quote.countDocuments({ read: { $ne: true } }),
    Quote.countDocuments({ read: true }),
    Quote.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
    Quote.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } })
  ]).then(([total, unread, read, today, week]) => ({ total, unread, read, today, week }))),
  activity: () => guard(() => Quote.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
    { $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m-%d',
          date: '$createdAt',
          timezone: 'Asia/Kolkata'
        }
      },
      total: { $sum: 1 },
      unread: { $sum: { $cond: [{ $ne: ['$read', true] }, 1, 0] } }
    } },
    { $sort: { _id: -1 } }
  ])),
  list: (q, date, page = 0) => guard(async () => {
    const rx = new RegExp(safe(q), 'i');
    const filter = q ? { $or: ['name', 'phone', 'from', 'to', 'goods'].map(k => ({ [k]: rx })) } : {};
    if (!date) return Quote.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    const { start, end } = istDayRange(date);
    filter.createdAt = { $gte: start, $lt: end };
    const total = await Quote.countDocuments(filter);
    const pageSize = 50;
    const items = await Quote.find(filter).sort({ createdAt: -1 }).skip(page * pageSize).limit(pageSize).lean();
    return { items, total, page, pageSize };
  }),
  unreadCount: () => guard(() => Quote.countDocuments({ read: { $ne: true } })),
  markRead: id => guard(() => Quote.findByIdAndUpdate(id, { $set: { read: true } })),
  markAllRead: date => guard(() => {
    const filter = { read: { $ne: true } };
    if (date) {
      const { start, end } = istDayRange(date);
      filter.createdAt = { $gte: start, $lt: end };
    }
    return Quote.updateMany(filter, { $set: { read: true } });
  }),
  remove: id => guard(() => Quote.findByIdAndDelete(id))
};
