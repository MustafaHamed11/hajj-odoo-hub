import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import net from 'net';
import dns from 'dns';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { INITIAL_CUSTOMERS } from './src/data/sampleCustomers';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ==========================================
// CENTRALIZED REAL-TIME SHARED STORAGE ENGINE (MULTI-USER 24/7)
// ==========================================
const DATA_DIR = path.join(process.cwd(), 'data');
const PILGRIMS_FILE = path.join(DATA_DIR, 'shared_pilgrims.json');
const USERS_FILE = path.join(DATA_DIR, 'shared_users.json');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (e) {
    console.error('Could not create data dir:', e);
  }
}

let sharedPilgrimsVersion = 1;
let sharedPilgrimsLastModified = new Date().toISOString();

function loadSharedPilgrims(): any[] {
  try {
    if (fs.existsSync(PILGRIMS_FILE)) {
      const raw = fs.readFileSync(PILGRIMS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        return data;
      }
    }
  } catch (err) {
    console.error('Failed to read pilgrims file:', err);
  }
  // Initialize with empty array on first run
  try {
    fs.writeFileSync(PILGRIMS_FILE, JSON.stringify([], null, 2), 'utf-8');
  } catch (e) {
    console.error('Could not write initial pilgrims file:', e);
  }
  return [];
}

function saveSharedPilgrims(pilgrims: any[]): void {
  try {
    fs.writeFileSync(PILGRIMS_FILE, JSON.stringify(pilgrims, null, 2), 'utf-8');
    sharedPilgrimsVersion++;
    sharedPilgrimsLastModified = new Date().toISOString();
  } catch (err) {
    console.error('Failed to save shared pilgrims to file:', err);
  }
}

let SHARED_PILGRIMS: any[] = loadSharedPilgrims();

// Lazy initialize Gemini AI client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. AI features will fallback to smart rule-based processing.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ==========================================
// 1. GEMINI AI: Parse Unstructured Text / Cards
// ==========================================
app.post('/api/gemini/parse-text', async (req: Request, res: Response): Promise<void> => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text input is required' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const name = lines[0] || 'New Customer';
      const email = lines.find(l => l.includes('@')) || '';
      const phone = lines.find(l => /[\d\+\(\)\-]{7,}/.test(l)) || '';
      const website = lines.find(l => /https?:\/\/|\.com|\.io|\.org|\.net/i.test(l)) || '';

      res.json({
        customers: [{
          name,
          is_company: !name.toLowerCase().includes('mr') && !name.toLowerCase().includes('ms'),
          email,
          phone,
          mobile: '',
          website,
          street: lines[1] && lines[1] !== email && lines[1] !== phone ? lines[1] : '',
          city: '',
          state_name: '',
          zip: '',
          country_name: '',
          vat: '',
          property_payment_term_id: '30 Days',
          credit_limit: 5000,
          tags: ['Extracted'],
          comment: text,
        }],
      });
      return;
    }

    const prompt = `You are an expert Odoo ERP and data integration specialist.
Analyze the following unstructured input (which may contain one or multiple customer records, email signatures, business card transcripts, invoice headers, or raw client lists) and extract them into clean, structured customer records for Odoo's 'res.partner' model.

Input Text:
${text}

Extract each detected customer or company accurately. If fields like city/state/country are part of an address line, split them cleanly. Standardize phone numbers, websites (ensure https:// if missing), and determine whether each is a Company (is_company: true) or Individual (is_company: false).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            customers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: 'Company name or Individual name' },
                  is_company: { type: Type.BOOLEAN, description: 'True for company, false for individual' },
                  parent_name: { type: Type.STRING, description: 'Parent company name if individual contact' },
                  email: { type: Type.STRING, description: 'Email address' },
                  phone: { type: Type.STRING, description: 'Landline or primary phone number' },
                  mobile: { type: Type.STRING, description: 'Mobile / cellphone number' },
                  website: { type: Type.STRING, description: 'Website URL' },
                  vat: { type: Type.STRING, description: 'Tax ID or VAT number' },
                  street: { type: Type.STRING, description: 'Street address' },
                  street2: { type: Type.STRING, description: 'Suite, Unit, Floor' },
                  city: { type: Type.STRING, description: 'City' },
                  state_name: { type: Type.STRING, description: 'State or Province' },
                  zip: { type: Type.STRING, description: 'ZIP or Postal code' },
                  country_name: { type: Type.STRING, description: 'Country Name' },
                  property_payment_term_id: { type: Type.STRING, description: 'e.g. 30 Days, Immediate Payment' },
                  credit_limit: { type: Type.NUMBER, description: 'Estimated credit limit' },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  user_id: { type: Type.STRING, description: 'Assigned salesperson if mentioned' },
                  comment: { type: Type.STRING, description: 'Extracted notes or summary' },
                },
                required: ['name', 'is_company'],
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{"customers": []}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/parse-text:', error);
    res.status(500).json({ error: error.message || 'Failed to extract customer records' });
  }
});

// ==========================================
// 2. GEMINI AI: Cleanse & Standardize Records
// ==========================================
app.post('/api/gemini/cleanse', async (req: Request, res: Response): Promise<void> => {
  try {
    const { customers } = req.body;
    if (!Array.isArray(customers) || customers.length === 0) {
      res.status(400).json({ error: 'Customers array is required' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      const cleaned = customers.map(c => ({
        ...c,
        name: c.name ? c.name.trim() : 'Unnamed Partner',
        email: c.email ? c.email.trim().toLowerCase() : '',
        phone: c.phone ? c.phone.trim() : '',
        country_name: c.country_name ? c.country_name.trim() : '',
      }));
      res.json({ customers: cleaned, changesCount: 0 });
      return;
    }

    const prompt = `You are a master data hygiene and Odoo CRM data engineer.
Clean, normalize, and standardize these customer records for an enterprise Odoo database:
- Normalize company names (proper capitalization, remove extraneous whitespace).
- Standardize emails (lowercase, trimmed).
- Standardize phone/mobile numbers into clean formatted numbers.
- Standardize Country Names (e.g. "USA" or "US" -> "United States", "UK" -> "United Kingdom", "DE" -> "Germany").
- Standardize State/Province names where known.
- Ensure website URLs have http/https prefixes.
- Suggest appropriate Odoo Tags (e.g., "B2B", "VIP Client", "Enterprise", "Retailer", "Tech") if none exist.
- Suggest Odoo payment terms (e.g., "30 Days", "Immediate Payment", "15 Days").

Input Customers JSON:
${JSON.stringify(customers.slice(0, 50), null, 2)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cleanedCustomers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  ref: { type: Type.STRING },
                  name: { type: Type.STRING },
                  is_company: { type: Type.BOOLEAN },
                  parent_name: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  mobile: { type: Type.STRING },
                  website: { type: Type.STRING },
                  vat: { type: Type.STRING },
                  street: { type: Type.STRING },
                  street2: { type: Type.STRING },
                  city: { type: Type.STRING },
                  state_name: { type: Type.STRING },
                  zip: { type: Type.STRING },
                  country_name: { type: Type.STRING },
                  property_payment_term_id: { type: Type.STRING },
                  credit_limit: { type: Type.NUMBER },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  user_id: { type: Type.STRING },
                  comment: { type: Type.STRING },
                },
                required: ['name'],
              },
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{"cleanedCustomers": []}');
    res.json({
      customers: parsed.cleanedCustomers || customers,
      improvements: parsed.improvements || [],
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/cleanse:', error);
    res.status(500).json({ error: error.message || 'Failed to cleanse customer records' });
  }
});

