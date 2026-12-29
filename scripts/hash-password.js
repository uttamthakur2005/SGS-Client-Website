import { hashPassword } from '../server/security.js';
import { createInterface } from 'node:readline/promises';
const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question('Naya admin password (kam se kam 12 akshar): ');
rl.close();
if (password.length < 12) { console.error('Password chhota hai.'); process.exit(1); }
console.log('\nRender mein ADMIN_PASSWORD_HASH =\n' + hashPassword(password));
