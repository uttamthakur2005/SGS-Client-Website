// node --env-file=.env scripts/restore.js backup.json
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
const rows = mongoose.mongo.BSON.EJSON.parse(await readFile(process.argv[2], 'utf8'));
await mongoose.connect(process.env.MONGODB_URI);
for (const row of rows) await mongoose.connection.db.collection('quotes').replaceOne({ _id: row._id }, row, { upsert: true });
console.log(`${rows.length} enquiries restore hui`);
await mongoose.disconnect();