// ==========================================
// 3. GEMINI AI: Intelligent Excel Column Mapper
// ==========================================
app.post('/api/gemini/map-columns', async (req: Request, res: Response): Promise<void> => {
  try {
    const { headers, sampleRows } = req.body;
    if (!Array.isArray(headers) || headers.length === 0) {
      res.status(400).json({ error: 'Headers array is required' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ mappings: [] });
      return;
    }

    const prompt = `You are an Odoo res.partner data import specialist.
Match these custom spreadsheet column headers to standard Odoo fields:
Available Odoo res.partner fields:
- name (Contact / Company Name)
- is_company (True/False or 1/0)
- ref (Reference / Code)
- email (Email address)
- phone (Phone)
- mobile (Mobile phone)
- website (Website URL)
- vat (Tax ID / VAT / EIN)
- street (Street Address)
- street2 (Address Line 2)
- city (City)
- state_name (State / Province)
- zip (ZIP / Postal Code)
- country_name (Country)
- property_payment_term_id (Payment Terms)
- credit_limit (Credit Limit)
- tags (Category / Tags)
- user_id (Salesperson)
- comment (Internal Notes / Description)

Headers from user spreadsheet:
${JSON.stringify(headers)}

Sample row values from spreadsheet:
${JSON.stringify(sampleRows ? sampleRows.slice(0, 3) : [])}

Return the best matching Odoo field for each header and a confidence score between 0.0 and 1.0.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mappings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  excelColumn: { type: Type.STRING },
                  odooField: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                },
                required: ['excelColumn', 'odooField', 'confidence'],
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{"mappings": []}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/map-columns:', error);
    res.status(500).json({ error: error.message || 'Failed to suggest column mappings' });
  }
});

// Helper function to authenticate against Odoo via JSON-RPC /jsonrpc
async function odooAuthenticate(url: string, db: string, login: string, apiKeyOrPassword: string): Promise<{ uid: number | false; error?: string }> {
  const cleanUrl = url.replace(/\/+$/, '');

  // 1. Try standard Odoo JSON-RPC common service (Used for API Keys & Passwords)
  try {
    const payload = {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        service: 'common',
        method: 'authenticate',
        args: [db, login, apiKeyOrPassword, {}],
      },
      id: Math.floor(Math.random() * 1000000),
    };

    const res = await fetch(`${cleanUrl}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      if (typeof data.result === 'number' && data.result > 0) {
        return { uid: data.result };
      }
      if (data.result === false) {
        // Returned false -> invalid credentials
        return { uid: false, error: 'Odoo returned Access Denied. Please verify the Database Name, Email, and API Key.' };
      }
      if (data.error) {
        return { uid: false, error: data.error.data?.message || data.error.message || 'RPC Error' };
      }
    }
  } catch (err: any) {
    console.warn('/jsonrpc attempt failed:', err.message);
  }

  // 2. Fallback: Try web session authenticate (for password logins)
  try {
    const sessionRes = await fetch(`${cleanUrl}/web/session/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: { db, login, password: apiKeyOrPassword },
        id: Math.floor(Math.random() * 1000000),
      }),
    });

    if (sessionRes.ok) {
      const sessionData = await sessionRes.json();
      if (sessionData.result && sessionData.result.uid) {
        return { uid: sessionData.result.uid };
      }
      if (sessionData.error) {
        return { uid: false, error: sessionData.error.data?.message || sessionData.error.message || 'Session Auth Failed' };
      }
    }
  } catch (err: any) {
    console.warn('/web/session/authenticate attempt failed:', err.message);
  }

  return { uid: false, error: 'Could not connect to Odoo server. Verify the URL and check if the database name is exact.' };
}

// Helper function to introspect valid fields on res.partner model in Odoo
async function odooGetPartnerFields(
  url: string,
  db: string,
  uid: number,
  apiKeyOrPassword: string
): Promise<Set<string>> {
  try {
    const cleanUrl = url.replace(/\/+$/, '');
    const payload = {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        service: 'object',
        method: 'execute_kw',
        args: [db, uid, apiKeyOrPassword, 'res.partner', 'fields_get', []],
      },
      id: Math.floor(Math.random() * 1000000),
    };

    const res = await fetch(`${cleanUrl}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.result && typeof data.result === 'object' && !data.error) {
        return new Set(Object.keys(data.result));
      }
    }
  } catch (err: any) {
    console.warn('Could not fetch Odoo res.partner fields_get:', err.message);
  }
  // Safe minimal base fields present in all Odoo versions
  return new Set(['name', 'phone', 'email', 'comment', 'ref', 'street', 'street2', 'city', 'zip', 'is_company']);
}

// Helper function to create partners via Odoo JSON-RPC with chunked batching
async function odooCreatePartners(
  url: string,
  db: string,
  uid: number,
  apiKeyOrPassword: string,
  partners: Record<string, any>[]
): Promise<{ success: boolean; createdIds?: number[]; error?: string }> {
  const cleanUrl = url.replace(/\/+$/, '');
  const BATCH_SIZE = 80;
  const createdIds: number[] = [];

  for (let i = 0; i < partners.length; i += BATCH_SIZE) {
    const batch = partners.slice(i, i + BATCH_SIZE);
    const payload = {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        service: 'object',
        method: 'execute_kw',
        args: [db, uid, apiKeyOrPassword, 'res.partner', 'create', [batch]],
      },
      id: Math.floor(Math.random() * 1000000),
    };

    const res = await fetch(`${cleanUrl}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { success: false, error: `HTTP ${res.status}: ${res.statusText}` };
    }

    const data = await res.json();
    if (data.error) {
      const errMsg = data.error.data?.message || data.error.message || 'Failed to create partner in Odoo';
      return { success: false, error: errMsg };
    }

    const result = data.result;
    if (Array.isArray(result)) {
      createdIds.push(...result);
    } else if (typeof result === 'number') {
      createdIds.push(result);
    }
  }

  return { success: true, createdIds };
}

// ==========================================
// 4. ODOO DIRECT INTEGRATION: Test Connection
// ==========================================
app.post('/api/odoo/test-connection', async (req: Request, res: Response): Promise<void> => {
  try {
    const { url, db, username, apiKey } = req.body;

    if (!url || !db || !username || !apiKey) {
      res.status(400).json({
        success: false,
        error: 'Missing required credentials: URL, Database Name, Username, and API Key / Password are required.',
      });
      return;
    }

    const cleanUrl = url.trim().replace(/\/+$/, '');
    const cleanDb = db.trim();
    const cleanUser = username.trim();
    const cleanKey = apiKey.trim();

    // First attempt with exact database name
    let auth = await odooAuthenticate(cleanUrl, cleanDb, cleanUser, cleanKey);

    // If failed and database name does not have .odoo.com suffix, or vice-versa, try variation
    if (!auth.uid && cleanUrl.includes('.odoo.com')) {
      const subdomain = new URL(cleanUrl).hostname.replace('.odoo.com', '');
      if (subdomain && subdomain !== cleanDb) {
        const altAuth = await odooAuthenticate(cleanUrl, subdomain, cleanUser, cleanKey);
        if (altAuth.uid) {
          auth = altAuth;
        }
      }
    }

    if (auth.uid) {
      res.json({
        success: true,
        uid: auth.uid,
        message: `Successfully connected to Odoo (${cleanDb}) as User ID #${auth.uid}!`,
      });
    } else {
      res.status(401).json({
        success: false,
        error: auth.error || 'Access Denied: Please verify your Database Name, Email, and API Key.',
      });
    }
  } catch (error: any) {
    console.error('Error testing Odoo connection:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to connect to Odoo server',
    });
  }
});

