# Swastik Goods Service (MERN)

## Computer par chalana
1. Node.js 22.24+ install karo
2. `npm install`
3. `.env.example` ko copy karke `.env` banao (ya existing `.env` mein values bharo)
4. `npm run dev`, phir http://localhost:3000 kholo

`.env` ki keys:
- `SITE_URL`: site ka base URL; local mein `http://localhost:3000`, live par apna domain. Optional.
- `MONGODB_URI`: MongoDB Atlas connection string; optional. Khali chhodne par enquiry form database mein save nahi karega, lekin WhatsApp chat kaam karegi.

`.env` ko public GitHub repo par upload na karein. `.env.example` share karne ke liye safe template hai.

## Apni details
- Business name, owner, phone, WhatsApp number, city, address aur email: `client/config.js`
- WhatsApp number country code ke saath likhein, `+` ya spaces ke bina (example: `919662984241`)
- Homepage ke WhatsApp buttons chat kholte hain; quote form se details pre-filled WhatsApp message mein bhej sakte hain

## Live karna
1. MongoDB Atlas par cluster aur least-privilege database user banao. `mongodb+srv://` connection string use karo; agar `mongodb://` use karte ho to TLS explicitly enable karo. Network Access mein sirf zaroori hosting egress allow karo.
2. Code GitHub par upload karo
3. Render.com > New > Blueprint > apna repo chuno
4. `SITE_URL` mein public HTTPS origin, `MONGODB_URI`, aur `ADMIN_PASSWORD_HASH` set karo. Blueprint `SESSION_SECRET` generate karta hai. Production app missing/invalid settings ya unreachable database par start nahi hogi.
5. Domain kharid kar Render > Settings > Custom Domains mein jodo

Render Blueprint abhi free plan use karta hai; free web services idle hone par sleep karte hain. Real production ke liye Render ka paid plan choose karo.

Enquiries: Atlas > Browse Collections > quotes

## SEO
1. Google Search Console mein domain verify karo, `/sitemap.xml` submit karo, homepage par Request Indexing
2. Google Business Profile banao aur website link daalo
3. Customers se reviews lo

## Admin page (`/admin`)
`node scripts/hash-password.js` chalao, output ko Render > Environment mein `ADMIN_PASSWORD_HASH` mein daalo. `SESSION_SECRET` mein lamba random text daalo.
Dashboard ke daily overview card ko click karke us date ki enquiries dekho; results 50 per page hain. Date select hone par “Mark all read” sirf us din ki enquiries par apply hota hai.

## Backup
GitHub repo (private) > Settings > Secrets and variables > Actions: `MONGODB_URI` aur `BACKUP_PASSWORD` daalo.
Actions > Daily backup > Run workflow se test karo. Password khoya to backup nahi khulega.

Kholna: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in backup.json.enc -out backup.json`
Wapas daalna: `node --env-file=.env scripts/restore.js backup.json`

## Analytics
Render mein `GA_ID` daalo. Cookie banner tabhi dikhega.
