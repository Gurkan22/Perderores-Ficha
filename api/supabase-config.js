module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const url = process.env.SUPABASE_URL || '';
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
  if (!url || !anonKey) {
    return res.status(503).json({
      error: 'Configure SUPABASE_URL e SUPABASE_ANON_KEY nas variáveis de ambiente da Vercel.'
    });
  }

  // A URL e a publishable/anon key são identificadores públicos do projeto.
  // A segurança dos dados é aplicada pelo Auth + RLS no Supabase.
  return res.status(200).json({ url, anonKey });
};