// ==========================================
// 5. ODOO DIRECT INTEGRATION: Push Customers
// ==========================================
const handlePushCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { config, customers } = req.body;

    if (!customers || !Array.isArray(customers) || customers.length === 0) {
      res.status(400).json({ error: 'No customers provided to push' });
      return;
    }

    const { url, db, username, apiKey } = config || {};

    if (!url || !db || !username || !apiKey) {
      res.status(400).json({ error: 'Odoo connection credentials not configured' });
      return;
    }

    const cleanUrl = url.trim().replace(/\/+$/, '');
    const cleanDb = db.trim();
    const cleanUser = username.trim();
    const cleanKey = apiKey.trim();

    // 1. Authenticate to get UID
    const auth = await odooAuthenticate(cleanUrl, cleanDb, cleanUser, cleanKey);
    if (!auth.uid) {
      res.status(401).json({
        error: auth.error || 'Access Denied: Could not authenticate with Odoo. Check your API key and DB.',
      });
      return;
    }

    // 2. Query supported fields on the customer's specific Odoo database
    const supportedFields = await odooGetPartnerFields(cleanUrl, cleanDb, auth.uid, cleanKey);

    // 3. Prepare Odoo res.partner records with dynamic field compatibility & full Hajj metadata
    const partnerPayloads = customers.map(c => {
      // Build rich Hajj info summary for Odoo Internal Notes
      const hajjNotes = [
        `=== بيانات تصريح وحجز الحج (نظام مسار / نسك) ===`,
        c.reservation_no ? `رقم الحجز: ${c.reservation_no}` : null,
        c.national_id ? `رقم الهوية الوطنية / الإقامة: ${c.national_id}` : null,
        c.mobile || c.phone ? `رقم الجوال: ${c.mobile || c.phone}` : null,
        c.hajj_package ? `نوع الباقة: ${c.hajj_package}` : null,
        c.hospitality_tier ? `فئة الضيافة: ${c.hospitality_tier}` : null,
        c.camp_number ? `رقم المخيم: ${c.camp_number}` : null,
        c.bus_number || c.seat_bus_allocation ? `رقم الحافلة/المقعد: ${c.seat_bus_allocation || c.bus_number}` : null,
        c.group_number ? `رقم الفوج: ${c.group_number}` : null,
        c.assembly_point ? `نقطة التجمع: ${c.assembly_point}` : null,
        c.hajj_permit_no ? `رقم تصريح الحج: ${c.hajj_permit_no}` : null,
        c.payment_status ? `حالة السداد: ${c.payment_status}` : null,
        c.gender ? `الجنس: ${c.gender}` : null,
        c.nationality ? `الجنسية: ${c.nationality}` : null,
        c.comment ? `ملاحظات: ${c.comment}` : null,
      ].filter(Boolean).join('\n');

      const partnerObj: Record<string, any> = {
        name: c.name || 'Unnamed Contact',
      };

      // Safely assign only fields that exist in the target Odoo database
      if (supportedFields.has('is_company')) {
        partnerObj.is_company = Boolean(c.is_company);
      }

      if (supportedFields.has('ref')) {
        partnerObj.ref = c.reservation_no || c.national_id || c.ref || '';
      }

      if (supportedFields.has('email') && c.email) {
        partnerObj.email = c.email;
      }

      const primaryPhone = c.phone || c.mobile || false;
      if (supportedFields.has('phone') && primaryPhone) {
        partnerObj.phone = primaryPhone;
      }

      if (supportedFields.has('mobile') && c.mobile) {
        partnerObj.mobile = c.mobile;
      }

      if (supportedFields.has('website') && c.website) {
        partnerObj.website = c.website;
      }

      if (supportedFields.has('vat') && (c.national_id || c.vat)) {
        partnerObj.vat = c.national_id || c.vat;
      }

      if (supportedFields.has('street')) {
        partnerObj.street = c.street || (c.assembly_point ? `نقطة التجمع: ${c.assembly_point}` : false);
      }

      if (supportedFields.has('street2')) {
        partnerObj.street2 = c.street2 || (c.camp_number ? `مخيم رقم: ${c.camp_number}` : false);
      }

      if (supportedFields.has('city')) {
        partnerObj.city = c.city || 'Makkah';
      }

      if (supportedFields.has('zip') && c.zip) {
        partnerObj.zip = c.zip;
      }

      if (supportedFields.has('customer_rank')) {
        partnerObj.customer_rank = 1;
      }

      if (supportedFields.has('credit_limit') && c.credit_limit) {
        partnerObj.credit_limit = Number(c.credit_limit) || 0;
      }

      if (supportedFields.has('comment')) {
        partnerObj.comment = hajjNotes || c.comment || false;
      }

      return partnerObj;
    });

    // 4. Create records via execute_kw in safe batches
    const result = await odooCreatePartners(cleanUrl, cleanDb, auth.uid, cleanKey, partnerPayloads);

    if (result.success) {
      res.json({
        success: true,
        createdCount: result.createdIds?.length || customers.length,
        createdIds: result.createdIds,
        message: `Successfully synchronized ${customers.length} customer(s) into Odoo res.partner!`,
      });
    } else {
      res.status(500).json({
        error: result.error || 'Failed to insert partners into Odoo database.',
      });
    }
  } catch (error: any) {
    console.error('Error pushing customers to Odoo:', error);
    res.status(500).json({ error: error.message || 'Failed to push customers to Odoo' });
  }
};

// Register on both route names for backward/forward compatibility
app.post('/api/odoo/push-customers', handlePushCustomers);
app.post('/api/odoo/push-partners', handlePushCustomers);

// Live Dynamic CSV / Excel Feed for Odoo Spreadsheet and External Web Queries
app.get('/api/odoo/live-feed.csv', (req: Request, res: Response) => {
  try {
    const columns = [
      'ID', 'Name', 'National_ID', 'Reservation_No', 'Mobile', 'Email',
      'Hajj_Package', 'Hospitality_Tier', 'Camp_Number', 'Seat_Bus', 'Group_Number',
      'Assembly_Point', 'Gender', 'Nationality', 'Payment_Status', 'Permit_No',
      'Status', 'Last_Updated'
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = SHARED_PILGRIMS.map(p => [
      p.id,
      p.name,
      p.national_id || '',
      p.reservation_no || '',
      p.mobile || p.phone || '',
      p.email || '',
      p.hajj_package || '',
      p.hospitality_tier || '',
      p.camp_number || '',
      p.seat_bus_allocation || p.bus_number || '',
      p.group_number || '',
      p.assembly_point || '',
      p.gender || '',
      p.nationality || '',
      p.payment_status || '',
      p.hajj_permit_no || '',
      p.status || 'ready',
      p.updated_at || p.created_at || '',
    ].map(escapeCsv).join(','));

    const csvContent = '\uFEFF' + [columns.join(','), ...rows].join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="odoo_pilgrims_live_feed.csv"');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).send(csvContent);
  } catch (err: any) {
    res.status(500).send('Error generating CSV live feed');
  }
});

// Live JSON Feed for Odoo Webhooks & Scheduled Sync Actions
app.get('/api/odoo/live-feed.json', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.json({
    totalCount: SHARED_PILGRIMS.length,
    version: sharedPilgrimsVersion,
    lastModified: sharedPilgrimsLastModified,
    pilgrims: SHARED_PILGRIMS,
  });
});

// ==========================================
// 6. MINISTRY OF HAJJ & UMRAH (MoHU) OCI DR INTEGRATION
// ==========================================
const MOHU_ENDPOINTS = [
  {
    id: 'ws-haj',
    domain: 'WS.HAJ.GOV.SA',
    nameAr: 'خدمات التكامل والويب الأساسية للوزارة',
    nameEn: 'Core Ministry Web Services',
    drIp: '145.241.155.175',
    prodIp: '130.110.116.78',
    port: 443,
    protocol: 'TCP',
    firewallZone: 'DMZ FW',
    purposeAr: 'خدمات استعلام ورفع بيانات الحجاج وتصاريح الحج',
  },
  {
    id: 'ems-haj',
    domain: 'EMS.HAJ.GOV.SA',
    nameAr: 'نظام إدارة الشركات ومقدمي الخدمة (EMS)',
    nameEn: 'Establishment Management System',
    drIp: '84.8.119.71',
    prodIp: '193.122.70.245',
    port: 443,
    protocol: 'TCP',
    firewallZone: 'DMZ FW',
    purposeAr: 'إدارة مخيمات المشاعر، الأفواج، والتفويج والنقل',
  },
  {
    id: 'ems-umrah',
    domain: 'EMS-UMRAH.HAJ.GOV.SA',
    nameAr: 'نظام خدمات العمرة والزيارة',
    nameEn: 'Umrah Management System',
    drIp: '84.8.106.93',
    prodIp: '141.147.143.26',
    port: 443,
    protocol: 'TCP',
    firewallZone: 'DMZ FW',
    purposeAr: 'بوابة تكامل العمرة',
  },
  {
    id: 'api-nusuk',
    domain: 'API.NUSUK.SA',
    nameAr: 'بوابة تكامل منصة نسك الموحدة للحج',
    nameEn: 'Nusuk Unified Hajj Platform API',
    drIp: '84.8.127.230',
    prodIp: '193.122.80.148',
    port: 443,
    protocol: 'TCP',
    firewallZone: 'DMZ FW',
    purposeAr: 'حجوزات باقات الحجاج، بطاقة نسك، وبطاقات الدخول للمشاعر',
  },
  {
    id: 'g2g-haj',
    domain: 'G2G.HAJ.GOV.SA',
    nameAr: 'بوابة الربط الحكومي والأمني (G2G)',
    nameEn: 'Government to Government Gateway',
    drIp: '84.8.112.195',
    prodIp: '80.225.68.224',
    port: 443,
    protocol: 'TCP',
    firewallZone: 'DMZ FW',
    purposeAr: 'مطابقة الهويات الوطنية، الإقامات، والتحقق الأمني الموحد',
  },
];

