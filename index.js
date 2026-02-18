const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ============================================================
//  KONFIGURASI - Isi via Environment Variable di Railway/Render
//  PROXY_KEY  : Password untuk melindungi proxy kamu
//  API_KEY    : API Key dari OpenRouter (openrouter.ai)
// ============================================================
const PROXY_KEY = process.env.PROXY_KEY || 'ganti-password-ini';
const API_KEY   = process.env.API_KEY   || '';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

// ------------------------------------------------------------
// Health Check
// ------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    status : 'aktif',
    info   : 'OpenRouter Proxy untuk JanitorAI',
    endpoints: ['/v1/models', '/v1/chat/completions']
  });
});

// ------------------------------------------------------------
// Middleware: validasi PROXY_KEY
// Lewati untuk GET /v1/models agar JanitorAI bisa list model
// ------------------------------------------------------------
function auth(req, res, next) {
  const header = req.headers['authorization'] || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : header;

  if (token !== PROXY_KEY) {
    return res.status(401).json({ error: { message: 'Proxy key salah atau tidak ada.', type: 'auth_error' } });
  }
  next();
}

// ------------------------------------------------------------
// GET /v1/models — daftar model populer dari OpenRouter
// ------------------------------------------------------------
app.get('/v1/models', auth, async (req, res) => {
  try {
    const response = await axios.get(`${OPENROUTER_BASE}/models`, {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    res.json(response.data);
  } catch (err) {
    // Fallback: daftar model statis jika gagal fetch
    res.json({
      object: 'list',
      data: [
        { id: 'deepseek/deepseek-chat',               object: 'model' },
        { id: 'deepseek/deepseek-r1',                 object: 'model' },
        { id: 'google/gemini-2.0-flash-001',          object: 'model' },
        { id: 'google/gemini-flash-1.5',              object: 'model' },
        { id: 'meta-llama/llama-3.3-70b-instruct',    object: 'model' },
        { id: 'mistralai/mistral-large',              object: 'model' },
        { id: 'qwen/qwen-2.5-72b-instruct',           object: 'model' },
        { id: 'microsoft/phi-4',                      object: 'model' },
      ]
    });
  }
});

// ------------------------------------------------------------
// POST /v1/chat/completions — teruskan request ke OpenRouter
// ------------------------------------------------------------
app.post('/v1/chat/completions', auth, async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: { message: 'API_KEY belum diset di server.', type: 'config_error' } });
  }

  const isStream = req.body.stream === true;

  try {
    const response = await axios.post(
      `${OPENROUTER_BASE}/chat/completions`,
      req.body,
      {
        headers: {
          'Authorization' : `Bearer ${API_KEY}`,
          'Content-Type'  : 'application/json',
          'HTTP-Referer'  : 'https://janitorai.com',
          'X-Title'       : 'JanitorAI Proxy'
        },
        responseType: isStream ? 'stream' : 'json',
        timeout: 120000   // 2 menit timeout
      }
    );

    if (isStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      response.data.pipe(res);
    } else {
      res.json(response.data);
    }

  } catch (err) {
    const status  = err.response?.status  || 500;
    const message = err.response?.data    || { message: err.message };
    console.error('[ERROR]', status, message);
    res.status(status).json({ error: message });
  }
});

// ------------------------------------------------------------
// Start server
// ------------------------------------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Proxy berjalan di port ${PORT}`);
  console.log(`🔑 PROXY_KEY : ${PROXY_KEY}`);
  console.log(`🤖 API_KEY   : ${API_KEY ? '***sudah diset***' : '⚠️  BELUM DISET!'}`);
});
