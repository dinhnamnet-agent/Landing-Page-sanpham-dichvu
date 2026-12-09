'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const { initDatabase } = require('./db');
const {
  validateLeadPayload,
  verifySePayAuth,
  timingSafeEqualStr,
  signSession,
  verifySession,
  parseCookies,
  createRateLimiter,
  csvCell,
  maskSecret,
  stripLogInjection
} = require('./security');

const ROOT_DIR = __dirname;
const ENV_PATH = path.join(ROOT_DIR, '.env');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function loadOrCreateEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    const generatedSePayKey = 'SP_' + crypto.randomBytes(18).toString('hex');
    const generatedSessionSecret = crypto.randomBytes(32).toString('hex');
    const defaultEnv = [
      '# Cấu hình Mini CRM New Plus Media (KHÔNG chia sẻ file này ra công khai)',
      'PORT=3838',
      'HOST=127.0.0.1',
      'ADMIN_USER=admin',
      'ADMIN_PASSWORD=CHANGE_ME_STRONG_PASSWORD',
      `SEPAY_API_KEY=${generatedSePayKey}`,
      `SESSION_SECRET=${generatedSessionSecret}`,
      'LANDING_DIR=../website-phat-trien-kinh-doanh-ai-pro-max',
      'DB_PATH=./data/crm.sqlite',
      ''
    ].join('\n');
    fs.writeFileSync(ENV_PATH, defaultEnv, { encoding: 'utf8', mode: 0o600 });
  }

  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadOrCreateEnv();

const PORT = Number(process.env.PORT || 3838);
const HOST = process.env.HOST || '127.0.0.1';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'CHANGE_ME_STRONG_PASSWORD';
const SEPAY_API_KEY = process.env.SEPAY_API_KEY || '';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const LANDING_DIR = path.resolve(ROOT_DIR, process.env.LANDING_DIR || '../website-phat-trien-kinh-doanh-ai-pro-max');
const DB_PATH = path.resolve(ROOT_DIR, process.env.DB_PATH || './data/crm.sqlite');

const store = initDatabase(DB_PATH);

// 10-layer rate limiters
const ipLeadLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 30 });
const phoneLeadLimiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 15 });
const checkPayLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 40 });
const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 12 });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return String(req.socket.remoteAddress || '127.0.0.1').slice(0, 64);
}