// Ministry OCI DR Contacts
const MOHU_CONTACTS = {
  circularNumber: '480124046',
  circularDateHijri: '1448/01/24هـ',
  testingWindowStart: '2026/08/28م',
  testingWindowEnd: '2026/09/04م',
  primaryOfficer: {
    nameAr: 'المهندسة / مروج بنت وليد فلمبان',
    title: 'المشرفة على التنسيق والربط بمركز معلومات الحج والعمرة',
    email: 'mfelemban@haj.gov.sa',
    phone: '0534466475',
  },
  elmTeam: [
    { name: 'Ahmad Arif', email: 'aarif@elm.sa', phone: '590007011', role: 'Whitelisting confirmation & coordination' },
    { name: 'Abdullah Bazid', email: 'abazid@elm.sa', phone: '583129192', role: 'Technical Project Manager' },
    { name: 'Mohammad Farooqi', email: 'mafarooqi@elm.sa', phone: '583129192', role: 'OCI DR - ITSEC Lead' },
    { name: 'Abdulrahman Majed Asurayyie', email: 'aalsurayyie@elm.sa', phone: '545657343', role: 'Escalation Support' },
  ],
  whitelistingRequirements: {
    outboundSourceIp: '145.241.152.104',
    outboundSourceIpName: 'HUIC-DR-OUT-INTEG-PUBIP',
    smsSourceIp: '145.241.153.38',
    protocol: 'TCP / Port 443',
    targetCloud: 'Oracle Cloud Infrastructure (OCI DR - Riyadh Region)',
  },
};

// Probe TCP Socket connection to target host & port
function probeSocket(host: string, port: number, timeoutMs = 4000): Promise<{ reachable: boolean; latencyMs: number; error?: string }> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const socket = new net.Socket();

    socket.setTimeout(timeoutMs);

    socket.connect(port, host, () => {
      const latencyMs = Date.now() - startTime;
      socket.destroy();
      resolve({ reachable: true, latencyMs });
    });

    socket.on('error', (err) => {
      const latencyMs = Date.now() - startTime;
      socket.destroy();
      resolve({ reachable: false, latencyMs, error: err.message });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ reachable: false, latencyMs: timeoutMs, error: 'Connection timeout after ' + timeoutMs + 'ms' });
    });
  });
}

// Get Ministry Endpoints configuration & metadata
app.get('/api/mohu/metadata', (req: Request, res: Response) => {
  res.json({
    endpoints: MOHU_ENDPOINTS,
    contacts: MOHU_CONTACTS,
    serverTime: new Date().toISOString(),
  });
});

// Test Live Connection to Ministry Endpoints
app.post('/api/mohu/test-connectivity', async (req: Request, res: Response): Promise<void> => {
  try {
    const { endpointId, customHost, customPort } = req.body;

    const targetsToTest = endpointId 
      ? MOHU_ENDPOINTS.filter(e => e.id === endpointId)
      : MOHU_ENDPOINTS;

    const results = await Promise.all(
      targetsToTest.map(async (ep) => {
        // Test DR IP address
        const drProbe = await probeSocket(ep.drIp, ep.port, 3500);

        // Also test domain resolution if reachable
        let dnsResolvedIps: string[] = [];
        try {
          dnsResolvedIps = await dns.promises.resolve4(ep.domain).catch(() => []);
        } catch {
          // ignore DNS errors in container
        }

        return {
          endpointId: ep.id,
          domain: ep.domain,
          nameAr: ep.nameAr,
          drIp: ep.drIp,
          prodIp: ep.prodIp,
          port: ep.port,
          drReachable: drProbe.reachable,
          drLatencyMs: drProbe.latencyMs,
          drError: drProbe.error,
          dnsResolvedIps,
          status: drProbe.reachable ? 'SUCCESS' : 'PENDING_WHITELIST',
          diagnosticOutput: drProbe.reachable 
            ? `TCP Connection Established to ${ep.drIp}:${ep.port} in ${drProbe.latencyMs}ms. Handshake OK.`
            : `Socket Connection to ${ep.drIp}:${ep.port} returned: ${drProbe.error || 'Blocked by firewall/needs whitelisting'}. Please verify firewall egress rule for TCP/443.`,
          testedAt: new Date().toISOString(),
        };
      })
    );

    res.json({
      success: true,
      testedCount: results.length,
      successCount: results.filter(r => r.drReachable).length,
      results,
    });
  } catch (error: any) {
    console.error('Error in /api/mohu/test-connectivity:', error);
    res.status(500).json({ error: error.message || 'Failed to execute connectivity test' });
  }
});

// Generate formal testing compliance report to submit to Ministry
app.post('/api/mohu/generate-report', (req: Request, res: Response) => {
  const { companyName = 'شركة الرسالة لخدمات حجاج الداخل (Alresalahajj)', results = [] } = req.body;
  
  const report = {
    companyName,
    circularRef: MOHU_CONTACTS.circularNumber,
    dateGenerated: new Date().toISOString(),
    testingWindow: `${MOHU_CONTACTS.testingWindowStart} - ${MOHU_CONTACTS.testingWindowEnd}`,
    ministryCoordinator: MOHU_CONTACTS.primaryOfficer,
    technicalContacts: MOHU_CONTACTS.elmTeam,
    whitelistedSourceIps: [
      { ip: MOHU_CONTACTS.whitelistingRequirements.outboundSourceIp, label: 'HUIC-DR-OUT-INTEG-PUBIP (Main DR Source)' },
      { ip: MOHU_CONTACTS.whitelistingRequirements.smsSourceIp, label: 'MoHU SMS Gateway Provider' },
    ],
    verifiedEndpoints: results,
    statementAr: 'نؤكد اكتمال فحص ومطابقة الاتصال بالبيئة البديلة لمركز معلومات الحج والعمرة على سحابة Oracle Cloud (OCI DR) وفق الضوابط المحددة بالدليل التقني.',
  };

  res.json(report);
});

// ==========================================
// 6.5 AUTHENTICATION & ADVANCED ROLE-BASED ACCESS CONTROL (RBAC)
// ==========================================
interface UserPermissions {
  canCreatePilgrim: boolean;
  canEditPilgrim: boolean;
  canDeletePilgrim: boolean;
  canDeleteAllData: boolean;
  canExportExcel: boolean;
  canImportExcel: boolean;
  canSyncOdoo: boolean;
  canAccessMinistryDR: boolean;
  canAccessNusuk: boolean;
  canViewAnalytics: boolean;
  canScanAI: boolean;
  canManageUsers: boolean;
}

type UserRole = 'admin' | 'supervisor' | 'data_entry' | 'viewer' | 'custom';

interface StoredUser {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  email: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  permissions: UserPermissions;
  createdAt: string;
  lastLogin?: string;
  notes?: string;
}

function getDefaultPermissionsForRole(role: UserRole): UserPermissions {
  switch (role) {
    case 'admin':
      return {
        canCreatePilgrim: true,
        canEditPilgrim: true,
        canDeletePilgrim: true,
        canDeleteAllData: true,
        canExportExcel: true,
        canImportExcel: true,
        canSyncOdoo: true,
        canAccessMinistryDR: true,
        canAccessNusuk: true,
        canViewAnalytics: true,
        canScanAI: true,
        canManageUsers: true,
      };
    case 'supervisor':
      return {
        canCreatePilgrim: true,
        canEditPilgrim: true,
        canDeletePilgrim: true,
        canDeleteAllData: false,
        canExportExcel: true,
        canImportExcel: true,
        canSyncOdoo: true,
        canAccessMinistryDR: true,
        canAccessNusuk: true,
        canViewAnalytics: true,
        canScanAI: true,
        canManageUsers: false,
      };
    case 'data_entry':
      return {
        canCreatePilgrim: true,
        canEditPilgrim: true,
        canDeletePilgrim: false,
        canDeleteAllData: false,
        canExportExcel: false,
        canImportExcel: true,
        canSyncOdoo: false,
        canAccessMinistryDR: false,
        canAccessNusuk: false,
        canViewAnalytics: false,
        canScanAI: true,
        canManageUsers: false,
      };
    case 'viewer':
      return {
        canCreatePilgrim: false,
        canEditPilgrim: false,
        canDeletePilgrim: false,
        canDeleteAllData: false,
        canExportExcel: true,
        canImportExcel: false,
        canSyncOdoo: false,
        canAccessMinistryDR: false,
        canAccessNusuk: false,
        canViewAnalytics: true,
        canScanAI: false,
        canManageUsers: false,
      };
    default:
      return {
        canCreatePilgrim: true,
        canEditPilgrim: true,
        canDeletePilgrim: false,
        canDeleteAllData: false,
        canExportExcel: false,
        canImportExcel: true,
        canSyncOdoo: false,
        canAccessMinistryDR: false,
        canAccessNusuk: false,
        canViewAnalytics: false,
        canScanAI: false,
        canManageUsers: false,
      };
  }
}

