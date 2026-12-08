# Portfolio Website Setup

## What you get
- `public/` – the website (index.html, style.css, script.js, profile.jpg = your exact photo)
- `server.js` – secure backend that sends contact emails with Nodemailer
- `.env.example` – template for your private email settings

## 1. Install
1. Install Node.js 18+ from https://nodejs.org
2. Open a terminal in this folder and run: `npm install`

## 2. Configure email (where YOUR email goes)
1. Copy `.env.example` to a new file named `.env`
2. Edit `.env`:
   - `OWNER_EMAIL` = the inbox where you want to receive messages
   - `SMTP_USER` = the email account used to send
   - `SMTP_PASS` = its app password (NOT your normal password)
   - Gmail: turn on 2-Step Verification, then create an App Password at https://myaccount.google.com/apppasswords
   - Other providers: use their SMTP host and port instead (e.g. Outlook: smtp.office365.com, port 587)
3. Your credentials stay in `.env` on the server. They are never sent to the browser.

## 3. Add your details to the page
Edit `public/index.html` and replace: `YOUR NAME`, `YOUR_EMAIL@example.com`, and each social link
in the Contact section. Delete any link you don't use.

## 4. Run and TEST
`npm start`, then open http://localhost:3000
Send a test message from the form. Check your inbox (and spam folder). Subject will be
`New Portfolio Contact – [Name]`, and Reply goes to the visitor's email.
If the form shows an error, read the terminal for the reason (usually wrong app password or port).

## 5. Go live
The form needs the Node server, so use a host that runs Node (Render, Railway, a VPS).
Add the same values from `.env` as environment variables in the host's dashboard.
Static-only hosts (GitHub Pages, Netlify drop) will NOT run the form.

## Built-in protection
Rate limit of 5 messages per 15 minutes per visitor, hidden honeypot field, server-side validation,
header-injection cleanup, 10 KB request limit, and Helmet security headers.

---
# Easier option: EmailJS (no App Password needed)

1. Create a free account at https://www.emailjs.com
2. **Email Services** > Add New Service > Gmail > sign in with your Google account. Copy the **Service ID**.
3. **Email Templates** > Create New Template, then set:
   - To Email: your own email address
   - Reply To: `{{email}}`
   - Subject: `New Portfolio Contact – {{name}}`
   - Content:
     ```
     Name: {{name}}
     Email: {{email}}
     Message: {{message}}
     ```
   Save, and copy the **Template ID**.
4. **Account > General**: copy your **Public Key**.
5. Open `public/script.js` and paste the three values at the top (`serviceId`, `templateId`, `publicKey`).
6. Optional security: in EmailJS **Account > Security**, restrict allowed domains to your website's domain once it is live.

With EmailJS set up, the form works without the Node backend, so static hosts (Netlify, GitHub Pages) also work.
If the three values are left as `YOUR_...`, the form falls back to the Node backend and `.env` settings above.
