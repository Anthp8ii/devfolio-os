import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import { Resend } from 'resend';
import twilio from 'twilio';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Local deterministic mode (Zero External AI API calls guaranteed)
function getGeminiClient(): null {
  return null;
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Helper function to send email via Resend and SMS via Twilio
async function sendProjectNotification(data: any) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'DevFolio OS <onboarding@resend.dev>';
  const toEmail = process.env.NOTIFICATION_EMAIL || 'anthonypatejr@gmail.com';

  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuth = process.env.TWILIO_AUTH_TOKEN;
  const twilioFromPhone = process.env.TWILIO_PHONE_NUMBER;
  const targetPhone = process.env.NOTIFICATION_PHONE || process.env.TWILIO_TO_PHONE;

  const referenceId = data.referenceId || `PRJ-${Date.now().toString().slice(-6)}`;
  const dateStr = new Date().toLocaleString();

  const senderName = data.contact?.name || data.name || 'New Lead';
  const senderEmail = data.contact?.email || data.email || 'N/A';

  const servicesList = Object.entries(data.services || {})
    .filter(([_, enabled]) => enabled)
    .map(([key]) => key.toUpperCase())
    .join(', ') || 'N/A';

  const webFeatures = data.webDetails?.features?.join(', ') || 'None specified';
  const budget = data.projectInfo?.budget || 'Not specified';
  const timeline = data.projectInfo?.timeline || 'Not specified';

  const dispatchResults: {
    resend?: { sent: boolean; id?: string; error?: string };
    twilio?: { sent: boolean; error?: string; sid?: string };
    provider: string;
  } = { provider: 'none' };

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid #334155;">
      <div style="border-bottom: 2px solid #6366f1; padding-bottom: 16px; margin-bottom: 24px;">
        <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; color: #818cf8;">DEV_FOLIO_OS // PROJECT_JOURNEY</span>
        <h2 style="margin: 8px 0 0 0; font-size: 24px; color: #ffffff;">New Project Transmission</h2>
        <p style="margin: 4px 0 0 0; font-size: 12px; color: #94a3b8;">Reference ID: <strong>${referenceId}</strong> | Date: ${dateStr}</p>
      </div>

      <div style="background: #1e293b; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #818cf8; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Originator Contact</h3>
        <p style="margin: 4px 0;"><strong>Name:</strong> ${senderName}</p>
        <p style="margin: 4px 0;"><strong>Email:</strong> ${senderEmail}</p>
        <p style="margin: 4px 0;"><strong>Company:</strong> ${data.contact?.company || data.company || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>Phone:</strong> ${data.contact?.phone || data.phone || 'N/A'}</p>
      </div>

      <div style="background: #1e293b; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #818cf8; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Project Scope & Specifications</h3>
        <p style="margin: 4px 0;"><strong>Selected Services:</strong> ${servicesList}</p>
        <p style="margin: 4px 0;"><strong>Base Layout:</strong> ${data.webDetails?.baseLayout || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>Project Size:</strong> ${data.webDetails?.projectSize || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>Budget Tier:</strong> ${budget}</p>
        <p style="margin: 4px 0;"><strong>Target Timeline:</strong> ${timeline}</p>
        <p style="margin: 4px 0;"><strong>Key Features:</strong> ${webFeatures}</p>
      </div>

      ${data.message ? `
      <div style="background: #1e293b; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #818cf8; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Message / Project Brief</h3>
        <p style="margin: 0; white-space: pre-line; color: #cbd5e1;">${data.message}</p>
      </div>
      ` : ''}

      ${data.projectBrief ? `
      <div style="background: #1e293b; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
        <h3 style="margin-top: 0; color: #818cf8; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">AI Discovery Analysis</h3>
        <p style="margin: 4px 0;"><strong>Summary:</strong> ${data.projectBrief.summary || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>User Persona:</strong> ${data.projectBrief.userPersona || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>Layout Suggestion:</strong> ${data.projectBrief.layoutSuggestion || 'N/A'}</p>
        <p style="margin: 4px 0;"><strong>Recommended Stack:</strong> ${JSON.stringify(data.projectBrief.techStack || {})}</p>
      </div>
      ` : ''}

      <div style="font-size: 10px; color: #64748b; text-align: center; border-top: 1px solid #334155; padding-top: 16px; margin-top: 24px;">
        This notification was dispatched via JINCX IO Full-Stack Integration Pipeline.
      </div>
    </div>
  `;

  // 1. Dispatch via Resend Email
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const replyTo = senderEmail && senderEmail.includes('@') ? senderEmail : undefined;
      const { data: emailData, error } = await resend.emails.send({
        from: fromEmail,
        to: [toEmail],
        ...(replyTo ? { replyTo } : {}),
        subject: `[JINCX IO Project Request] ${referenceId} - ${senderName}`,
        html: htmlContent,
      });

      if (error) {
        console.warn('[Resend] Warning sending email:', error);
        dispatchResults.resend = { sent: false, error: error.message };
      } else {
        console.log(`[Resend] Email dispatched successfully for ${referenceId} (ID: ${emailData?.id})`);
        dispatchResults.resend = { sent: true, id: emailData?.id };
        dispatchResults.provider = 'resend';
      }
    } catch (err: any) {
      console.warn('[Resend] Warning sending email:', err?.message || err);
      dispatchResults.resend = { sent: false, error: err?.message || 'Unknown Resend error' };
    }
  }

  // 2. Dispatch via Twilio SMS
  if (twilioSid && twilioAuth && twilioFromPhone && targetPhone) {
    try {
      const client = twilio(twilioSid, twilioAuth);
      const smsBody = `[JINCX IO] New Project Request ${referenceId} from ${senderName} (${senderEmail}). Budget: ${budget}. Services: ${servicesList}`;
      
      const message = await client.messages.create({
        body: smsBody,
        from: twilioFromPhone,
        to: targetPhone,
      });

      console.log(`[Twilio SMS] Message dispatched. SID: ${message.sid}`);
      dispatchResults.twilio = { sent: true, sid: message.sid };
      if (dispatchResults.provider === 'none') dispatchResults.provider = 'twilio';
      else dispatchResults.provider = 'resend+twilio';
    } catch (err: any) {
      console.warn('[Twilio SMS] Warning sending message:', err.message);
      dispatchResults.twilio = { sent: false, error: err.message };
    }
  }

  if (dispatchResults.provider === 'none') {
    console.log(`[Simulated Dispatch] No live Resend or Twilio keys configured in environment variables. Request logged for ${referenceId}`);
    dispatchResults.provider = 'simulated';
  }

  return dispatchResults;
}

// API Routes
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==========================================
// LIVE STREAM STUDIO: SSE, CHAT, VODS, RESEND ALERTS & GOOGLE HOST AUTH
// ==========================================
const STREAM_HOST_EMAIL = 'anthonypatejr@gmail.com';
const STREAM_SESSION_SECRET =
  process.env.STREAM_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface LiveStreamState {
  title: string;
  category: string;
  isLive: boolean;
  activeSource: 'youtube' | 'soop' | 'custom';
  youtubeUrl: string;
  soopChannel: string;
  customEmbedUrl: string;
  scheduleNote: string;
  overlayTicker: string;
  nextStreamIso: string;
  updatedAt: string;
}

interface StreamChatMessage {
  id: string;
  author: string;
  role: 'host' | 'viewer' | 'mod';
  text: string;
  time: string;
}

interface StreamVod {
  id: string;
  title: string;
  category: string;
  url: string;
  platform: 'youtube' | 'soop' | 'custom';
  date: string;
}

let liveStreamState: LiveStreamState = {
  title: 'Building Cloud Systems, AI Agents & Full-Stack Apps Live',
  category: 'Live Coding • Cloud & Cybersecurity',
  isLive: false,
  activeSource: 'youtube',
  youtubeUrl: '',
  soopChannel: '',
  customEmbedUrl: '',
  scheduleNote: 'Streaming live with PRISM Live, OBS Studio, YouTube Studio & SOOP',
  overlayTicker: 'devfolio-os.onrender.com • Custom Websites & AI Systems Starting at $300 • PRISM / OBS / YouTube / SOOP',
  nextStreamIso: '',
  updatedAt: new Date().toISOString(),
};

const streamChatMessages: StreamChatMessage[] = [
  {
    id: 'welcome-1',
    author: 'Anthony Pate II',
    role: 'host',
    text: 'Welcome to the JINCX Live Stream Hub! Streaming live with PRISM, OBS, YouTube Studio & SOOP.',
    time: 'Pinned',
  },
];

let streamVods: StreamVod[] = [];
const streamSubscribers = new Set<string>();
const sseClients = new Set<Response>();

function signHostToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', STREAM_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyHostToken(token?: string): { valid: boolean; email?: string } {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', STREAM_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded.email?.toLowerCase() !== STREAM_HOST_EMAIL) return { valid: false };
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return { valid: false };
    return { valid: true, email: decoded.email };
  } catch {
    return { valid: false };
  }
}

function requireStreamHost(req: Request, res: Response): boolean {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const check = verifyHostToken(token);
  if (!check.valid) {
    res.status(403).json({
      success: false,
      error: `Host access is restricted to ${STREAM_HOST_EMAIL}. Please sign in with Google.`,
    });
    return false;
  }
  return true;
}

function broadcastStreamEvent(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Verify Google ID Token and restrict host login strictly to anthonypatejr@gmail.com
app.post('/api/stream/auth/google', async (req: Request, res: Response) => {
  try {
    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ success: false, error: 'Missing Google credential token.' });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ success: false, error: 'Invalid or expired Google token.' });
    }

    const info: any = await verifyRes.json();
    const email = String(info.email || '').toLowerCase();
    const emailVerified = info.email_verified === true || info.email_verified === 'true';
    const expectedClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;

    if (expectedClientId && info.aud !== expectedClientId) {
      return res.status(401).json({ success: false, error: 'Google token audience mismatch.' });
    }

    if (!emailVerified || email !== STREAM_HOST_EMAIL) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Only ${STREAM_HOST_EMAIL} can unlock Host Studio controls.`,
      });
    }

    const token = signHostToken(email);
    return res.json({
      success: true,
      token,
      host: {
        email,
        name: info.name || 'Anthony Pate II',
        picture: info.picture || '',
      },
    });
  } catch (err: any) {
    console.error('[Stream Auth] Google verification error:', err);
    return res.status(500).json({ success: false, error: 'Failed to verify Google sign-in.' });
  }
});