// Initial System Users (Can be modified via environment or UI)
const DEFAULT_SYSTEM_USERS: StoredUser[] = [
  {
    id: 'usr_admin',
    username: 'admin',
    passwordHash: process.env.ADMIN_PASSWORD || 'admin123',
    name: 'مصطفى حامد',
    role: 'admin',
    email: 'admin@alresalahajj.sa',
    phone: '0555001122',
    status: 'active',
    permissions: getDefaultPermissionsForRole('admin'),
    createdAt: '2026-01-01T00:00:00.000Z',
    notes: 'حساب المدير العام الرئيسي للنظام مع صلاحيات كاملة',
  },
  {
    id: 'usr_supervisor',
    username: 'supervisor',
    passwordHash: 'hajj2026',
    name: 'عبدالرحمن السعيد',
    role: 'supervisor',
    email: 'operations@alresalahajj.sa',
    phone: '0555334455',
    status: 'active',
    permissions: getDefaultPermissionsForRole('supervisor'),
    createdAt: '2026-01-15T00:00:00.000Z',
    notes: 'إشراف ميداني، اعتماد التفويج وإصدار بطاقات نسك والمزامنة',
  },
  {
    id: 'usr_data',
    username: 'data_entry',
    passwordHash: 'entry123',
    name: 'سلطان القحطاني',
    role: 'data_entry',
    email: 'entry@alresalahajj.sa',
    phone: '0555667788',
    status: 'active',
    permissions: getDefaultPermissionsForRole('data_entry'),
    createdAt: '2026-02-01T00:00:00.000Z',
    notes: 'إدخال وتحديث بيانات الحجاج واستيراد الكشوف الميدانية',
  },
  {
    id: 'usr_viewer',
    username: 'viewer',
    passwordHash: 'view2026',
    name: 'فيصل الغامدي',
    role: 'viewer',
    email: 'auditor@alresalahajj.sa',
    phone: '0555998877',
    status: 'active',
    permissions: getDefaultPermissionsForRole('viewer'),
    createdAt: '2026-02-10T00:00:00.000Z',
    notes: 'صلاحية قراءة واستعراض السجلات والإحصائيات وتصدير الكشوف فقط',
  },
];

function loadSharedUsers(): StoredUser[] {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (err) {
    console.error('Failed to read users file:', err);
  }
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(DEFAULT_SYSTEM_USERS, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to write initial users file:', e);
  }
  return [...DEFAULT_SYSTEM_USERS];
}

function saveSharedUsers(users: StoredUser[]): void {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save shared users to file:', err);
  }
}

let SYSTEM_USERS: StoredUser[] = loadSharedUsers();

// Active sessions in memory
const ACTIVE_SESSIONS = new Map<string, { userId: string; username: string; role: string; expiresAt: number }>();

app.post('/api/auth/login', (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const user = SYSTEM_USERS.find(
    u => u.username.toLowerCase() === String(username).toLowerCase() && u.passwordHash === String(password)
  );

  if (!user) {
    res.status(401).json({ 
      error: 'بيانات الدخول غير صحيحة (اسم المستخدم أو كلمة المرور غير مطابقة)',
      errorEn: 'Invalid username or password'
    });
    return;
  }

  if (user.status !== 'active') {
    res.status(403).json({
      error: user.status === 'suspended' ? 'تم تعليق هذا الحساب من قبل الإدارة.' : 'هذا الحساب غير نشط حالياً.',
      errorEn: 'Account is inactive or suspended'
    });
    return;
  }

  // Update last login
  user.lastLogin = new Date().toISOString();

  // Generate session token
  const token = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days session for 24/7 cloud runtime

  ACTIVE_SESSIONS.set(token, {
    userId: user.id,
    username: user.username,
    role: user.role,
    expiresAt,
  });

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email,
      phone: user.phone,
      status: user.status,
      permissions: user.permissions || getDefaultPermissionsForRole(user.role),
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/verify', (req: Request, res: Response): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '') || (req.body && req.body.token);

  if (!token || !ACTIVE_SESSIONS.has(token)) {
    res.status(401).json({ authenticated: false });
    return;
  }

  const session = ACTIVE_SESSIONS.get(token)!;
  if (Date.now() > session.expiresAt) {
    ACTIVE_SESSIONS.delete(token);
    res.status(401).json({ authenticated: false, message: 'Session expired' });
    return;
  }

  const user = SYSTEM_USERS.find(u => u.id === session.userId);
  if (!user || user.status !== 'active') {
    res.status(401).json({ authenticated: false });
    return;
  }

  res.json({
    authenticated: true,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email,
      phone: user.phone,
      status: user.status,
      permissions: user.permissions || getDefaultPermissionsForRole(user.role),
      lastLogin: user.lastLogin,
    },
  });
});

app.post('/api/auth/change-password', (req: Request, res: Response): void => {
  const { username, currentPassword, newPassword } = req.body;
  
  if (!username || !currentPassword || !newPassword) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  const user = SYSTEM_USERS.find(
    u => u.username.toLowerCase() === String(username).toLowerCase() && u.passwordHash === String(currentPassword)
  );

  if (!user) {
    res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    return;
  }

  user.passwordHash = String(newPassword);
  saveSharedUsers(SYSTEM_USERS);
  res.json({ success: true, message: 'تم تحديث كلمة المرور بنجاح' });
});

// GET /api/auth/users - List all users
app.get('/api/auth/users', (req: Request, res: Response) => {
  res.json({
    users: SYSTEM_USERS.map(u => ({
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role,
      email: u.email,
      phone: u.phone,
      status: u.status,
      permissions: u.permissions || getDefaultPermissionsForRole(u.role),
      createdAt: u.createdAt,
      lastLogin: u.lastLogin,
      notes: u.notes,
    })),
  });
});

// POST /api/auth/users - Create new user
app.post('/api/auth/users', (req: Request, res: Response): void => {
  try {
    const { username, password, name, role = 'data_entry', email, phone, permissions, notes } = req.body;

    if (!username || !password || !name) {
      res.status(400).json({ error: 'اسم المستخدم، كلمة المرور، والاسم الكامل حقول مطلوبة.' });
      return;
    }

    const cleanUsername = String(username).trim().toLowerCase();
    if (SYSTEM_USERS.some(u => u.username.toLowerCase() === cleanUsername)) {
      res.status(409).json({ error: `اسم المستخدم (${cleanUsername}) مستخدم بالفعل، يرجى اختيار اسم آخر.` });
      return;
    }

    const assignedPermissions = permissions || getDefaultPermissionsForRole(role as UserRole);

    const newUser: StoredUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      username: cleanUsername,
      passwordHash: String(password).trim(),
      name: String(name).trim(),
      role: role as UserRole,
      email: email ? String(email).trim() : `${cleanUsername}@alresalahajj.sa`,
      phone: phone ? String(phone).trim() : '',
      status: 'active',
      permissions: assignedPermissions,
      createdAt: new Date().toISOString(),
      notes: notes ? String(notes).trim() : '',
    };

    SYSTEM_USERS.push(newUser);
    saveSharedUsers(SYSTEM_USERS);

    res.status(201).json({
      success: true,
      message: `تم إنشاء المستخدم (${newUser.name}) بنجاح!`,
      user: {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        role: newUser.role,
        email: newUser.email,
        phone: newUser.phone,
        status: newUser.status,
        permissions: newUser.permissions,
        createdAt: newUser.createdAt,
        notes: newUser.notes,
      },
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: error.message || 'فشل إنشاء المستخدم' });
  }
});

// PUT /api/auth/users/:id - Update user details & permissions
app.put('/api/auth/users/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { name, role, email, phone, status, permissions, password, notes } = req.body;

    const user = SYSTEM_USERS.find(u => u.id === id);
    if (!user) {
      res.status(404).json({ error: 'المستخدم غير موجود' });
      return;
    }

    if (name) user.name = String(name).trim();
    if (role) user.role = role as UserRole;
    if (email) user.email = String(email).trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (status) user.status = status;
    if (notes !== undefined) user.notes = String(notes).trim();
    if (password && String(password).trim().length > 0) {
      user.passwordHash = String(password).trim();
    }
    if (permissions) {
      user.permissions = { ...user.permissions, ...permissions };
    } else if (role && role !== user.role) {
      user.permissions = getDefaultPermissionsForRole(role as UserRole);
    }

    saveSharedUsers(SYSTEM_USERS);

    res.json({
      success: true,
      message: `تم تحديث بيانات المستخدم (${user.name}) بنجاح`,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        email: user.email,
        phone: user.phone,
        status: user.status,
        permissions: user.permissions,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        notes: user.notes,
      },
    });
  } catch (error: any) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: error.message || 'فشل تحديث بيانات المستخدم' });
  }
});

