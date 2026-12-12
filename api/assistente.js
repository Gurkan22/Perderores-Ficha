const crypto = require('node:crypto');

// Limite simples por instância. Para proteção distribuída, use um serviço de rate limit.
const requests = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const MAX_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 60_000;

function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.send(body);
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''), 'utf8');
  const right = Buffer.from(String(b || ''), 'utf8');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function checkRateLimit(ip) {
  const now = Date.now();
  const previous = requests.get(ip);
  if (!previous || now - previous.startedAt >= WINDOW_MS) {
    requests.set(ip, { startedAt: now, count: 1 });
    return true;
  }
  previous.count += 1;
  return previous.count <= MAX_REQUESTS_PER_WINDOW;
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    throw new Error(`Envie de 1 a ${MAX_MESSAGES} mensagens.`);
  }

  let totalChars = 0;
  const contents = messages.map((message) => {
    if (!message || typeof message.content !== 'string') {
      throw new Error('Cada mensagem precisa ter um campo content em texto.');
    }

    const content = message.content.trim();
    if (!content) throw new Error('As mensagens não podem estar vazias.');

    totalChars += content.length;
    const role = message.role === 'assistant' || message.role === 'model' ? 'model' : 'user';
    return { role, parts: [{ text: content }] };
  });

  if (totalChars > MAX_MESSAGE_CHARS) {
    throw new Error('O conteúdo enviado é muito grande. Reduza o tamanho do contexto.');
  }

  return contents;
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    const passwordConfigured = Boolean(process.env.IA_ACCESS_PASSWORD);
    if (!configured || !passwordConfigured) {
      return json(res, 503, { ok: false, erro: 'Configure GEMINI_API_KEY e IA_ACCESS_PASSWORD nas variáveis de ambiente da Vercel.' });
    }
    return json(res, 200, {
      ok: true,
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      senha: Boolean(process.env.IA_ACCESS_PASSWORD),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { erro: 'Método não permitido.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(res, 503, { erro: 'Assistente não configurado. Adicione GEMINI_API_KEY nas variáveis de ambiente da Vercel.' });
  }

  const configuredPassword = process.env.IA_ACCESS_PASSWORD;
  if (!configuredPassword) {
    return json(res, 503, { erro: 'Assistente não protegido. Configure IA_ACCESS_PASSWORD na Vercel.' });
  }
  if (!safeEqual(req.headers['x-senha-mesa'], configuredPassword)) {
    return json(res, 401, { erro: 'Senha da mesa errada ou faltando.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (!checkRateLimit(ip)) {
    return json(res, 429, { erro: 'Muitos pedidos seguidos. Espere um minuto e tente novamente.' });
  }

  let contents;
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (Buffer.byteLength(JSON.stringify(body), 'utf8') > 100_000) {
      return json(res, 413, { erro: 'A solicitação ultrapassa o limite de 100 KB.' });
    }
    contents = normalizeMessages(body.messages);
  } catch (error) {
    return json(res, 400, { erro: error.message || 'Solicitação inválida.' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55_000);
    let upstream;
    try {
      upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status === 401 || upstream.status === 403 ? 502 : 502;
      const message = upstream.status === 429
        ? 'Limite ou cota do provedor de IA atingido. Tente novamente mais tarde.'
        : 'O provedor de IA recusou a solicitação. Confira a chave e a configuração do modelo.';
      return json(res, status, { erro: message });
    }

    const text = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
      .trim();

    if (!text) {
      return json(res, 502, { erro: 'O provedor de IA não retornou texto. Tente novamente.' });
    }

    const truncated = data.candidates?.[0]?.finishReason === 'MAX_TOKENS';
    return json(res, 200, { text, truncado: truncated });
  } catch (error) {
    const aborted = error && error.name === 'AbortError';
    return json(res, 502, {
      erro: aborted
        ? 'O provedor de IA demorou demais para responder. Tente novamente.'
        : 'Não foi possível conectar ao provedor de IA. Tente novamente.',
    });
  }
};
