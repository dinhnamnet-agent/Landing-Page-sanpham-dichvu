'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { normalizePhoneVN, stripControlChars } = require('./security');

const DEFAULT_SETTINGS = {
  bank_code: 'ACB',
  bank_name: 'Ngân hàng ACB - Chi nhánh Bến Thành',
  bank_stk: '51982139',
  account_name: 'NGUYEN DINH NAM',
  transfer_prefix: 'KDAI',
  min_amount: '0',
  course_name: 'Phát Triển Kinh Doanh Bằng A.I'
};

function initDatabase(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id TEXT UNIQUE NOT NULL,
      access_code TEXT NOT NULL,
      course TEXT NOT NULL DEFAULT 'Phát Triển Kinh Doanh Bằng A.I',
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      phone_e164 TEXT DEFAULT '',
      email TEXT DEFAULT '',
      company TEXT DEFAULT '',
      training_mode TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      crm_notes TEXT DEFAULT '',
      transfer_content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      paid_amount INTEGER NOT NULL DEFAULT 0,
      paid_at TEXT,
      sepay_tx_id INTEGER,
      source_url TEXT DEFAULT '',
      utm_source TEXT DEFAULT '',
      utm_medium TEXT DEFAULT '',
      utm_campaign TEXT DEFAULT '',
      fbp TEXT DEFAULT '',
      fbc TEXT DEFAULT '',
      client_ip TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);

    CREATE TABLE IF NOT EXISTS sepay_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sepay_id TEXT UNIQUE NOT NULL,
      gateway TEXT DEFAULT 'ACB',
      transaction_date TEXT DEFAULT '',
      account_number TEXT DEFAULT '',
      sub_account TEXT DEFAULT '',
      code TEXT DEFAULT '',
      content TEXT DEFAULT '',
      transfer_type TEXT DEFAULT 'in',
      transfer_amount INTEGER NOT NULL DEFAULT 0,
      accumulated INTEGER DEFAULT 0,
      reference_code TEXT DEFAULT '',
      description TEXT DEFAULT '',
      matched_lead_id INTEGER,
      match_status TEXT NOT NULL DEFAULT 'unmatched',
      raw_json TEXT DEFAULT '',
      received_at TEXT NOT NULL,
      FOREIGN KEY (matched_lead_id) REFERENCES leads(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tx_received ON sepay_transactions(received_at DESC);
    CREATE INDEX IF NOT EXISTS idx_tx_status ON sepay_transactions(match_status);
  `);

  const now = new Date().toISOString();
  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(k, v, now);
  }

  function getSettings() {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const out = { ...DEFAULT_SETTINGS };
    for (const r of rows) out[r.key] = r.value;
    return out;
  }

  function updateSettings(patch) {
    const nowIso = new Date().toISOString();
    const stmt = db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at');
    const allowed = Object.keys(DEFAULT_SETTINGS);
    for (const key of allowed) {
      if (patch[key] !== undefined) {
        let val = stripControlChars(String(patch[key]));
        if (key === 'min_amount') {
          const num = Math.max(0, parseInt(val.replace(/[^\d]/g, ''), 10) || 0);
          val = String(num);
        }
        if (key === 'transfer_prefix') {
          val = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) || 'KDAI';
        }
        stmt.run(key, val, nowIso);
      }
    }
    return getSettings();
  }

  function createOrDedupLead(leadData) {
    const existing = db.prepare('SELECT id, event_id, access_code, transfer_content, status, paid_amount FROM leads WHERE event_id = ?').get(leadData.event_id);
    if (existing) {
      return { dedup: true, lead: { ...existing } };
    }

    const settings = getSettings();
    const prefix = settings.transfer_prefix || 'KDAI';
    const transferContent = leadData.transfer_content || `${prefix}${leadData.phone}`;
    const nowIso = new Date().toISOString();

    const result = db.prepare(`
      INSERT INTO leads (
        event_id, access_code, course, full_name, phone, phone_e164, email,
        company, training_mode, notes, transfer_content, status,
        source_url, utm_source, utm_medium, utm_campaign, fbp, fbc, client_ip,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      leadData.event_id,
      leadData.access_code,
      leadData.course || settings.course_name,
      leadData.full_name,
      leadData.phone,
      leadData.phone_e164,
      leadData.email,
      leadData.company,
      leadData.training_mode,
      leadData.notes,
      transferContent,
      leadData.source_url,
      leadData.utm_source,
      leadData.utm_medium,
      leadData.utm_campaign,
      leadData.fbp,
      leadData.fbc,
      leadData.client_ip,
      nowIso,
      nowIso
    );

    const created = db.prepare('SELECT * FROM leads WHERE id = ?').get(Number(result.lastInsertRowid));
    return { dedup: false, lead: { ...created } };
  }

  function checkLeadPayment({ phone, code, transfer_content }) {
    const phoneObj = normalizePhoneVN(phone || '');
    if (!phoneObj.valid) return { found: false, paid: false };

    let row = null;
    if (code) {
      row = db.prepare('SELECT id, status, paid_amount, paid_at, transfer_content FROM leads WHERE phone = ? AND access_code = ? ORDER BY id DESC LIMIT 1').get(phoneObj.local, String(code));
    }
    if (!row && transfer_content) {
      row = db.prepare('SELECT id, status, paid_amount, paid_at, transfer_content FROM leads WHERE phone = ? AND UPPER(transfer_content) = UPPER(?) ORDER BY id DESC LIMIT 1').get(phoneObj.local, stripControlChars(transfer_content));
    }
    if (!row) {
      // Fallback: latest lead for this phone only returns status without leaking PII
      row = db.prepare('SELECT id, status, paid_amount, paid_at, transfer_content FROM leads WHERE phone = ? ORDER BY id DESC LIMIT 1').get(phoneObj.local);
    }

    if (!row) return { found: false, paid: false };
    const isPaid = row.status === 'paid';
    return {
      found: true,
      paid: isPaid,
      status: isPaid ? 'success' : 'pending',
      paid_amount: row.paid_amount || 0,
      paid_at: row.paid_at || null
    };
  }

  function extractCandidatePhones(text) {
    const raw = String(text || '');
    const set = new Set();
    // Match 9-11 digit phone numbers (with optional +84 / 84 / 0 prefix)
    const matches = raw.match(/(?:\+?84|0)[0-9]{8,10}/g) || [];
    for (const m of matches) {
      const p = normalizePhoneVN(m);
      if (p.valid) set.add(p.local);
    }
    // Also handle stripped leading 0 after prefix (e.g. KDAI 913898286)
    const afterPrefix = raw.match(/[A-Z]{2,8}[\s\-_.:]*([0-9]{9,10})/gi) || [];
    for (const token of afterPrefix) {
      const digits = token.replace(/[^\d]/g, '');
      if (digits.length === 9 && !digits.startsWith('0')) {
        const p = normalizePhoneVN('0' + digits);
        if (p.valid) set.add(p.local);
      } else {
        const p = normalizePhoneVN(digits);
        if (p.valid) set.add(p.local);
      }
    }
    return Array.from(set);
  }

  function processSePayWebhook(payload) {
    const sepayId = String(payload.id != null ? payload.id : ('tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)));
    const existing = db.prepare('SELECT * FROM sepay_transactions WHERE sepay_id = ?').get(sepayId);
    if (existing) {
      return { dedup: true, transaction: { ...existing }, matched_lead_id: existing.matched_lead_id };
    }

    const settings = getSettings();
    const prefix = (settings.transfer_prefix || 'KDAI').toUpperCase();
    const minAmount = parseInt(settings.min_amount, 10) || 0;
    const configuredStk = String(settings.bank_stk || '').replace(/[^\d]/g, '');

    const gateway = stripControlChars(String(payload.gateway || settings.bank_code || 'ACB'));
    const transactionDate = stripControlChars(String(payload.transactionDate || new Date().toISOString()));
    const accountNumber = stripControlChars(String(payload.accountNumber || ''));
    const subAccount = stripControlChars(String(payload.subAccount || ''));
    const code = stripControlChars(String(payload.code || ''));
    const content = stripControlChars(String(payload.content || payload.description || ''));
    const description = stripControlChars(String(payload.description || ''));
    const transferType = stripControlChars(String(payload.transferType || 'in')).toLowerCase();
    const transferAmount = Math.max(0, Math.round(Number(payload.transferAmount) || 0));
    const accumulated = Math.round(Number(payload.accumulated) || 0);
    const referenceCode = stripControlChars(String(payload.referenceCode || ''));
    const nowIso = new Date().toISOString();

    let matchStatus = 'unmatched';
    let matchedLeadId = null;

    const accountDigits = accountNumber.replace(/[^\d]/g, '');
    const accountMatches = !configuredStk || !accountDigits || accountDigits.includes(configuredStk);

    if (transferType !== 'in') {
      matchStatus = 'ignored';
    } else if (!accountMatches) {
      matchStatus = 'ignored';
    } else {
      const combinedText = `${code} ${content} ${description}`.toUpperCase();
      const hasPrefix = combinedText.includes(prefix);
      const phones = extractCandidatePhones(combinedText);

      let candidateLead = null;
      // Priority 1: Pending lead matching phone + prefix (or exact transfer_content)
      for (const ph of phones) {
        const row = db.prepare(`
          SELECT * FROM leads
          WHERE phone = ? AND status IN ('pending', 'contacted')
          ORDER BY id DESC LIMIT 1
        `).get(ph);
        if (row && (hasPrefix || combinedText.includes(String(row.transfer_content || '').toUpperCase()))) {
          candidateLead = row;
          break;
        }
      }

      // Priority 2: Even if customer forgot prefix KDAI, match unique pending lead by exact phone in content
      if (!candidateLead) {
        for (const ph of phones) {
          const row = db.prepare(`
            SELECT * FROM leads
            WHERE phone = ? AND status IN ('pending', 'contacted')
            ORDER BY id DESC LIMIT 1
          `).get(ph);
          if (row) {
            candidateLead = row;
            break;
          }
        }
      }

      // Priority 3: Top-up/second installment on already-paid lead with prefix + phone
      if (!candidateLead && hasPrefix) {
        for (const ph of phones) {
          const row = db.prepare(`SELECT * FROM leads WHERE phone = ? ORDER BY id DESC LIMIT 1`).get(ph);
          if (row) {
            candidateLead = row;
            break;
          }
        }
      }

      if (candidateLead && transferAmount >= minAmount) {
        matchedLeadId = candidateLead.id;
        matchStatus = 'matched';
      }
    }

    const txResult = db.prepare(`
      INSERT INTO sepay_transactions (
        sepay_id, gateway, transaction_date, account_number, sub_account, code,
        content, transfer_type, transfer_amount, accumulated, reference_code,
        description, matched_lead_id, match_status, raw_json, received_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sepayId,
      gateway,
      transactionDate,
      accountNumber,
      subAccount,
      code,
      content,
      transferType,
      transferAmount,
      accumulated,
      referenceCode,
      description,
      matchedLeadId,
      matchStatus,
      JSON.stringify(payload).slice(0, 4000),
      nowIso
    );

    const txId = Number(txResult.lastInsertRowid);
    if (matchedLeadId) {
      db.prepare(`
        UPDATE leads
        SET status = 'paid',
            paid_amount = paid_amount + ?,
            paid_at = COALESCE(paid_at, ?),
            sepay_tx_id = ?,
            updated_at = ?
        WHERE id = ?
      `).run(transferAmount, nowIso, txId, nowIso, matchedLeadId);
    }

    const savedTx = db.prepare('SELECT * FROM sepay_transactions WHERE id = ?').get(txId);
    return { dedup: false, transaction: { ...savedTx }, matched_lead_id: matchedLeadId };
  }

  function manualMatchTransaction(txId, leadId) {
    const tx = db.prepare('SELECT * FROM sepay_transactions WHERE id = ?').get(Number(txId));
    const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(Number(leadId));
    if (!tx) return { ok: false, error: 'Không tìm thấy giao dịch.' };
    if (!lead) return { ok: false, error: 'Không tìm thấy khách hàng Lead.' };
    if (tx.matched_lead_id && tx.matched_lead_id === lead.id) {
      return { ok: true, already: true };
    }

    const nowIso = new Date().toISOString();
    db.prepare(`
      UPDATE sepay_transactions
      SET matched_lead_id = ?, match_status = 'manual'
      WHERE id = ?
    `).run(lead.id, tx.id);

    db.prepare(`
      UPDATE leads
      SET status = 'paid',
          paid_amount = paid_amount + ?,
          paid_at = COALESCE(paid_at, ?),
          sepay_tx_id = ?,
          updated_at = ?
      WHERE id = ?
    `).run(tx.transfer_amount || 0, nowIso, tx.id, nowIso, lead.id);

    return { ok: true };
  }

  function getStats() {
    const leadCounts = db.prepare(`
      SELECT
        COUNT(*) AS total_leads,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_leads,
        SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contacted_leads,
        SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_leads,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_leads,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN paid_amount ELSE 0 END), 0) AS total_revenue
      FROM leads
    `).get();

    const txCounts = db.prepare(`
      SELECT
        COUNT(*) AS total_tx,
        SUM(CASE WHEN match_status = 'unmatched' AND transfer_type = 'in' THEN 1 ELSE 0 END) AS unmatched_tx,
        COALESCE(SUM(CASE WHEN transfer_type = 'in' THEN transfer_amount ELSE 0 END), 0) AS total_bank_in
      FROM sepay_transactions
    `).get();

    const totalLeads = Number(leadCounts.total_leads || 0);
    const paidLeads = Number(leadCounts.paid_leads || 0);
    const conversionRate = totalLeads > 0 ? Math.round((paidLeads / totalLeads) * 1000) / 10 : 0;

    return {
      total_leads: totalLeads,
      pending_leads: Number(leadCounts.pending_leads || 0),
      contacted_leads: Number(leadCounts.contacted_leads || 0),
      paid_leads: paidLeads,
      cancelled_leads: Number(leadCounts.cancelled_leads || 0),
      total_revenue: Number(leadCounts.total_revenue || 0),
      conversion_rate: conversionRate,
      total_tx: Number(txCounts.total_tx || 0),
      unmatched_tx: Number(txCounts.unmatched_tx || 0),
      total_bank_in: Number(txCounts.total_bank_in || 0)
    };
  }

  function listLeads({ search = '', status = 'all', limit = 100, offset = 0 } = {}) {
    const where = [];
    const params = [];

    if (status && status !== 'all') {
      where.push('status = ?');
      params.push(status);
    }
    if (search && search.trim()) {
      const like = '%' + search.trim() + '%';
      where.push('(full_name LIKE ? OR phone LIKE ? OR email LIKE ? OR company LIKE ? OR transfer_content LIKE ?)');
      params.push(like, like, like, like, like);
    }

    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const rows = db.prepare(`
      SELECT * FROM leads
      ${whereSql}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `).all(...params, Math.min(500, Math.max(1, Number(limit) || 100)), Math.max(0, Number(offset) || 0));

    return rows.map((r) => ({ ...r }));
  }

  function updateLead(id, patch) {
    const existing = db.prepare('SELECT * FROM leads WHERE id = ?').get(Number(id));
    if (!existing) return null;

    const validStatuses = ['pending', 'contacted', 'paid', 'cancelled'];
    const status = validStatuses.includes(patch.status) ? patch.status : existing.status;
    const crmNotes = patch.crm_notes !== undefined
      ? String(patch.crm_notes).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').slice(0, 2000)
      : existing.crm_notes;
    const paidAmount = patch.paid_amount !== undefined
      ? Math.max(0, Math.round(Number(patch.paid_amount) || 0))
      : existing.paid_amount;
    const nowIso = new Date().toISOString();
    const paidAt = status === 'paid' ? (existing.paid_at || nowIso) : existing.paid_at;

    db.prepare(`
      UPDATE leads
      SET status = ?, crm_notes = ?, paid_amount = ?, paid_at = ?, updated_at = ?
      WHERE id = ?
    `).run(status, crmNotes, paidAmount, paidAt, nowIso, Number(id));

    return { ...db.prepare('SELECT * FROM leads WHERE id = ?').get(Number(id)) };
  }

  function deleteLead(id) {
    const res = db.prepare('DELETE FROM leads WHERE id = ?').run(Number(id));
    return res.changes > 0;
  }

  function listTransactions({ status = 'all', limit = 100 } = {}) {
    const where = status && status !== 'all' ? 'WHERE t.match_status = ?' : '';
    const params = status && status !== 'all' ? [status] : [];
    const rows = db.prepare(`
      SELECT t.*, l.full_name AS lead_name, l.phone AS lead_phone, l.company AS lead_company
      FROM sepay_transactions t
      LEFT JOIN leads l ON l.id = t.matched_lead_id
      ${where}
      ORDER BY t.id DESC
      LIMIT ?
    `).all(...params, Math.min(300, Math.max(1, Number(limit) || 100)));

    return rows.map((r) => ({ ...r }));
  }

  return {
    db,
    getSettings,
    updateSettings,
    createOrDedupLead,
    checkLeadPayment,
    processSePayWebhook,
    manualMatchTransaction,
    getStats,
    listLeads,
    updateLead,
    deleteLead,
    listTransactions
  };
}

module.exports = { initDatabase, DEFAULT_SETTINGS };