// DELETE /api/auth/users/:id - Delete user
app.delete('/api/auth/users/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;

    const index = SYSTEM_USERS.findIndex(u => u.id === id || u.username.toLowerCase() === id.toLowerCase());
    if (index === -1) {
      res.status(404).json({ error: 'المستخدم غير موجود أو تم حذفه مسبقاً' });
      return;
    }

    const userToDelete = SYSTEM_USERS[index];

    // Prevent deleting the last remaining admin
    if (userToDelete.role === 'admin') {
      const adminCount = SYSTEM_USERS.filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        res.status(400).json({ 
          error: 'لا يمكن حذف حساب الأدمن الوحيد المتبقي في النظام. يمكنك إنشاء حساب أدمن بديل أولاً أو تعديل بيانات هذا الحساب.' 
        });
        return;
      }
    }

    const deletedUser = SYSTEM_USERS.splice(index, 1)[0];
    saveSharedUsers(SYSTEM_USERS);

    // Invalidate any active sessions for this user
    for (const [token, session] of ACTIVE_SESSIONS.entries()) {
      if (session.userId === deletedUser.id) {
        ACTIVE_SESSIONS.delete(token);
      }
    }

    res.json({
      success: true,
      message: `تم حذف المستخدم (${deletedUser.name} - @${deletedUser.username}) بنجاح`,
      remainingUsersCount: SYSTEM_USERS.length,
    });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: error.message || 'فشل حذف المستخدم' });
  }
});

// POST /api/auth/users/:id/reset-password - Admin password reset
app.post('/api/auth/users/:id/reset-password', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || String(newPassword).trim().length < 3) {
      res.status(400).json({ error: 'كلمة المرور الجديدة يجب ألا تقل عن 3 أحرف' });
      return;
    }

    const user = SYSTEM_USERS.find(u => u.id === id);
    if (!user) {
      res.status(404).json({ error: 'المستخدم غير موجود' });
      return;
    }

    user.passwordHash = String(newPassword).trim();
    saveSharedUsers(SYSTEM_USERS);

    res.json({
      success: true,
      message: `تمت إعادة تعيين كلمة المرور للمستخدم (${user.name}) بنجاح.`,
    });
  } catch (error: any) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: error.message || 'فشل إعادة تعيين كلمة المرور' });
  }
});

// ==========================================
// 6.5. NUSUK PLATFORM WEBHOOK & REAL-TIME INTEGRATION ENGINE
// ==========================================

interface NusukEventRecord {
  id: string;
  eventType: string;
  timestamp: string;
  reservationNo: string;
  pilgrimName: string;
  nationalId: string;
  packageType: string;
  campNumber: string;
  paymentStatus: string;
  status: 'RECEIVED' | 'PROCESSED' | 'SYNCED_LOCAL';
  rawPayload: any;
  standardizedPilgrim: any;
}

let NUSUK_CONFIG = {
  campaignCode: 'CAMP-10041-SA',
  campaignName: 'شركة الرسالة لخدمات حجاج الداخل (Alresalah Hajj)',
  environment: 'production',
  apiKey: 'nsk_live_99a8204b8fe14589d9e4871aa90',
  webhookSecret: 'whsec_mohu_nusuk_2026_x89a',
  autoSyncEnabled: true,
  webhookUrl: '/api/nusuk/webhook',
  syncIntervalSeconds: 30,
};

const NUSUK_WEBHOOK_EVENTS: NusukEventRecord[] = [];

// Helper to generate realistic Nusuk Pilgrim record
function transformNusukPayloadToPilgrim(payload: any) {
  const reservationNo = payload.reservation_no || `NSK-${Math.floor(1000000 + Math.random() * 9000000)}`;
  const nationalId = payload.national_id || `1${Math.floor(100000000 + Math.random() * 900000000)}`;
  const name = payload.name || 'حاج جديد من منصة نسك';
  const mobile = payload.mobile || `05${Math.floor(10000000 + Math.random() * 90000000)}`;
  const gender = payload.gender || (Math.random() > 0.4 ? 'ذكر' : 'أنثى');
  const pkg = payload.hajj_package || 'باقة 1 - مخيمات الضيافة المطورة (أبراج كدانة)';
  const camp = payload.camp_number || '10041';
  const assembly = payload.assembly_point || 'محطة انطلاق مكة المكرمة (الرصيفة)';
  const paymentStatus = payload.payment_status || 'تم دفع الرسوم بالكامل (سداد)';

  const standardized = {
    id: `nusuk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    ref: `NSK-${Date.now().toString().slice(-4)}`,
    name: name,
    is_company: false,
    email: payload.email || `pilgrim.${nationalId.slice(-4)}@nusuk-hajj.sa`,
    phone: mobile,
    mobile: mobile,
    website: 'https://nusuk.sa',
    vat: '',
    street: payload.street || 'طريق مكة المكرمة - المشاعر',
    city: payload.city || 'الرياض',
    state_name: payload.city || 'منطقة الرياض',
    zip: '11564',
    country_name: payload.nationality || 'المملكة العربية السعودية',
    customer_rank: 1,
    supplier_rank: 0,
    property_payment_term_id: 'Immediate Payment',
    credit_limit: 0,
    tags: ['منصة نسك', 'حجاج الداخل', pkg.includes('1') ? 'باقة 1' : 'باقة 2'],
    comment: `حجز مباشر وارد عبر منصة نسك الإلكترونية (المسار الإلكتروني لحجاج الداخل). رقم الحجز: ${reservationNo}، الباقة: ${pkg}`,
    status: 'ready',
    validationErrors: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),

    // 24 MoHU Columns
    reservation_no: reservationNo,
    national_id: nationalId,
    reservation_type: payload.reservation_type || (Math.random() > 0.5 ? 'مفرد' : 'عائلة'),
    company_code: NUSUK_CONFIG.campaignCode,
    assembly_point: assembly,
    gender: gender,
    birth_date: payload.birth_date || '1988-06-15',
    nationality: payload.nationality || 'المملكة العربية السعودية',
    hajj_package: pkg,
    hospitality_tier: payload.hospitality_tier || 'مخيمات منى المطورة (VIP)',
    transport_mode: payload.transport_mode || 'حافلات النقل الترددي المجهزة',
    camp_number: camp,
    service_provider_name: NUSUK_CONFIG.campaignName,
    sites_location: 'منى - مربع 10 / عرفات - موقع 4',
    reservation_date_hijri: '1447-09-15',
    reservation_status: 'مؤكد',
    pilgrim_category: nationalId.startsWith('1') ? 'حجاج الداخل (مواطن)' : 'حجاج الداخل (مقيم)',
    pilgrim_role: payload.pilgrim_role || 'حاج رئيسي',
    payment_status: paymentStatus,
    nusuk_card_issued: true,
    seat_bus_allocation: payload.seat_bus_allocation || `حافلة ${Math.floor(1 + Math.random() * 20)} / مقعد ${Math.floor(1 + Math.random() * 45)}`,
    tafweej_ready: true,
    hajj_permit_no: `PRM-1447-${Math.floor(100000 + Math.random() * 900000)}`,
    nusuk_reservation_no: reservationNo,
  };

  return standardized;
}

// Get Nusuk Configuration and status
app.get('/api/nusuk/config', (req: Request, res: Response) => {
  res.json({
    config: NUSUK_CONFIG,
    totalEventsReceived: NUSUK_WEBHOOK_EVENTS.length,
    lastReceivedAt: NUSUK_WEBHOOK_EVENTS.length > 0 ? NUSUK_WEBHOOK_EVENTS[0].timestamp : null,
    status: 'ACTIVE_LISTENING',
  });
});

// Update Nusuk Configuration
app.post('/api/nusuk/config', (req: Request, res: Response) => {
  const { campaignCode, campaignName, environment, apiKey, webhookSecret, autoSyncEnabled, syncIntervalSeconds } = req.body;
  
  if (campaignCode) NUSUK_CONFIG.campaignCode = String(campaignCode).trim();
  if (campaignName) NUSUK_CONFIG.campaignName = String(campaignName).trim();
  if (environment) NUSUK_CONFIG.environment = environment;
  if (apiKey) NUSUK_CONFIG.apiKey = String(apiKey).trim();
  if (webhookSecret) NUSUK_CONFIG.webhookSecret = String(webhookSecret).trim();
  if (autoSyncEnabled !== undefined) NUSUK_CONFIG.autoSyncEnabled = Boolean(autoSyncEnabled);
  if (syncIntervalSeconds) NUSUK_CONFIG.syncIntervalSeconds = Number(syncIntervalSeconds);

  res.json({ success: true, config: NUSUK_CONFIG });
});

// Official Nusuk Webhook Endpoint (Receives live POST from Nusuk / Ministry)
app.post('/api/nusuk/webhook', (req: Request, res: Response) => {
  try {
    const payload = req.body || {};
    const signature = req.headers['x-nusuk-signature'] || req.headers['x-mohu-signature'];
    
    const standardizedPilgrim = transformNusukPayloadToPilgrim(payload);
    
    const eventRecord: NusukEventRecord = {
      id: `ev_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      eventType: payload.event_type || 'booking.created',
      timestamp: new Date().toISOString(),
      reservationNo: standardizedPilgrim.reservation_no,
      pilgrimName: standardizedPilgrim.name,
      nationalId: standardizedPilgrim.national_id,
      packageType: standardizedPilgrim.hajj_package,
      campNumber: standardizedPilgrim.camp_number,
      paymentStatus: standardizedPilgrim.payment_status,
      status: 'PROCESSED',
      rawPayload: payload,
      standardizedPilgrim: standardizedPilgrim,
    };

    // Prepend to event log (max 100)
    NUSUK_WEBHOOK_EVENTS.unshift(eventRecord);
    if (NUSUK_WEBHOOK_EVENTS.length > 100) {
      NUSUK_WEBHOOK_EVENTS.pop();
    }

    // Auto-save to centralized pilgrims database
    const existingIndex = SHARED_PILGRIMS.findIndex(
      p => p.id === standardizedPilgrim.id || (standardizedPilgrim.national_id && p.national_id === standardizedPilgrim.national_id)
    );
    if (existingIndex >= 0) {
      SHARED_PILGRIMS[existingIndex] = { ...SHARED_PILGRIMS[existingIndex], ...standardizedPilgrim, updated_at: new Date().toISOString() };
    } else {
      SHARED_PILGRIMS.unshift(standardizedPilgrim);
    }
    saveSharedPilgrims(SHARED_PILGRIMS);

    res.status(200).json({
      received: true,
      eventId: eventRecord.id,
      campaign: NUSUK_CONFIG.campaignCode,
      message: 'تم استقبال الحجز وتوثيقه في نظام الحملة بنجاح',
      pilgrim: standardizedPilgrim,
    });
  } catch (error: any) {
    console.error('Error processing Nusuk Webhook:', error);
    res.status(500).json({ error: 'Failed to process Nusuk webhook payload', details: error.message });
  }
});

