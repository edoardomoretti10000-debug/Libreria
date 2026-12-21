// Funzione serverless di Vercel: inoltra la richiesta a Gemini tenendo la chiave segreta sul server.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) return res.status(500).json({ error: 'manca la variabile GEMINI_API_KEY su Vercel' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const prompt = body && typeof body.prompt === 'string' ? body.prompt : '';
  if (!prompt || prompt.length > 80000) return res.status(400).json({ error: 'prompt non valido' });

  // Prova prima il modello scelto, poi alcuni di riserva (i nomi dei modelli cambiano nel tempo).
  const models = [process.env.GEMINI_MODEL, 'gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-flash-latest'].filter(Boolean);
  let last = 'nessun modello';
  for (const model of models) {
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
      if (!r.ok) {
        let m = '';
        try { const j = await r.json(); m = (j.error && j.error.message) || ''; } catch (e) {}
        last = model + ' ' + r.status + (m ? ': ' + m : '');
        if (r.status === 400 || r.status === 401 || r.status === 403) break; // chiave o richiesta sbagliata: inutile riprovare
        continue; // 404/5xx: prova il modello successivo
      }
      const d = await r.json();
      const parts = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts;
      const text = parts ? parts.map(p => p.text || '').join('') : '';
      if (text) return res.status(200).json({ text });
      last = model + ': risposta vuota';
    } catch (e) {
      last = model + ': rete';
    }
  }
  return res.status(502).json({ error: 'gemini', detail: last });
};