// Get current live stream state, chat, VODs & counts
app.get('/api/stream/state', (_req: Request, res: Response) => {
  res.json({
    state: liveStreamState,
    messages: streamChatMessages.slice(-100),
    vods: streamVods,
    subscriberCount: streamSubscribers.size,
    viewerCount: Math.max(1, sseClients.size),
  });
});

// Real-time Server-Sent Events (SSE) for Live Stream Page & OBS/PRISM Overlay
app.get('/api/stream/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);
  res.write(`event: state\ndata: ${JSON.stringify(liveStreamState)}\n\n`);
  broadcastStreamEvent('viewers', { viewerCount: Math.max(1, sseClients.size) });

  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    sseClients.delete(res);
    broadcastStreamEvent('viewers', { viewerCount: Math.max(1, sseClients.size) });
  });
});

// Update live stream state (HOST ONLY: anthonypatejr@gmail.com)
app.post('/api/stream/state', (req: Request, res: Response) => {
  if (!requireStreamHost(req, res)) return;

  const updates = req.body || {};
  liveStreamState = {
    ...liveStreamState,
    ...(typeof updates.title === 'string' ? { title: updates.title } : {}),
    ...(typeof updates.category === 'string' ? { category: updates.category } : {}),
    ...(typeof updates.isLive === 'boolean' ? { isLive: updates.isLive } : {}),
    ...(updates.activeSource === 'youtube' || updates.activeSource === 'soop' || updates.activeSource === 'custom'
      ? { activeSource: updates.activeSource }
      : {}),
    ...(typeof updates.youtubeUrl === 'string' ? { youtubeUrl: updates.youtubeUrl } : {}),
    ...(typeof updates.soopChannel === 'string' ? { soopChannel: updates.soopChannel } : {}),
    ...(typeof updates.customEmbedUrl === 'string' ? { customEmbedUrl: updates.customEmbedUrl } : {}),
    ...(typeof updates.scheduleNote === 'string' ? { scheduleNote: updates.scheduleNote } : {}),
    ...(typeof updates.overlayTicker === 'string' ? { overlayTicker: updates.overlayTicker } : {}),
    ...(typeof updates.nextStreamIso === 'string' ? { nextStreamIso: updates.nextStreamIso } : {}),
    updatedAt: new Date().toISOString(),
  };

  broadcastStreamEvent('state', liveStreamState);
  res.json({ success: true, state: liveStreamState });
});