// Simulate Live Instant Booking from Nusuk Portal
app.post('/api/nusuk/simulate-booking', (req: Request, res: Response) => {
  try {
    const { 
      customName, 
      gender, 
      packageType, 
      nationality = 'المملكة العربية السعودية',
      reservationType = 'مفرد'
    } = req.body || {};

    const saudiFirstNames = ['عبدالعزيز', 'سعود', 'فهد', 'محمد', 'عبدالله', 'سلطان', 'خالد', 'تركي', 'فيصل', 'نايف', 'بندر'];
    const saudiFemaleNames = ['نورة', 'سارة', 'مها', 'هند', 'لطيفة', 'ريم', 'منيرة', 'خلود', 'دلال', 'العنود'];
    const saudiLastNames = ['القحطاني', 'العتيبي', 'الشمري', 'الدوسري', 'الحربي', 'المطيري', 'الغامدي', 'الزهراني', 'السبيعي', 'العنزي', 'الشهري'];

    const chosenGender = gender || (Math.random() > 0.4 ? 'ذكر' : 'أنثى');
    const firstList = chosenGender === 'ذكر' ? saudiFirstNames : saudiFemaleNames;
    const autoName = `${firstList[Math.floor(Math.random() * firstList.length)]} بن ${saudiFirstNames[Math.floor(Math.random() * saudiFirstNames.length)]} ${saudiLastNames[Math.floor(Math.random() * saudiLastNames.length)]}`;
    
    const pilgrimName = customName || autoName;
    const nationalId = nationality.includes('السعودية')
      ? `1${Math.floor(100000000 + Math.random() * 900000000)}`
      : `2${Math.floor(100000000 + Math.random() * 900000000)}`;

    const packages = [
      'باقة 1 - مخيمات الضيافة المطورة (أبراج كدانة)',
      'باقة 2 - مخيمات الضيافة بلس (مشعر منى)',
      'باقة 3 - الأبراج الفندقية والضيافة الشاملة',
      'باقة 4 - المخيمات الاقتصادية الميسرة',
    ];
    const chosenPackage = packageType || packages[Math.floor(Math.random() * 2)]; // mostly package 1 or 2
    const reservationNo = `NSK-${Math.floor(1000000 + Math.random() * 9000000)}`;

    const payload = {
      event_type: 'booking.created',
      source: 'NUSUK_DOMESTIC_PORTAL',
      campaign_code: NUSUK_CONFIG.campaignCode,
      reservation_no: reservationNo,
      national_id: nationalId,
      name: pilgrimName,
      gender: chosenGender,
      mobile: `05${Math.floor(10000000 + Math.random() * 90000000)}`,
      email: `hajj.${nationalId.slice(-4)}@nusuk.sa`,
      nationality: nationality,
      hajj_package: chosenPackage,
      camp_number: '10041',
      assembly_point: ['محطة انطلاق مكة المكرمة (الرصيفة)', 'محطة قطار الحرمين السريع', 'محطة انطلاق الرياض (الدائري الشرقي)', 'محطة انطلاق جدة (مطار الملك عبدالعزيز)'][Math.floor(Math.random() * 4)],
      reservation_type: reservationType,
      hospitality_tier: 'مخيمات منى المطورة (VIP)',
      transport_mode: 'حافلات النقل الترددي المجهزة',
      payment_status: 'تم دفع الرسوم بالكامل (سداد)',
      nusuk_card_issued: true,
      tafweej_ready: true,
      registered_at: new Date().toISOString(),
    };

    const standardizedPilgrim = transformNusukPayloadToPilgrim(payload);

    const eventRecord: NusukEventRecord = {
      id: `ev_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      eventType: 'booking.created',
      timestamp: new Date().toISOString(),
      reservationNo: reservationNo,
      pilgrimName: pilgrimName,
      nationalId: nationalId,
      packageType: chosenPackage,
      campNumber: '10041',
      paymentStatus: 'تم دفع الرسوم بالكامل (سداد)',
      status: 'PROCESSED',
      rawPayload: payload,
      standardizedPilgrim: standardizedPilgrim,
    };

    NUSUK_WEBHOOK_EVENTS.unshift(eventRecord);
    if (NUSUK_WEBHOOK_EVENTS.length > 100) {
      NUSUK_WEBHOOK_EVENTS.pop();
    }

    // Auto-save to centralized pilgrims database
    const existingIndex = SHARED_PILGRIMS.findIndex(
      p => p.id === standardizedPilgrim.id || (standardizedPilgrim.national_id && p.national_id === standardizedPilgrim.national_id)
    );
    if (existingIndex >= 0) {
      SHARED_PILGRIMS[existingIndex] = { ...SHARED_PILGRIMS[existingIndex], ...standardizedPilgrim, updated_at: new Date().toISOString() };
    } else {
      SHARED_PILGRIMS.unshift(standardizedPilgrim);
    }
    saveSharedPilgrims(SHARED_PILGRIMS);

    res.json({
      success: true,
      event: eventRecord,
      pilgrim: standardizedPilgrim,
      message: `تم استقبال حجز الحاج (${pilgrimName}) بنجاح من منصة نسك`,
    });
  } catch (error: any) {
    console.error('Error simulating Nusuk booking:', error);
    res.status(500).json({ error: 'Failed to simulate Nusuk booking', details: error.message });
  }
});

// Retrieve list of received events / live stream
app.get('/api/nusuk/events', (req: Request, res: Response) => {
  const since = req.query.since ? String(req.query.since) : null;
  let events = NUSUK_WEBHOOK_EVENTS;
  
  if (since) {
    events = events.filter(e => new Date(e.timestamp) > new Date(since));
  }

  res.json({
    totalCount: NUSUK_WEBHOOK_EVENTS.length,
    events: events.slice(0, 50),
    config: {
      campaignCode: NUSUK_CONFIG.campaignCode,
      autoSyncEnabled: NUSUK_CONFIG.autoSyncEnabled,
      environment: NUSUK_CONFIG.environment,
    },
  });
});

// Clear events log
app.post('/api/nusuk/reset-events', (req: Request, res: Response) => {
  NUSUK_WEBHOOK_EVENTS.length = 0;
  res.json({ success: true, message: 'تم مسح سجل أحداث نسك بنجاح' });
});

// ==========================================
// 6.6. SHARED PILGRIMS DATABASE API (REAL-TIME MULTI-USER DATA SYNC)
// ==========================================

// GET /api/pilgrims - Retrieve all shared pilgrims with metadata
app.get('/api/pilgrims', (req: Request, res: Response) => {
  res.json({
    success: true,
    version: sharedPilgrimsVersion,
    lastModified: sharedPilgrimsLastModified,
    totalCount: SHARED_PILGRIMS.length,
    pilgrims: SHARED_PILGRIMS,
  });
});

// GET /api/pilgrims/sync - Lightweight sync check for real-time live polling
app.get('/api/pilgrims/sync', (req: Request, res: Response) => {
  const clientVersion = req.query.version !== undefined && req.query.version !== '' ? Number(req.query.version) : null;
  if (clientVersion !== null && !isNaN(clientVersion) && clientVersion === sharedPilgrimsVersion) {
    return res.json({
      upToDate: true,
      version: sharedPilgrimsVersion,
      totalCount: SHARED_PILGRIMS.length,
    });
  }
  return res.json({
    upToDate: false,
    version: sharedPilgrimsVersion,
    lastModified: sharedPilgrimsLastModified,
    totalCount: SHARED_PILGRIMS.length,
    pilgrims: SHARED_PILGRIMS,
  });
});

// POST /api/pilgrims - Create or append single pilgrim or array of pilgrims
app.post('/api/pilgrims', (req: Request, res: Response) => {
  try {
    const { pilgrim, pilgrims } = req.body;
    if (pilgrim && typeof pilgrim === 'object') {
      const existingIdx = SHARED_PILGRIMS.findIndex(
        p => p.id === pilgrim.id || (pilgrim.national_id && p.national_id && p.national_id === pilgrim.national_id)
      );
      if (existingIdx >= 0) {
        SHARED_PILGRIMS[existingIdx] = {
          ...SHARED_PILGRIMS[existingIdx],
          ...pilgrim,
          updated_at: new Date().toISOString(),
        };
      } else {
        SHARED_PILGRIMS.unshift({
          ...pilgrim,
          id: pilgrim.id || `pilgrim_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          created_at: pilgrim.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
    } else if (Array.isArray(pilgrims)) {
      const existingIds = new Set(SHARED_PILGRIMS.map(p => p.id));
      const newItems = pilgrims.filter(p => p && p.id && !existingIds.has(p.id));
      SHARED_PILGRIMS = [...newItems, ...SHARED_PILGRIMS];
    }
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({
      success: true,
      version: sharedPilgrimsVersion,
      totalCount: SHARED_PILGRIMS.length,
      pilgrim: pilgrim || null,
    });
  } catch (err: any) {
    console.error('Error saving pilgrim:', err);
    res.status(500).json({ error: err.message || 'Failed to save pilgrim' });
  }
});