function setSecurityHeaders(res, isAdmin = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  if (isAdmin) {
    res.setHeader('Cache-Control', 'no-store');
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  setSecurityHeaders(res, true);
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, baseDir, relPath) {
  const safeRel = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(baseDir, safeRel);
  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  setSecurityHeaders(res, false);
  res.writeHead(200, { 'Content-Type': mime });
  fs.createReadStream(fullPath).pipe(res);
}

function requireAdmin(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySession(cookies.npm_crm_session, SESSION_SECRET);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Chưa đăng nhập phiên quản trị.' });
    return null;
  }
  return session;
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();
    const ip = getClientIp(req);

    // CORS preflight for local/same-host landing testing
    if (method === 'OPTIONS' && pathname.startsWith('/api/webhook')) {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': req.headers.origin || '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      });
      res.end();
      return;
    }

    // 1. Health check
    if (method === 'GET' && pathname === '/api/health') {
      const stats = store.getStats();
      return sendJson(res, 200, {
        ok: true,
        service: 'New Plus Media Mini CRM',
        db: 'connected',
        leads: stats.total_leads,
        transactions: stats.total_tx
      });
    }

    // 2. Landing Page unified webhook: handles event='lead' AND event='check_pay'
    if (method === 'POST' && pathname === '/api/webhook-landing') {
      const corsHeaders = req.headers.origin ? { 'Access-Control-Allow-Origin': req.headers.origin } : {};
      let body;
      try {
        body = await readJsonBody(req);
      } catch (e) {
        return sendJson(res, 400, { ok: false, status: 'error', error: 'Dữ liệu JSON không hợp lệ.' }, corsHeaders);
      }

      const eventType = String(body.event || 'lead').trim().toLowerCase();

      if (eventType === 'check_pay') {
        const limitRes = checkPayLimiter(`${ip}:${body.phone || ''}`);
        if (!limitRes.allowed) {
          return sendJson(res, 429, { ok: false, status: 'pending', paid: false, error: 'Vui lòng chờ vài giây rồi kiểm tra lại.' }, corsHeaders);
        }
        const check = store.checkLeadPayment({
          phone: body.phone,
          code: body.code,
          transfer_content: body.transfer_content
        });
        return sendJson(res, 200, {
          ok: true,
          status: check.paid ? 'success' : 'pending',
          paid: check.paid,
          paid_amount: check.paid_amount || 0,
          paid_at: check.paid_at || null
        }, corsHeaders);
      }

      if (eventType === 'lead') {
        const ipLimit = ipLeadLimiter(ip);
        if (!ipLimit.allowed) {
          return sendJson(res, 429, { ok: false, status: 'error', error: 'Gửi quá nhiều yêu cầu, vui lòng thử lại sau 1 phút.' }, corsHeaders);
        }

        const validated = validateLeadPayload(body);
        if (validated.honeypot) {
          // Silently accept bot submission without writing DB
          return sendJson(res, 200, { ok: true, status: 'success' }, corsHeaders);
        }
        if (!validated.ok) {
          return sendJson(res, 400, { ok: false, status: 'error', error: validated.error }, corsHeaders);
        }

        const phoneLimit = phoneLeadLimiter(validated.data.phone);
        if (!phoneLimit.allowed) {
          return sendJson(res, 429, { ok: false, status: 'error', error: 'Số điện thoại này đã đăng ký nhiều lần trong giờ qua.' }, corsHeaders);
        }

        validated.data.client_ip = validated.data.client_ip || ip;
        const created = store.createOrDedupLead(validated.data);
        return sendJson(res, 200, {
          ok: true,
          status: 'success',
          dedup: created.dedup,
          lead_id: created.lead.id,
          code: created.lead.access_code,
          transfer_content: created.lead.transfer_content
        }, corsHeaders);
      }

      return sendJson(res, 400, { ok: false, status: 'error', error: 'Loại sự kiện không được hỗ trợ.' }, corsHeaders);
    }

    // 3. Official SePay Webhook Receiver (POST /api/webhook/sepay)
    if (method === 'POST' && pathname === '/api/webhook/sepay') {
      if (!verifySePayAuth(req.headers.authorization, SEPAY_API_KEY)) {
        return sendJson(res, 401, { success: false, error: 'Unauthorized SePay Apikey' });
      }
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { success: false, error: 'Invalid JSON payload' });
      }
      const result = store.processSePayWebhook(payload);
      console.log(`[SePay] tx=${stripLogInjection(result.transaction.sepay_id)} amount=${result.transaction.transfer_amount} status=${result.transaction.match_status} lead=${result.matched_lead_id || '-'}`);
      return sendJson(res, 200, {
        success: true,
        dedup: result.dedup,
        match_status: result.transaction.match_status,
        matched_lead_id: result.matched_lead_id
      });
    }

    // 4. Admin Auth endpoints
    if (method === 'POST' && pathname === '/api/admin/login') {
      const lim = loginLimiter(ip);
      if (!lim.allowed) {
        return sendJson(res, 429, { ok: false, error: 'Thử đăng nhập quá nhiều lần, vui lòng đợi vài phút.' });
      }
      const body = await readJsonBody(req).catch(() => ({}));
      const userOk = timingSafeEqualStr(String(body.username || '').trim(), ADMIN_USER);
      const passOk = timingSafeEqualStr(String(body.password || ''), ADMIN_PASSWORD);
      if (!userOk || !passOk) {
        return sendJson(res, 401, { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' });
      }
      const token = signSession(ADMIN_USER, SESSION_SECRET);
      const isHttps = req.headers['x-forwarded-proto'] === 'https';
      const cookie = `npm_crm_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${isHttps ? '; Secure' : ''}`;
      return sendJson(res, 200, { ok: true, user: ADMIN_USER }, { 'Set-Cookie': cookie });
    }

    if (method === 'POST' && pathname === '/api/admin/logout') {
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': 'npm_crm_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' });
    }

    if (method === 'GET' && pathname === '/api/admin/me') {
      const session = requireAdmin(req, res);
      if (!session) return;
      return sendJson(res, 200, { ok: true, user: session.u });
    }

    // 5. Admin Protected CRM APIs
    if (pathname.startsWith('/api/admin/')) {
      const session = requireAdmin(req, res);
      if (!session) return;

      if (method === 'GET' && pathname === '/api/admin/stats') {
        return sendJson(res, 200, { ok: true, stats: store.getStats() });
      }

      if (method === 'GET' && pathname === '/api/admin/leads') {
        const leads = store.listLeads({
          search: parsedUrl.searchParams.get('search') || '',
          status: parsedUrl.searchParams.get('status') || 'all',
          limit: parsedUrl.searchParams.get('limit') || 200
        });
        return sendJson(res, 200, { ok: true, leads });
      }

      if (method === 'GET' && pathname === '/api/admin/leads/export.csv') {
        const leads = store.listLeads({ status: parsedUrl.searchParams.get('status') || 'all', limit: 500 });
        const headers = ['ID', 'Thời gian đăng ký', 'Họ và tên', 'Số điện thoại', 'Email', 'Doanh nghiệp', 'Hình thức', 'Nội dung CK', 'Trạng thái', 'Số tiền đã thu (VND)', 'Thời gian thanh toán', 'Ghi chú khách', 'Ghi chú CSKH', 'UTM Source', 'UTM Campaign'];
        const lines = [headers.map(csvCell).join(',')];
        for (const l of leads) {
          lines.push([
            l.id, l.created_at, l.full_name, l.phone, l.email, l.company, l.training_mode,
            l.transfer_content, l.status, l.paid_amount, l.paid_at || '', l.notes, l.crm_notes,
            l.utm_source, l.utm_campaign
          ].map(csvCell).join(','));
        }
        const csvBuf = Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
        setSecurityHeaders(res, true);
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="danh-sach-lead-new-plus-media.csv"',
          'Content-Length': csvBuf.length
        });
        res.end(csvBuf);
        return;
      }

      const leadIdMatch = pathname.match(/^\/api\/admin\/leads\/(\d+)$/);
      if (leadIdMatch) {
        const leadId = Number(leadIdMatch[1]);
        if (method === 'PATCH') {
          const body = await readJsonBody(req).catch(() => ({}));
          const updated = store.updateLead(leadId, body);
          if (!updated) return sendJson(res, 404, { ok: false, error: 'Không tìm thấy khách hàng.' });
          return sendJson(res, 200, { ok: true, lead: updated });
        }
        if (method === 'DELETE') {
          const deleted = store.deleteLead(leadId);
          return sendJson(res, deleted ? 200 : 404, { ok: deleted });
        }
      }

      if (method === 'GET' && pathname === '/api/admin/transactions') {
        const transactions = store.listTransactions({
          status: parsedUrl.searchParams.get('status') || 'all',
          limit: parsedUrl.searchParams.get('limit') || 200
        });
        return sendJson(res, 200, { ok: true, transactions });
      }

      const txMatchRoute = pathname.match(/^\/api\/admin\/transactions\/(\d+)\/match$/);
      if (txMatchRoute && method === 'POST') {
        const body = await readJsonBody(req).catch(() => ({}));
        const resMatch = store.manualMatchTransaction(Number(txMatchRoute[1]), Number(body.lead_id));
        if (!resMatch.ok) return sendJson(res, 400, resMatch);
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'GET' && pathname === '/api/admin/settings') {
        const hostHeader = req.headers.host || `localhost:${PORT}`;
        const proto = req.headers['x-forwarded-proto'] || 'http';
        return sendJson(res, 200, {
          ok: true,
          settings: store.getSettings(),
          endpoints: {
            landing_url: `${proto}://${hostHeader}/`,
            landing_webhook: `${proto}://${hostHeader}/api/webhook-landing`,
            sepay_webhook: `${proto}://${hostHeader}/api/webhook/sepay`,
            sepay_key_masked: maskSecret(SEPAY_API_KEY)
          }
        });
      }

      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await readJsonBody(req).catch(() => ({}));
        const settings = store.updateSettings(body);
        return sendJson(res, 200, { ok: true, settings });
      }

      // Admin-only 1-click SePay simulator for safe local testing
      if (method === 'POST' && pathname === '/api/admin/simulate-sepay') {
        const body = await readJsonBody(req).catch(() => ({}));
        const settings = store.getSettings();
        const amount = Math.max(1000, Math.round(Number(body.amount) || 5000000));
        const content = stripLogInjection(body.content || `${settings.transfer_prefix} 0913898286`);
        const simPayload = {
          id: 'SIM_' + Date.now(),
          gateway: settings.bank_code || 'ACB',
          transactionDate: new Date().toISOString().replace('T', ' ').slice(0, 19),
          accountNumber: settings.bank_stk || '51982139',
          subAccount: null,
          code: null,
          content,
          transferType: 'in',
          transferAmount: amount,
          accumulated: amount,
          referenceCode: 'FT' + String(Date.now()).slice(-8),
          description: 'Giao dịch mô phỏng kiểm thử SePay nội bộ'
        };
        const result = store.processSePayWebhook(simPayload);
        return sendJson(res, 200, { ok: true, ...result });
      }

      return sendJson(res, 404, { ok: false, error: 'Không tìm thấy API.' });
    }

    // 6. Admin UI
    if (method === 'GET' && (pathname === '/admin' || pathname === '/admin/')) {
      return serveStaticFile(res, PUBLIC_DIR, 'admin.html');
    }

    // 7. Static Landing Page files (serves website-phat-trien-kinh-doanh-ai-pro-max directly!)
    if (method === 'GET') {
      const target = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      return serveStaticFile(res, LANDING_DIR, target);
    }

    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
  } catch (err) {
    console.error('[Server Error]', err && err.message ? err.message : err);
    sendJson(res, 500, { ok: false, error: 'Lỗi máy chủ nội bộ.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`New Plus Media Mini CRM running at http://${HOST}:${PORT}`);
  console.log(` - Landing Page : http://localhost:${PORT}/`);
  console.log(` - Admin CRM    : http://localhost:${PORT}/admin`);
  console.log(` - SePay Webhook: POST http://localhost:${PORT}/api/webhook/sepay`);
});
