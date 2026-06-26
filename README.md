# Suyog Engineers — Official Website
### Complete Multi-Page Website with Backend & SEO

---

## 📁 Project Structure

```
suyog-engineers/
├── index.html          ← Homepage
├── about.html          ← About Us page
├── products.html       ← All products with anchor links
├── services.html       ← All services
├── industries.html     ← Industries served
├── contact.html        ← Contact + enquiry form
├── server.js           ← Node.js + Express backend
├── package.json
├── .env.example        ← Copy to .env and fill in details
├── data/
│   └── enquiries.json  ← All form submissions stored here
└── public/
    ├── css/
    │   └── style.css   ← All styles
    ├── js/
    │   └── main.js     ← All frontend JS
    └── images/         ← Add your product photos here
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v18+ installed
- npm installed

### Steps
```bash
# 1. Navigate to the project folder
cd suyog-engineers

# 2. Install dependencies
npm install

# 3. Copy env file and configure
cp .env.example .env
# Edit .env with your SMTP details

# 4. Run the server
npm start
# Or for auto-restart on changes:
npm run dev

# 5. Open browser
# http://localhost:3000
```

---

## 📧 Email Setup (Gmail)

1. Go to your Google Account → Security → App Passwords
2. Generate an App Password for "Mail"
3. In `.env`, set:
   ```
   SMTP_USER=yourname@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx  (the 16-char app password)
   NOTIFY_EMAIL=info@suyogengineers.com
   ```

---

## 🌐 Deployment Options

### Option 1: VPS / Cloud Server (Recommended)
- Upload files to server (DigitalOcean, AWS EC2, etc.)
- Install Node.js
- Use PM2 for process management:
  ```bash
  npm install -g pm2
  pm2 start server.js --name suyog-engineers
  pm2 save && pm2 startup
  ```
- Set up Nginx as reverse proxy on port 80/443
- Add SSL via Let's Encrypt (Certbot)

### Option 2: Shared Hosting (Basic HTML only)
- Upload all HTML, CSS, JS files via FTP
- The contact form will work but needs serverless backend (e.g., Formspree)
- Change form action to: `action="https://formspree.io/f/YOUR_ID"`

### Option 3: Netlify / Vercel (Free)
- Push to GitHub
- Connect repo to Netlify/Vercel
- Set up Netlify Functions for the enquiry API

---

## 📸 Adding Real Product Photos

1. Add your actual product photos to `/public/images/`
2. Replace the emoji icons in product sections with:
   ```html
   <img src="images/ss-tank-1.jpg" alt="Stainless Steel Storage Tank Nashik" loading="lazy">
   ```
3. Use descriptive alt text for SEO (include keywords + location)

---

## 🔍 SEO Checklist (Implemented)

✅ Unique title tags per page (keyword-rich)
✅ Meta descriptions per page
✅ Canonical URLs
✅ Open Graph tags (Facebook/WhatsApp sharing)
✅ Schema.org structured data (ManufacturingBusiness, ContactPage, ItemList)
✅ Sitemap.xml (auto-generated at /sitemap.xml)
✅ Robots.txt (at /robots.txt)
✅ Semantic HTML5 structure (h1→h6 hierarchy)
✅ Mobile-responsive design
✅ Fast loading (no heavy frameworks)
✅ Internal linking between pages
✅ Breadcrumb navigation (schema-compatible)
✅ Local SEO — address, phone, map embed

---

## 🏆 SEO Actions to Do After Going Live

1. **Google Search Console**
   - Verify domain ownership
   - Submit sitemap: `https://www.suyogengineers.com/sitemap.xml`

2. **Google Business Profile**
   - Claim / update your Google Business Profile
   - Add photos, products, and link to website
   - Collect Google Reviews from clients

3. **IndiaMART Profile**
   - Link your IndiaMART profile to this website
   - Add website URL in IndiaMART settings

4. **Local Citations**
   - Submit to JustDial, Sulekha, TradeIndia, ExportersIndia
   - Ensure consistent Name, Address, Phone (NAP) everywhere

5. **Real Product Images**
   - Replace emoji with actual tank/product photos
   - Add Google Image alt text optimized for keywords

6. **Content Marketing**
   - Add a Blog section with articles like:
     - "How to Choose the Right Storage Tank Material"
     - "SS 304 vs SS 316 — Which is Right for You?"
     - "Chemical Plant Setup Checklist"

7. **Backlinks**
   - Get listed on Maharashtra MIDC supplier directories
   - Ask satisfied clients for testimonials + links

---

## 📊 Admin — View Enquiries

All form submissions are saved in `data/enquiries.json`.

To fetch via API (for integration with admin panel):
```bash
curl -H "Authorization: Bearer YOUR_ADMIN_PASSWORD" \
     https://www.suyogengineers.com/api/enquiries
```

---

## 📞 Business Details in Website

- **Company:** Suyog Engineers
- **Phone:** +91-8048617049
- **Email:** info@suyogengineers.com
- **Address:** C 240, Mulay I-Square Complex, Opp Siemens, MIDC Ambad, Nashik – 422010
- **Founded:** 1998
- **GST:** Registered

---

Built for Suyog Engineers, Nashik 🏭