// PUT /api/pilgrims/:id - Update single pilgrim
app.put('/api/pilgrims/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const idx = SHARED_PILGRIMS.findIndex(p => p.id === id);
    if (idx === -1) {
      const newPilgrim = {
        ...updates,
        id,
        created_at: updates.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      SHARED_PILGRIMS.unshift(newPilgrim);
      saveSharedPilgrims(SHARED_PILGRIMS);
      return res.json({ success: true, pilgrim: newPilgrim, version: sharedPilgrimsVersion });
    }
    SHARED_PILGRIMS[idx] = {
      ...SHARED_PILGRIMS[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({ success: true, pilgrim: SHARED_PILGRIMS[idx], version: sharedPilgrimsVersion });
  } catch (err: any) {
    console.error('Error updating pilgrim:', err);
    res.status(500).json({ error: err.message || 'Failed to update pilgrim' });
  }
});

// DELETE /api/pilgrims/:id - Delete single pilgrim
app.delete('/api/pilgrims/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    SHARED_PILGRIMS = SHARED_PILGRIMS.filter(p => p.id !== id);
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({ success: true, version: sharedPilgrimsVersion, remainingCount: SHARED_PILGRIMS.length });
  } catch (err: any) {
    console.error('Error deleting pilgrim:', err);
    res.status(500).json({ error: err.message || 'Failed to delete pilgrim' });
  }
});

// POST /api/pilgrims/batch-delete - Delete multiple pilgrims
app.post('/api/pilgrims/batch-delete', (req: Request, res: Response) => {
  try {
    const { ids } = req.body;
    if (Array.isArray(ids) && ids.length > 0) {
      const deleteSet = new Set(ids);
      const before = SHARED_PILGRIMS.length;
      SHARED_PILGRIMS = SHARED_PILGRIMS.filter(p => !deleteSet.has(p.id));
      const deletedCount = before - SHARED_PILGRIMS.length;
      saveSharedPilgrims(SHARED_PILGRIMS);
      res.json({ success: true, version: sharedPilgrimsVersion, deletedCount, remainingCount: SHARED_PILGRIMS.length });
    } else {
      res.json({ success: true, version: sharedPilgrimsVersion, deletedCount: 0, remainingCount: SHARED_PILGRIMS.length });
    }
  } catch (err: any) {
    console.error('Error in batch delete:', err);
    res.status(500).json({ error: err.message || 'Failed to execute batch delete' });
  }
});

// POST /api/pilgrims/batch-import - Import Excel/Nusuk pilgrims
app.post('/api/pilgrims/batch-import', (req: Request, res: Response) => {
  try {
    const { pilgrims = [], replaceExisting = false } = req.body;
    if (!Array.isArray(pilgrims)) {
      return res.status(400).json({ error: 'Pilgrims array is required' });
    }
    if (replaceExisting) {
      SHARED_PILGRIMS = pilgrims;
    } else {
      const existingIds = new Set(SHARED_PILGRIMS.map(p => p.id));
      const existingNIDs = new Set(SHARED_PILGRIMS.map(p => p.national_id).filter(Boolean));
      const newItems = pilgrims.filter(p => !existingIds.has(p.id) && (!p.national_id || !existingNIDs.has(p.national_id)));
      SHARED_PILGRIMS = [...newItems, ...SHARED_PILGRIMS];
    }
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({
      success: true,
      version: sharedPilgrimsVersion,
      importedCount: pilgrims.length,
      totalCount: SHARED_PILGRIMS.length,
    });
  } catch (err: any) {
    console.error('Error batch importing:', err);
    res.status(500).json({ error: err.message || 'Failed to import pilgrims' });
  }
});

// POST /api/pilgrims/batch-update - Batch update pilgrims (tags, payments, AI cleanse, or full sync)
app.post('/api/pilgrims/batch-update', (req: Request, res: Response) => {
  try {
    const { updates = [], customers = [] } = req.body;
    if (Array.isArray(customers) && customers.length > 0) {
      SHARED_PILGRIMS = customers;
      saveSharedPilgrims(SHARED_PILGRIMS);
      return res.json({ success: true, version: sharedPilgrimsVersion, totalCount: SHARED_PILGRIMS.length });
    }
    if (Array.isArray(updates) && updates.length > 0) {
      const updateMap = new Map<string, any>();
      for (const u of updates) {
        if (u.id) updateMap.set(u.id, u.changes || u);
      }
      SHARED_PILGRIMS = SHARED_PILGRIMS.map(p => {
        if (updateMap.has(p.id)) {
          return { ...p, ...updateMap.get(p.id), updated_at: new Date().toISOString() };
        }
        return p;
      });
      saveSharedPilgrims(SHARED_PILGRIMS);
    }
    res.json({ success: true, version: sharedPilgrimsVersion, totalCount: SHARED_PILGRIMS.length });
  } catch (err: any) {
    console.error('Error batch updating:', err);
    res.status(500).json({ error: err.message || 'Failed to update pilgrims' });
  }
});

// POST /api/pilgrims/clear-all - Wipe all records
app.post('/api/pilgrims/clear-all', (req: Request, res: Response) => {
  try {
    const previousCount = SHARED_PILGRIMS.length;
    SHARED_PILGRIMS = [];
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({ success: true, version: sharedPilgrimsVersion, wipedCount: previousCount, totalCount: 0 });
  } catch (err: any) {
    console.error('Error clearing database:', err);
    res.status(500).json({ error: err.message || 'Failed to clear database' });
  }
});

// POST /api/pilgrims/reset-sample - Reset to default sample
app.post('/api/pilgrims/reset-sample', (req: Request, res: Response) => {
  try {
    SHARED_PILGRIMS = [...INITIAL_CUSTOMERS];
    saveSharedPilgrims(SHARED_PILGRIMS);
    res.json({
      success: true,
      version: sharedPilgrimsVersion,
      totalCount: SHARED_PILGRIMS.length,
      pilgrims: SHARED_PILGRIMS,
    });
  } catch (err: any) {
    console.error('Error resetting sample database:', err);
    res.status(500).json({ error: err.message || 'Failed to reset sample database' });
  }
});

// ==========================================
// 7. HEALTH CHECK
// ==========================================
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ==========================================
// VITE SPA SERVER & MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Odoo Customer Hub Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
