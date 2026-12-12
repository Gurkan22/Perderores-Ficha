module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    app: 'Perdedores — Ficha e Mesa',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
};
