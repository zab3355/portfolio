import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";

dotenv.config();

const app = express();
app.disable("x-powered-by");
// SECURITY: behind host nginx — needed so req.ip is the real client IP
// (sent to Turnstile and used for rate limiting) rather than 127.0.0.1.
app.set("trust proxy", 1);

app.use(
  cors({
    origin: [
      'http://localhost:3001',     
      'http://localhost:8080',    
      'https://portfolio.zabrown.com',
      'https://zabrown.com', 
    ],
    methods: ['POST', 'GET', 'OPTIONS'],
  })
);
app.use(express.json({ limit: "20kb" }));

// SECURITY: simple per-IP throttle for the contact form (in memory).
const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX = 5;
const contactHits = new Map<string, { start: number; count: number }>();
const contactRateLimited = (ip: string) => {
  const now = Date.now();
  const entry = contactHits.get(ip);
  if (!entry || now - entry.start > CONTACT_WINDOW_MS) {
    if (contactHits.size > 10_000) contactHits.clear();
    contactHits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > CONTACT_MAX;
};

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const isStr = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message, turnstileToken } = req.body || {};
  const fromAddress = process.env.SMTP_FROM || "me@zabrown.com";
  const toAddress = process.env.CONTACT_TO_EMAIL || fromAddress;

  if (!name || !email || !subject || !message) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required." });
  }

  // SECURITY: enforce types/lengths and a sane email (used as Reply-To header).
  if (
    !isStr(name, 100) ||
    !isStr(email, 254) ||
    !EMAIL_RE.test(email) ||
    !isStr(subject, 200) ||
    /[\r\n]/.test(name + email + subject) ||
    !isStr(message, 5000)
  ) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid input." });
  }

  if (contactRateLimited(req.ip || "unknown")) {
    return res
      .status(429)
      .json({ success: false, message: "Too many messages. Please try again later." });
  }

  if (typeof turnstileToken !== "string" || !turnstileToken || turnstileToken.length > 2048) {
    return res
      .status(400)
      .json({ success: false, message: "Captcha verification failed." });
  }

  if (!process.env.TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY is not configured");
    return res
      .status(500)
      .json({ success: false, message: "Failed to send message." });
  }

  // SECURITY: this used to run outside try/catch. In Express 4 a rejected
  // await here (Cloudflare unreachable / bad JSON) became an unhandled
  // rejection that crashes the Node process — a remote DoS.
  let verified = false;
  try {
    const verifyParams = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY,
      response: turnstileToken,
      remoteip: req.ip || "",
    });
    const verifyRes = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: verifyParams, signal: AbortSignal.timeout(10_000) }
    );
    const verifyBody = await verifyRes.json();
    verified = verifyBody?.success === true;
  } catch (err) {
    console.error("Turnstile verification error", err);
  }
  if (!verified) {
    return res
      .status(400)
      .json({ success: false, message: "Captcha verification failed." });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${fromAddress}>`,
      to: toAddress,
      replyTo: email,
      subject: subject || "New contact form message",
      text: `From: ${name} <${email}>\n\n${message}`
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Failed to send contact email", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to send message." });
  }
});

// __dirname is available in CommonJS output (no import.meta.url)
const buildPath = path.join(__dirname, "../../../build");
app.use(express.static(buildPath));

app.get("*", (_req, res) => {
  res.sendFile(path.join(buildPath, "index.html"));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
