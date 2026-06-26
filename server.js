/**
 * SUYOG ENGINEERS — Backend Server
 * Node.js + Express
 * Run: npm install && node server.js
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
require('dotenv').config();
const helmet = require('helmet');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));

// ── Simple HTML escape to prevent XSS in emails ──
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── Basic rate limiting (in-memory, resets on restart) ──
const rateLimitMap = new Map();
function rateLimit(ip, maxPerHour = 5) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const entry = rateLimitMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > windowMs) { entry.count = 0; entry.start = now; }
  entry.count++;
  rateLimitMap.set(ip, entry);
  return entry.count <= maxPerHour;
}

const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname)));

// ── Static assets ──
app.get('/site.webmanifest', (req, res) => res.sendFile(path.join(__dirname, 'site.webmanifest')));
app.get('/favicon.ico', (req, res) => res.sendFile(path.join(__dirname, 'images', 'favicon.ico')));
app.get('/apple-touch-icon.png', (req, res) => res.sendFile(path.join(__dirname, 'images', 'apple-touch-icon.png')));

// ── Serve HTML pages ──
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/about', (req, res) => res.sendFile(path.join(__dirname, 'about.html')));
app.get('/products', (req, res) => res.sendFile(path.join(__dirname, 'products.html')));
app.get('/services', (req, res) => res.sendFile(path.join(__dirname, 'services.html')));
app.get('/industries', (req, res) => res.sendFile(path.join(__dirname, 'industries.html')));
app.get('/contact', (req, res) => res.sendFile(path.join(__dirname, 'contact.html')));

// ── Enquiry log file ──
const ENQUIRIES_FILE = path.join(__dirname, 'data', 'enquiries.json');
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(ENQUIRIES_FILE)) {
  fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify([]));
}

// ── Mailer setup ──
// Configure with your SMTP credentials in .env
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ── POST /api/enquiry ──
app.post('/api/enquiry', async (req, res) => {
  // Rate limiting
  const clientIp = req.ip || req.connection.remoteAddress;
  if (!rateLimit(clientIp, 5)) {
    return res.status(429).json({ success: false, error: 'Too many requests. Please call us directly.' });
  }

  const { name, company, phone, email, product, capacity, material, message } = req.body;
  // Sanitize all inputs before use in HTML emails
  const safe = { name: escapeHtml(name), company: escapeHtml(company), phone: escapeHtml(phone),
    email: escapeHtml(email), product: escapeHtml(product), capacity: escapeHtml(capacity),
    material: escapeHtml(material), message: escapeHtml(message) };

  // Basic validation
  if (!name || !phone || !email || !product) {
    return res.status(400).json({ success: false, error: 'Required fields missing.' });
  }

  const enquiry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    name, company, phone, email, product, capacity, material, message,
    status: 'new'
  };

  // Save to file
  try {
    const enquiries = JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf-8'));
    enquiries.unshift(enquiry);
    fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(enquiries, null, 2));
  } catch (err) {
    console.error('Error saving enquiry:', err);
  }

  // Send email notification (if SMTP configured)
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const mailOptions = {
      from: `"Suyog Engineers Website" <${process.env.SMTP_USER}>`,
      to: process.env.NOTIFY_EMAIL || 'suyogengineers98@rediffmail.com',
      subject: `🔔 New Enquiry from ${safe.name} — ${safe.product}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#E8401C;padding:24px;text-align:center;">
            <h1 style="color:white;margin:0;font-size:1.4rem;">New Website Enquiry — Suyog Engineers</h1>
          </div>
          <div style="padding:32px;background:#f4f5f7;border:1px solid #dde1e7;">
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;width:140px;">Name:</td><td>${safe.name  or "—"}</td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Company:</td><td>${company || '—'}</td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Phone:</td><td><a href="tel:${safe.phone}">${safe.phone}</a></td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Email:</td><td><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Product:</td><td>${safe.product  or "—"}</td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Capacity:</td><td>${capacity || '—'}</td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;">Material:</td><td>${material || '—'}</td></tr>
              <tr><td style="padding:10px 0;font-weight:bold;color:#1A2332;vertical-align:top;">Message:</td><td>${message || '—'}</td></tr>
            </table>
          </div>
          <div style="padding:16px;text-align:center;font-size:.8rem;color:#6b7c93;">
            Received via suyogengineers.com at ${new Date().toLocaleString('en-IN', {timeZone:'Asia/Kolkata'})}
          </div>
        </div>
      `
    };

    // Auto-reply to client
    const clientMail = {
      from: `"Suyog Engineers" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Enquiry Received — Suyog Engineers, Nashik`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#1A2332;padding:24px;">
            <h1 style="color:white;margin:0;font-size:1.3rem;">Thank you, ${safe.name}!</h1>
          </div>
          <div style="padding:28px;background:#f4f5f7;">
            <p>We have received your enquiry for <strong>${safe.product}</strong>.</p>
            <p>Our team will review your requirement and get back to you within <strong>24 hours</strong>.</p>
            <p style="margin-top:16px;">For urgent requirements, please call us directly:</p>
            <p><strong>📞 +91-8983 603616</strong></p>
            <hr style="margin:24px 0;border:none;border-top:1px solid #dde1e7;">
            <p style="font-size:.85rem;color:#6b7c93;">
              Suyog Engineers<br>
              C 240, Mulay I-Square Complex, MIDC Ambad, Nashik – 422010<br>
              Maharashtra, India
            </p>
          </div>
        </div>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      await transporter.sendMail(clientMail);
    } catch (mailErr) {
      console.error('Mail error:', mailErr.message);
      // Don't fail the API if mail fails
    }
  }

  return res.json({ success: true, id: enquiry.id });
});

// ── GET /api/enquiries (admin) ──
app.get('/api/enquiries', (req, res) => {
  // Basic auth check
  const authHeader = req.headers['authorization'];
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin access not configured.' });
  }
  const adminPass = process.env.ADMIN_PASSWORD;
  if (authHeader !== `Bearer ${adminPass}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const enquiries = JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf-8'));
    res.json({ count: enquiries.length, enquiries });
  } catch {
    res.json({ count: 0, enquiries: [] });
  }
});

// ── Sitemap ──
app.get('/sitemap.xml', (req, res) => {
  const baseUrl = 'https://www.suyogengineers.com';
  const pages = ['', '/about', '/products', '/services', '/industries', '/contact'];
  const today = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${baseUrl}${p}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p === '' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;
  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

// ── Robots.txt ──
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Disallow: /api/
Sitemap: https://www.suyogengineers.com/sitemap.xml`);
});

// ── 404 ──
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🏭 Suyog Engineers website running at http://localhost:${PORT}\n`);
});

module.exports = app;