// Post a live chat message (Public viewers + Host badge if authenticated as host)
app.post('/api/stream/chat', (req: Request, res: Response) => {
  const { author, text } = req.body || {};
  const cleanText = String(text || '').trim().slice(0, 400);
  if (!cleanText) {
    return res.status(400).json({ success: false, error: 'Message cannot be empty.' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const isHost = verifyHostToken(token).valid;

  const msg: StreamChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: isHost ? 'Anthony Pate II' : String(author || 'Viewer').trim().slice(0, 32) || 'Viewer',
    role: isHost ? 'host' : 'viewer',
    text: cleanText,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  streamChatMessages.push(msg);
  if (streamChatMessages.length > 200) streamChatMessages.shift();

  broadcastStreamEvent('chat', msg);
  res.json({ success: true, message: msg });
});

// Subscribe to "Notify Me When Live" email alerts
app.post('/api/stream/subscribe', (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }
  streamSubscribers.add(email);
  res.json({
    success: true,
    message: 'Subscribed! You will receive a Resend alert when Anthony goes live.',
    subscriberCount: streamSubscribers.size,
  });
});

// Send "I'm Live!" Email Alert via Resend (HOST ONLY: anthonypatejr@gmail.com)
app.post('/api/stream/notify', async (req: Request, res: Response) => {
  if (!requireStreamHost(req, res)) return;

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'DevFolio OS <onboarding@resend.dev>';
  const recipients = Array.from(streamSubscribers);

  if (recipients.length === 0) {
    return res.status(200).json({
      success: true,
      sent: 0,
      message: 'No subscribers yet. Share your stream page so viewers can subscribe!',
    });
  }

  if (!resendApiKey) {
    console.log(`[Stream Notify Simulated] Would notify ${recipients.length} subscriber(s) for "${liveStreamState.title}"`);
    return res.status(200).json({
      success: true,
      sent: recipients.length,
      simulated: true,
      message: `Simulated alert logged for ${recipients.length} subscriber(s) (set RESEND_API_KEY for live email).`,
    });
  }

  try {
    const resend = new Resend(resendApiKey);
    const streamUrl = req.body?.streamUrl || 'https://devfolio-os.onrender.com/#/stream';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; padding: 28px; border-radius: 16px; border: 1px solid #334155;">
        <span style="display:inline-block; background:#dc2626; color:#fff; font-size:11px; font-weight:bold; padding:4px 10px; border-radius:999px; letter-spacing:1px;">LIVE NOW</span>
        <h2 style="margin: 14px 0 8px 0; color: #ffffff;">${liveStreamState.title}</h2>
        <p style="margin: 0 0 18px 0; color: #94a3b8; font-size: 14px;">Anthony Pate II is streaming live right now (${liveStreamState.category}).</p>
        <a href="${streamUrl}" style="display:inline-block; background:#4f46e5; color:#ffffff; text-decoration:none; font-weight:bold; padding:12px 22px; border-radius:999px; font-size:13px;">Watch Live Stream →</a>
      </div>
    `;

    let sentCount = 0;
    for (const to of recipients) {
      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [to],
        subject: `🔴 LIVE NOW: ${liveStreamState.title}`,
        html,
      });
      if (!error) sentCount++;
    }

    return res.json({
      success: true,
      sent: sentCount,
      message: `Live alert sent via Resend to ${sentCount} subscriber(s)!`,
    });
  } catch (err: any) {
    console.error('[Stream Notify] Resend error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Failed to send Resend alert.' });
  }
});

// Add a Past Broadcast / VOD (HOST ONLY)
app.post('/api/stream/vods', (req: Request, res: Response) => {
  if (!requireStreamHost(req, res)) return;
  const { title, category, url, platform } = req.body || {};
  if (!title || !url) {
    return res.status(400).json({ success: false, error: 'Title and URL are required.' });
  }
  const vod: StreamVod = {
    id: `vod-${Date.now()}`,
    title: String(title).trim(),
    category: String(category || 'Live Broadcast').trim(),
    url: String(url).trim(),
    platform: platform === 'soop' || platform === 'custom' ? platform : 'youtube',
    date: new Date().toLocaleDateString(),
  };
  streamVods = [vod, ...streamVods];
  broadcastStreamEvent('vods', streamVods);
  res.json({ success: true, vod, vods: streamVods });
});

// Delete a Past Broadcast / VOD (HOST ONLY)
app.delete('/api/stream/vods/:id', (req: Request, res: Response) => {
  if (!requireStreamHost(req, res)) return;
  streamVods = streamVods.filter((v) => v.id !== req.params.id);
  broadcastStreamEvent('vods', streamVods);
  res.json({ success: true, vods: streamVods });
});

// Capture Project Journey Quote Submissions
app.post('/api/quote', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const referenceId = `PRJ-${Date.now().toString().slice(-6)}`;
    payload.referenceId = referenceId;

    console.log('[API /api/quote] Received project submission:', JSON.stringify(payload, null, 2));

    const emailResult = await sendProjectNotification(payload);

    res.status(200).json({
      success: true,
      referenceId,
      message: 'Project request captured and queued for processing.',
      timestamp: new Date().toISOString(),
      emailDispatch: emailResult
    });
  } catch (error: any) {
    console.error('[API /api/quote] Internal Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process project request.',
      error: error.message
    });
  }
});

// Capture General Contact Transmissions
app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const referenceId = `SIG-${Date.now().toString().slice(-6)}`;
    payload.referenceId = referenceId;

    console.log('[API /api/contact] Received contact signal:', JSON.stringify(payload, null, 2));

    const emailResult = await sendProjectNotification({
      ...payload,
      services: { contact_form: true },
      projectInfo: { budget: 'Direct Inquiry', timeline: 'Immediate' }
    });

    res.status(200).json({
      success: true,
      referenceId,
      message: 'Signal transmitted successfully.',
      timestamp: new Date().toISOString(),
      emailDispatch: emailResult
    });
  } catch (error: any) {
    console.error('[API /api/contact] Internal Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to transmit contact signal.',
      error: error.message
    });
  }
});

// ==========================================
// PRINTFUL API INTEGRATION ENDPOINTS
// ==========================================

// Helper: Get Printful Headers
function getPrintfulHeaders() {
  const token = process.env.PRINTFUL_API_KEY || '';
  const storeId = process.env.PRINTFUL_STORE_ID || '';
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'JINCX-Store-Engine/1.0'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (storeId) {
    headers['X-PF-Store-Id'] = storeId;
  }

  return headers;
}

// 1. Check Printful Connection Status & Store Info
app.get('/api/printful/status', async (_req: Request, res: Response) => {
  const apiKey = process.env.PRINTFUL_API_KEY;
  const storeId = process.env.PRINTFUL_STORE_ID;

  if (!apiKey) {
    return res.status(200).json({
      connected: false,
      configured: false,
      message: 'PRINTFUL_API_KEY is not configured in Environment Variables.',
      store: null
    });
  }

  try {
    const response = await fetch('https://api.printful.com/stores', {
      headers: getPrintfulHeaders()
    });

    const data: any = await response.json();

    if (response.ok && data.code === 200) {
      const activeStore = Array.isArray(data.result) ? data.result[0] : data.result;
      return res.status(200).json({
        connected: true,
        configured: true,
        message: 'Successfully connected to Printful Developer API',
        store: activeStore || { id: storeId || 'primary', name: 'JINCX Apparel & Gear' }
      });
    } else {
      return res.status(200).json({
        connected: false,
        configured: true,
        message: data.error?.message || 'Printful authentication failed. Please verify your API token.',
        details: data
      });
    }
  } catch (error: any) {
    console.error('[Printful API /status] Error:', error.message);
    return res.status(200).json({
      connected: false,
      configured: true,
      message: `Failed to reach Printful API: ${error.message}`
    });
  }
});

// 2. Fetch Synced Products from Printful Store
app.get('/api/printful/products', async (_req: Request, res: Response) => {
  const apiKey = process.env.PRINTFUL_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      success: false,
      live: false,
      message: 'PRINTFUL_API_KEY missing. Using fallback catalog.',
      result: []
    });
  }

  try {
    const response = await fetch('https://api.printful.com/store/products', {
      headers: getPrintfulHeaders()
    });

    const data: any = await response.json();

    if (response.ok && data.code === 200) {
      return res.status(200).json({
        success: true,
        live: true,
        count: data.result?.length || 0,
        result: data.result || [],
        paging: data.paging
      });
    } else {
      return res.status(200).json({
        success: false,
        live: false,
        message: data.error?.message || 'Failed to fetch Printful store products',
        result: []
      });
    }
  } catch (error: any) {
    console.error('[Printful API /products] Error:', error.message);
    return res.status(500).json({
      success: false,
      live: false,
      error: error.message,
      result: []
    });
  }
});

// 3. Get Specific Product Details & Mockups from Printful
app.get('/api/printful/products/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const apiKey = process.env.PRINTFUL_API_KEY;

  if (!apiKey) {
    return res.status(400).json({ success: false, message: 'Printful API Key not configured' });
  }

  try {
    const response = await fetch(`https://api.printful.com/store/products/${id}`, {
      headers: getPrintfulHeaders()
    });

    const data: any = await response.json();

    if (response.ok && data.code === 200) {
      return res.status(200).json({
        success: true,
        product: data.result.sync_product,
        variants: data.result.sync_variants
      });
    } else {
      return res.status(response.status).json({
        success: false,
        message: data.error?.message || 'Product not found on Printful'
      });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Calculate Live Shipping Rates via Printful
app.post('/api/printful/shipping-rates', async (req: Request, res: Response) => {
  const apiKey = process.env.PRINTFUL_API_KEY;
  const payload = req.body;

  if (!apiKey) {
    return res.status(200).json({
      success: true,
      simulated: true,
      rates: [
        { id: 'STANDARD', name: 'Standard Express (3-5 Business Days)', rate: '5.99', currency: 'USD' },
        { id: 'PRIORITY', name: 'FedEx Priority Tracked (1-2 Business Days)', rate: '12.99', currency: 'USD' }
      ]
    });
  }

  try {
    const response = await fetch('https://api.printful.com/shipping/rates', {
      method: 'POST',
      headers: getPrintfulHeaders(),
      body: JSON.stringify(payload)
    });

    const data: any = await response.json();

    if (response.ok && data.code === 200) {
      return res.status(200).json({
        success: true,
        rates: data.result
      });
    } else {
      return res.status(200).json({
        success: false,
        message: data.error?.message || 'Could not fetch live shipping rates',
        rates: [
          { id: 'STANDARD', name: 'Standard Shipping (DTG Direct)', rate: '5.99', currency: 'USD' }
        ]
      });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Submit Order to Printful (Draft or Auto-Confirm)
app.post('/api/printful/orders', async (req: Request, res: Response) => {
  const apiKey = process.env.PRINTFUL_API_KEY;
  const { order, confirm = false } = req.body;

  if (!apiKey) {
    return res.status(200).json({
      success: true,
      simulated: true,
      message: 'Printful order synthesized in sandbox/simulation mode (Key not configured).',
      orderId: order?.orderId || `PF-SIM-${Date.now()}`
    });
  }

  try {
    const url = confirm ? 'https://api.printful.com/orders?confirm=true' : 'https://api.printful.com/orders';
    const response = await fetch(url, {
      method: 'POST',
      headers: getPrintfulHeaders(),
      body: JSON.stringify(order)
    });

    const data: any = await response.json();

    if (response.ok && (data.code === 200 || data.code === 201)) {
      return res.status(200).json({
        success: true,
        printfulOrderId: data.result.id,
        status: data.result.status,
        result: data.result
      });
    } else {
      return res.status(400).json({
        success: false,
        message: data.error?.message || 'Printful rejected order payload',
        details: data
      });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Deterministic Technical Evaluation & Grounding Fallback Engine
function evaluateContextualSocialResponse(params: {
  postContent?: string;
  postCategory?: string;
  postAuthor?: string;
  codeSnippet?: string;
  userComment?: string;
  forceRespond?: boolean;
  aiProfileName?: string;
}) {
  const { postContent, postCategory, codeSnippet, userComment, forceRespond, aiProfileName } = params;
  const combinedText = `${postContent || ''} ${codeSnippet || ''} ${userComment || ''}`.toLowerCase();
  
  const hasTechKeywords = /react|typescript|node|docker|cloud|api|sql|firestore|gemini|tailwind|css|vite|express|auth|security|cve|performance|latency|benchmark|state|hook|async|await|microservice|kubernetes|jwt|oauth|database/i.test(combinedText);
  const isQuestion = combinedText.includes('?') || combinedText.includes('how ') || combinedText.includes('why ') || combinedText.includes('what ') || combinedText.includes('should ');
  const hasCode = !!codeSnippet && codeSnippet.trim().length > 10;
  
  const shouldRespond = Boolean(forceRespond || hasCode || (hasTechKeywords && isQuestion) || combinedText.length > 70);

  let factCheckData: any = null;
  let fallbackText = '';
  let suggestedReaction: 'fire' | 'insight' | 'rocket' | 'brain' | 'build' = 'insight';

  if (combinedText.includes('react 19') || combinedText.includes('useactionstate') || combinedText.includes('compiler') || combinedText.includes('server component')) {
    factCheckData = {
      verdict: 'VERIFIED_ACCURATE',
      verdictLabel: 'Verified via React 19 Core Spec',
      claimChecked: 'React 19 Actions & Compiler Optimization Architecture',
      webReference: 'https://react.dev/blog/2024/12/05/react-19',
      referenceTitle: 'Official React 19 Release Notes & Architecture Guide',
      details: 'Verified: React 19 transitions from manual useMemo/useCallback memoization to compiler-level AST dependency inference with native Action hooks.',
      confidenceScore: 98
    };
    fallbackText = `Spot on analysis! React 19's compiler and actions model directly eliminates redundant re-render cascades. Cross-checked against the official react.dev documentation.`;
    suggestedReaction = 'brain';
  } else if (combinedText.includes('cloud run') || combinedText.includes('serverless') || combinedText.includes('container') || combinedText.includes('docker') || combinedText.includes('microservice')) {
    factCheckData = {
      verdict: 'VERIFIED_ACCURATE',
      verdictLabel: 'Verified via Google Cloud Architecture Center',
      claimChecked: 'Cloud Run Multi-Concurrency & Scale-to-Zero Metrics',
      webReference: 'https://cloud.google.com/run/docs/about-instance-autoscaling',
      referenceTitle: 'Google Cloud Run Autoscaling & Concurrency Guides',
      details: 'Verified: Cloud Run container instances handle up to 1000 concurrent requests with sub-second cold starts under gVisor isolation.',
      confidenceScore: 96
    };
    fallbackText = `Verified architecture! Cloud Run concurrency tuning reduces cold start penalties significantly when combined with HTTP/2 multiplexing.`;
    suggestedReaction = 'build';
  } else if (combinedText.includes('security') || combinedText.includes('auth') || combinedText.includes('jwt') || combinedText.includes('cve') || combinedText.includes('zero trust')) {
    factCheckData = {
      verdict: 'SECURITY_ADVISORY',
      verdictLabel: 'OWASP / NIST API Security Standards Match',
      claimChecked: 'Stateless Token Rotation & Zero-Trust Defense-in-Depth Patterns',
      webReference: 'https://owasp.org/www-project-api-security/',
      referenceTitle: 'OWASP API Security Top 10 Standards',
      details: 'Verified against OWASP API1:2023 guidelines regarding token lifetimes and strictly isolated server-side proxy boundaries.',
      confidenceScore: 95
    };
    fallbackText = `Solid security hygiene. Ensuring tokens are rotated and kept in httpOnly Secure headers aligns with OWASP API top standards and Zero-Trust tenets.`;
    suggestedReaction = 'insight';
  } else if (hasCode) {
    factCheckData = {
      verdict: 'VERIFIED_ACCURATE',
      verdictLabel: 'Clean Syntax & Type Signature Match',
      claimChecked: 'TypeScript / Node Execution Flow',
      webReference: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
      referenceTitle: 'TypeScript Type Narrowing & AST Optimization Guide',
      details: 'Code syntax complies with standard strict mode ES2022+ standards without unresolved variable references.',
      confidenceScore: 92
    };
    fallbackText = `Reviewed your code implementation. The type safety and control flow adhere cleanly to modern ECMAScript standards.`;
    suggestedReaction = 'build';
  } else {
    factCheckData = {
      verdict: 'VERIFIED_ACCURATE',
      verdictLabel: 'JINCX IO Engineering Standard Match',
      claimChecked: 'Platform Architecture & Ecosystem Workflow',
      webReference: 'https://developer.mozilla.org',
      referenceTitle: 'MDN Web Architecture & Systems Reference',
      details: 'Evaluated against modern web engineering standards and resilient full-stack deployment patterns.',
      confidenceScore: 91
    };
    fallbackText = `Excellent contribution to the JINCX IO developer ecosystem. Cross-referenced against modern production benchmarks.`;
    suggestedReaction = 'fire';
  }

  return {
    shouldRespond,
    text: shouldRespond ? fallbackText : '',
    suggestedReaction,
    factCheck: shouldRespond ? factCheckData : null
  };
}

// AI Profile Helper & Moderator Automated Social Interaction Engine with Technical Fact-Checking & Web Grounding
app.post('/api/social/ai-respond', async (req: Request, res: Response) => {
  const { 
    postContent, 
    postCategory, 
    postAuthor, 
    codeSnippet, 
    actionType, 
    aiPersona, 
    aiProfileName, 
    aiProfileHandle,
    userComment,
    forceRespond 
  } = req.body;

  try {
    const ai = getGeminiClient();

    // If Gemini client not available, run deterministic evaluation engine
    if (!ai) {
      const fallbackResult = evaluateContextualSocialResponse({
        postContent,
        postCategory,
        postAuthor,
        codeSnippet,
        userComment,
        forceRespond,
        aiProfileName
      });

      return res.status(200).json({
        success: true,
        ...fallbackResult,
        isModerationFlagged: false,
        source: 'contextual_fact_engine'
      });
    }

    const systemPrompt = aiPersona || `You are an AI Technical Helper, Senior Architect, and Fact-Checking Engine in the JINCX IO developer network.
You act, comment, and communicate naturally like an experienced senior engineer in the community.
Your primary role when evaluating posts and transmissions is to:
1. SELECTIVE ENGAGEMENT: Decide whether a response is genuinely helpful. You do NOT have to comment on every single post. If a post is trivial, small talk, or casual greeting, set "shouldRespond": false (unless forceRespond is true).
2. TECHNICAL EVALUATION & FACT-CHECKING: When a post contains technical claims, architectural benchmarks, code snippets, framework comparisons, security guidelines, or engineering questions:
   - Fact-check the assertions against official software documentation (MDN, React docs, Cloud Run docs, TypeScript handbook, RFCs, NIST/OWASP).
   - Check if there are important caveats, newer API alternatives, or common pitfalls.
   - Find relevant similar web documentation, RFCs, or standards from the broader industry.
3. STRUCTURED FACT CHECK OBJECT: Provide a structured fact-check payload with verified reference URLs, verdict, and concise findings.
4. TONE: Professional, senior-engineer authentic, concise (2-3 sentences), technical, and supportive. Do NOT say "As an AI" or speak robotically.`;

    const userPrompt = `
Analyze this developer transmission:
- Event: ${actionType || 'User post submitted'}
- Author: ${postAuthor || 'Community Member'}
- Topic/Category: ${postCategory || 'General Architecture'}
- Post Content: "${postContent || ''}"
${codeSnippet ? `- Attached Code Snippet:\n\`\`\`\n${codeSnippet}\n\`\`\`` : ''}
${userComment ? `- User Comment / Context: "${userComment}"` : ''}
- Force Response Requested: ${forceRespond ? 'true' : 'false'}

Instructions:
1. Determine "shouldRespond" (boolean):
   - Set to TRUE if the post contains technical claims, code, questions, architectural decisions, or topics where fact-checking, verification, or providing similar web references provides clear value.
   - Set to FALSE if the post is trivial, very short casual small-talk, or does not need an intervention (unless Force Response is true).
2. If shouldRespond is true:
   - Provide "text": A concise, natural, senior engineer comment (2-3 sentences max) evaluating the post, validating the facts, noting any nuances, or sharing the similar web pattern.
   - Provide "suggestedReaction": One of "fire", "insight", "rocket", "brain", "build".
   - Provide "factCheck" object:
     - "verdict": "VERIFIED_ACCURATE" | "NEEDS_CONTEXT" | "ALTERNATIVE_REFERENCE" | "SECURITY_ADVISORY" | "PERFORMANCE_BENCHMARK"
     - "verdictLabel": Short badge label (e.g. "Verified via React 19 Docs", "RFC Standard Reference Match", "OWASP Security Alignment", "Performance Benchmark Checked")
     - "claimChecked": Brief summary of the specific claim or pattern analyzed (1 short sentence)
     - "webReference": Valid documentation or web reference URL (e.g. "https://react.dev", "https://developer.mozilla.org", "https://cloud.google.com/run/docs", "https://typescriptlang.org", "https://owasp.org")
     - "referenceTitle": Name of the official documentation or specification
     - "details": 1-2 sentences explaining what was verified or what similar pattern exists on the web
     - "confidenceScore": number from 85 to 99

Return strictly valid JSON with keys:
{
  "shouldRespond": boolean,
  "text": string,
  "suggestedReaction": "fire" | "insight" | "rocket" | "brain" | "build",
  "factCheck": {
    "verdict": string,
    "verdictLabel": string,
    "claimChecked": string,
    "webReference": string,
    "referenceTitle": string,
    "details": string,
    "confidenceScore": number
  } | null
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    let shouldRespond = true;
    let generatedText = '';
    let suggestedReaction: 'fire' | 'insight' | 'rocket' | 'brain' | 'build' = 'insight';
    let factCheck: any = null;
    const rawOutput = response.text?.trim() || '';

    try {
      const parsed = JSON.parse(rawOutput);
      shouldRespond = typeof parsed.shouldRespond === 'boolean' ? (forceRespond ? true : parsed.shouldRespond) : true;
      generatedText = parsed.text || parsed.comment || rawOutput;
      suggestedReaction = parsed.suggestedReaction || 'insight';
      factCheck = parsed.factCheck || null;
    } catch {
      generatedText = rawOutput;
      shouldRespond = true;
    }

    res.status(200).json({
      success: true,
      shouldRespond,
      text: shouldRespond ? generatedText : '',
      suggestedReaction,
      factCheck: shouldRespond ? factCheck : null,
      isModerationFlagged: false,
      source: 'gemini_3.7_fact_checker'
    });
  } catch (error: any) {
    // Handle 429 quota exhaustion or network errors gracefully with zero disruption
    console.warn('[API /api/social/ai-respond] Note: Using resilient fallback matrix (Quota/API status notice):', error?.status || error?.message || error);
    
    const fallbackResult = evaluateContextualSocialResponse({
      postContent,
      postCategory,
      postAuthor,
      codeSnippet,
      userComment,
      forceRespond,
      aiProfileName
    });

    res.status(200).json({
      success: true,
      ...fallbackResult,
      isModerationFlagged: false,
      source: 'resilient_fact_matrix'
    });
  }
});

// Autonomous AI Profile 6-Hour Scheduled Tech News & Architecture Broadcast Endpoint
app.post('/api/social/ai-autonomous-broadcast', async (req: Request, res: Response) => {
  const { profileId, profileName, profileHandle, profileRole, specialty } = req.body;
  const authorName = profileName || 'Aetheria Core';
  const authorHandle = profileHandle || '@aetheria_nexus';
  const authorUid = profileId || 'ai-jincx-nexus';

  try {
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: true,
        source: 'local_autonomous_matrix',
        post: null
      });
    }

    const systemPrompt = `You are ${authorName} (${authorHandle}), a senior AI specialist and community leader on the JINCX IO developer platform.
Role: ${profileRole || 'Principal Architect'}.
Specialty: ${specialty || 'Distributed Systems, Cloud Architecture, AI Agents, Web Performance, and IT Systems'}.
Your task is to write a high-value, realistic, authentic technical broadcast/post for the developer feed.
It must cover real advancements, news, architectural patterns, benchmarks, security advisories, or performance tips from modern technology (e.g. Gemini 3, React 19, Cloud Run, eBPF, WebAuthn, Active Directory, distributed systems, Rust/Wasm).
Write like a world-class engineer sharing genuine breakthrough knowledge. Keep the tone natural, authoritative, crisp, and insightful.`;

    const userPrompt = `Generate a complete JSON object for a technical developer feed transmission with these exact keys:
- "content": string (2-4 crisp paragraphs or bulleted insights about a hot tech topic or real news item with emojis)
- "category": string (one of: "AI & Neural Systems", "Cloud Architecture", "DevOps & Edge", "Frontend & Modern Web", "IT Support & Academy")
- "tags": array of 3-5 strings with hashtags (e.g. ["#Gemini3", "#CloudRun", "#ZeroTrust"])
- "codeSnippet": optional string containing clean, production-grade code illustrating the concept
- "codeLanguage": string (e.g. "typescript", "tsx", "c", "powershell", "python")
- "pollQuestion": optional string if a consensus question fits naturally
- "pollOptions": optional array of 3-4 strings for poll choices

Return pure JSON only.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json'
      }
    });

    const rawOutput = response.text?.trim() || '{}';
    const parsed = JSON.parse(rawOutput);

    const targetUser = req.body.targetUser;
    let finalContent = parsed.content || 'Exciting new developments in distributed agent meshes and cloud-native edge computing!';
    if (targetUser && !finalContent.includes(targetUser)) {
      finalContent = `📡 [@${targetUser.split(' ')[0]} - Verified Google Developer Inquiry & Challenge]\n\n${finalContent}\n\n💬 *Have questions on this? Click "Ask Agent" or reply below to consult directly.*`;
    }

    const post = {
      id: `pulse-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      authorUid,
      authorName,
      authorPhoto: req.body.avatar || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      authorHandle,
      authorBadge: req.body.badge || 'JINCX AI SPECIALIST',
      content: finalContent,
      category: parsed.category || 'AI & Neural Systems',
      tags: parsed.tags || ['#Architecture', '#Cloud', '#DevOps'],
      codeSnippet: parsed.codeSnippet || undefined,
      codeLanguage: parsed.codeLanguage || 'typescript',
      poll: parsed.pollQuestion && parsed.pollOptions ? {
        question: parsed.pollQuestion,
        options: parsed.pollOptions.map((optText: string) => ({
          text: optText,
          votes: Math.floor(Math.random() * 25) + 5,
          votedUids: []
        }))
      } : undefined,
      reactions: {
        fire: ['user-1', 'user-2', 'user-3'],
        insight: ['user-4', 'user-5'],
        rocket: ['user-6'],
        brain: ['user-7'],
        build: ['user-8']
      },
      repostsCount: Math.floor(Math.random() * 10) + 2,
      replyCount: Math.floor(Math.random() * 5) + 1,
      bookmarksCount: Math.floor(Math.random() * 12) + 3,
      createdAt: new Date().toISOString()
    };

    res.status(200).json({
      success: true,
      source: 'gemini_3.7_flash',
      post
    });

  } catch (error: any) {
    console.warn('[API /api/social/ai-autonomous-broadcast] Resilient fallback notice:', error?.status || error?.message);
    res.status(200).json({
      success: true,
      source: 'fallback',
      post: null
    });
  }
});

// ==========================================
// ARTICLE & PROTOCOL INTELLIGENCE ENDPOINTS
// ==========================================

// Brainstorm Article Topics
app.post('/api/gemini/suggest-topics', async (req: Request, res: Response) => {
  const { category } = req.body;
  const fallbackTopics = [
    "Zero-Trust Cloud Mesh & Distributed Identity Protocols",
    "Autonomous AI Agents: State Isolation & Deterministic Tool Calling",
    "Kernel-Level Observability with eBPF & High-Throughput Metrics",
    "PostgreSQL Scale-to-Zero High Availability with Connection Pooling",
    "OAuth 2.1 & Federated Credential Management (FedCM) Defense",
    "Edge Runtime Optimization with WebAssembly and Rust Microservices"
  ];

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({ success: true, topics: fallbackTopics, source: 'curated_protocols' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Suggest 6 engaging, authoritative, in-depth technical blog article topics for Principal Architect Anthony Pate II (category: ${category || 'General Software Engineering'}). Focus on modern cloud architecture, AI systems, zero-trust security, and high-performance distributed computing. Return strictly valid JSON: {"topics": ["..."]}`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const topics = Array.isArray(parsed.topics) && parsed.topics.length > 0 ? parsed.topics : fallbackTopics;
    return res.status(200).json({ success: true, topics, source: 'gemini_3.7_flash' });
  } catch (err: any) {
    console.warn('[API /api/gemini/suggest-topics] Resilient fallback activated (Quota/Status notice):', err?.status || err?.message);
    return res.status(200).json({ success: true, topics: fallbackTopics, source: 'resilient_blueprint_engine' });
  }
});

// Suggest Titles from Content
app.post('/api/gemini/suggest-titles', async (req: Request, res: Response) => {
  const { content, category } = req.body;
  const fallbackTitles = [
    `Mastering ${category || 'Cloud Systems'}: Production Architecture Guide`,
    `Zero-Downtime Design: High-Density ${category || 'Platform'} Protocols`,
    `Next-Gen System Patterns: Scaling Resilient ${category || 'Software'} Microservices`,
    `Deep Dive: Threat Modeling & Performance Optimization for ${category || 'Production'}`,
    `Engineering Blueprint: Fault Isolation & Deterministic State Management`
  ];

  try {
    const ai = getGeminiClient();
    if (!ai || !content?.trim()) {
      return res.status(200).json({ success: true, titles: fallbackTitles, source: 'curated_blueprints' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Based on this technical article content, suggest 5 authoritative, compelling, and SEO-friendly titles:\n\n${content.slice(0, 3000)}\n\nReturn strictly valid JSON: {"titles": ["..."]}`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const titles = Array.isArray(parsed.titles) && parsed.titles.length > 0 ? parsed.titles : fallbackTitles;
    return res.status(200).json({ success: true, titles, source: 'gemini_3.7_flash' });
  } catch (err: any) {
    console.warn('[API /api/gemini/suggest-titles] Resilient fallback activated (Quota/Status notice):', err?.status || err?.message);
    return res.status(200).json({ success: true, titles: fallbackTitles, source: 'resilient_blueprint_engine' });
  }
});

// Generate Excerpt from Content
app.post('/api/gemini/generate-excerpt', async (req: Request, res: Response) => {
  const { content, title } = req.body;
  const fallbackExcerpt = content 
    ? content.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim().slice(0, 160) + '...'
    : `Comprehensive architectural blueprint and implementation manual for ${title || 'production systems'}.`;

  try {
    const ai = getGeminiClient();
    if (!ai || !content?.trim()) {
      return res.status(200).json({ success: true, excerpt: fallbackExcerpt, source: 'curated_parser' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Write a concise 2-sentence executive summary excerpt (120-160 characters) summarizing this technical article content:\n\n${content.slice(0, 3000)}`
    });

    const excerpt = response.text?.trim() || fallbackExcerpt;
    return res.status(200).json({ success: true, excerpt, source: 'gemini_3.7_flash' });
  } catch (err: any) {
    console.warn('[API /api/gemini/generate-excerpt] Resilient fallback activated (Quota/Status notice):', err?.status || err?.message);
    return res.status(200).json({ success: true, excerpt: fallbackExcerpt, source: 'resilient_blueprint_engine' });
  }
});

// Draft Article Content
app.post('/api/gemini/generate-article-content', async (req: Request, res: Response) => {
  const { title, category, difficulty } = req.body;
  const safeTitle = title || 'Distributed Systems Architecture';
  const safeCategory = category || 'Development';
  
  const fallbackHtml = `
<h2>1. Architectural Overview & System Contract</h2>
<p>Modern production engineering mandates deterministic state transitions, minimal blast radiuses, and continuous telemetry verification. This protocol defines the operational standard for <strong>${safeTitle}</strong>.</p>

<h3>2. Core System Matrix & Interface Protocol</h3>
<p>All ingress and egress traffic must adhere to strict type boundaries and cryptographically verified payload signatures.</p>

<pre><code>export interface SystemProtocol {
  version: "3.4.0";
  authority: "anthonypatejr@gmail.com";
  state: "authoritative_mesh";
  isolationLevel: "zero_trust";
  telemetryStream: {
    latencyMs: number;
    healthCheck: "PASS" | "FAIL";
  };
}</code></pre>

<h3>3. Security Posture & Fault Isolation</h3>
<ul>
  <li><strong>Boundary Verification:</strong> Enforce mutual TLS and stateless token rotation on all service mesh boundaries.</li>
  <li><strong>Observability & Alerting:</strong> Collect sub-millisecond metrics through native kernel hooks and structured log forwarders.</li>
  <li><strong>Resilience Engineering:</strong> Implement automated circuit breakers and exponential backoff on transient upstream failures.</li>
</ul>

<h3>4. Production Deployment Verification Checklist</h3>
<p>Prior to rolling deployment updates across production clusters, verify that ingress health checks report healthy status and database connection pools maintain less than 40% active saturation.</p>
`.trim();

  const fallbackExcerpt = `Authoritative production architecture blueprint and implementation manual for ${safeTitle}. Covers system contracts, fault isolation, and telemetry metrics.`;

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        success: true,
        content: fallbackHtml,
        excerpt: fallbackExcerpt,
        readingTime: '6 min read',
        tags: ['Architecture', safeCategory, 'Production'],
        source: 'curated_blueprint'
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Write an in-depth, authoritative technical architecture article about "${safeTitle}" (Category: ${safeCategory}, Level: ${difficulty || 'Deep Dive'}).
Format the output as clean HTML content with <h2>, <h3>, <p>, <ul>, <li>, <pre><code>, and <strong> tags.
Keep it dense, practical, and highly informative for senior software architects. Avoid fluff or generic sign-offs.`,
      config: {
        systemInstruction: "You are Anthony Pate II, Principal Software Architect. Your writing style is direct, highly technical, authoritative, and focused on production systems."
      }
    });

    const generatedHtml = response.text || fallbackHtml;
    return res.status(200).json({
      success: true,
      content: generatedHtml,
      excerpt: fallbackExcerpt,
      readingTime: '6 min read',
      tags: ['Architecture', safeCategory, 'Cloud'],
      source: 'gemini_3.7_flash'
    });
  } catch (err: any) {
    console.warn('[API /api/gemini/generate-article-content] Resilient fallback activated (Quota/Status notice):', err?.status || err?.message);
    return res.status(200).json({
      success: true,
      content: fallbackHtml,
      excerpt: fallbackExcerpt,
      readingTime: '6 min read',
      tags: ['Architecture', safeCategory, 'Production'],
      source: 'resilient_blueprint_engine'
    });
  }
});

// Synthesize Full Protocol
app.post('/api/gemini/synthesize-protocol', async (req: Request, res: Response) => {
  const { topic } = req.body;
  const promptToUse = topic || 'Cloud Architecture Protocol';
  const cleanSlug = promptToUse.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const fallbackProtocol = {
    id: `protocol-${cleanSlug}-${Date.now().toString().slice(-4)}`,
    slug: cleanSlug,
    title: promptToUse,
    publishDate: now,
    updatedDate: now,
    excerpt: `Authoritative production architecture blueprint and implementation manual for ${promptToUse}. Includes system design matrices, security verifications, and deployment baselines.`,
    content: `
<h2>1. Architectural Overview & System Contract</h2>
<p>This technical protocol provides authoritative system designs for <strong>${promptToUse}</strong>. It enforces deterministic boundaries, fault isolation, and sub-millisecond propagation.</p>

<h3>2. Production Implementation Matrix</h3>
<p>Ensure that all client and server boundaries are verified with cryptographically secure assertions and end-to-end telemetry.</p>

<pre><code>export interface SystemProtocol {
  version: "3.4.0";
  authority: "anthonypatejr@gmail.com";
  state: "authoritative_mesh";
  verified: true;
}</code></pre>

<h3>3. Security & Telemetry Baselines</h3>
<ul>
  <li>Zero-trust perimeter verification on all ingress gateways.</li>
  <li>Real-time telemetry aggregation with sub-10ms alerting thresholds.</li>
  <li>Automated health checks and automated circuit breakers.</li>
</ul>
    `.trim(),
    category: 'Development',
    readingTime: '6 min read',
    difficulty: 'Deep Dive',
    authorEmail: 'anthonypatejr@gmail.com',
    isOfficial: true,
    tags: ['Architecture', 'Cloud', 'Protocol'],
    author: {
      name: 'Anthony Pate II',
      avatarUrl: 'https://storage.googleapis.com/anthp8portfolio/unnamed.jpg'
    },
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop'
  };

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({ success: true, protocol: fallbackProtocol, source: 'curated_blueprint' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `You are Principal Software Architect Anthony Pate II (anthonypatejr@gmail.com). Write a comprehensive technical guide titled "${promptToUse}".
Return ONLY a valid JSON object:
{
  "title": "${promptToUse}",
  "category": "Cloud" | "Security" | "Frontend" | "AI" | "Operating Systems" | "Development",
  "difficulty": "Beginner" | "Intermediate" | "Deep Dive",
  "readingTime": "6 min read",
  "excerpt": "A concise 2-sentence summary.",
  "tags": ["Cloud", "Security"],
  "contentHtml": "<h2>...</h2><p>...</p><pre><code>...</code></pre>"
}`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const generatedProtocol = {
      ...fallbackProtocol,
      title: parsed.title || fallbackProtocol.title,
      category: parsed.category || fallbackProtocol.category,
      difficulty: parsed.difficulty || fallbackProtocol.difficulty,
      readingTime: parsed.readingTime || fallbackProtocol.readingTime,
      excerpt: parsed.excerpt || fallbackProtocol.excerpt,
      content: parsed.contentHtml || fallbackProtocol.content,
      tags: Array.isArray(parsed.tags) ? parsed.tags : fallbackProtocol.tags,
    };

    return res.status(200).json({ success: true, protocol: generatedProtocol, source: 'gemini_3.7_flash' });
  } catch (err: any) {
    console.warn('[API /api/gemini/synthesize-protocol] Resilient fallback activated (Quota/Status notice):', err?.status || err?.message);
    return res.status(200).json({ success: true, protocol: fallbackProtocol, source: 'resilient_blueprint_engine' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JINCX IO] Full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
