// Funzione serverless di Vercel: inoltra la richiesta a Gemini tenendo la chiave segreta sul server.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'manca GEMINI_API_KEY' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const prompt = body && typeof body.prompt === 'string' ? body.prompt : '';
  if (!prompt || prompt.length > 80000) return res.status(400).json({ error: 'prompt non valido' });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
      })
    });
    if (r.status === 429) return res.status(429).json({ error: 'limite' });
    if (!r.ok) return res.status(502).json({ error: 'gemini ' + r.status });
    const d = await r.json();
    const parts = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts;
    const text = parts ? parts.map(p => p.text || '').join('') : '';
    if (!text) return res.status(502).json({ error: 'risposta vuota' });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'rete' });
  }
};
