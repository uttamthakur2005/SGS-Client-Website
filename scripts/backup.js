import mongoose from 'mongoose';
import { writeFile } from 'node:fs/promises';
await mongoose.connect(process.env.MONGODB_URI);
const rows = await mongoose.connection.db.collection('quotes').find().toArray();
await writeFile('backup.json', mongoose.mongo.BSON.EJSON.stringify(rows));
console.log(`${rows.length} enquiries`);
await mongoose.disconnect();
