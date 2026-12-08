require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'OWNER_EMAIL'];
const missing = required.filter((k) => !process.env[k] || process.env[k].includes('your_'));
if (missing.length) {
  console.warn(`\n[WARNING] Email is NOT configured. Missing or placeholder values: ${missing.join(', ')}`);
  console.warn('The contact form will return an error until you fill in your .env file.\n');
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ['https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'https://api.emailjs.com']
    }
  }
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent.' }
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim(); // blocks header injection

app.post('/api/contact', limiter, async (req, res) => {
  const { name, email, message, website } = req.body || {};

  // Honeypot: bots fill this hidden field. Pretend success, send nothing.
  if (website) return res.json({ ok: true });

  const n = clean(name);
  const e = clean(email);
  const m = String(message || '').trim();

  if (n.length < 2 || n.length > 100) return res.status(400).json({ error: 'Invalid name.' });
  if (!emailRe.test(e) || e.length > 150) return res.status(400).json({ error: 'Invalid email address.' });
  if (m.length < 10 || m.length > 3000) return res.status(400).json({ error: 'Message must be 10 to 3000 characters.' });
  if (missing.length) return res.status(500).json({ error: 'Email service is not configured.' });

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.OWNER_EMAIL,
      replyTo: `"${n.replace(/"/g, '')}" <${e}>`,
      subject: `New Portfolio Contact – ${n}`,
      text: `Name: ${n}\nEmail: ${e}\nMessage: ${m}`
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Send failed:', err.message);
    res.status(500).json({ error: 'Message could not be sent.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Portfolio running at http://localhost:${port}`));
