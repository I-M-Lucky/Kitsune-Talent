const KEY = 'AIzaSyDTOLoCALUvQcMM0oRjW9LB9csOCohjTM0'; // Firebase web key (public identifier)
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).end();
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    if (!t) return res.status(401).end();
    const v = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: t }) });
    if (!v.ok) return res.status(401).end();
    const prompt = String((req.body || {}).prompt || '').slice(0, 6000);
    if (!prompt) return res.status(400).end();
    const model = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY || '', 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 2000 } })
    });
    if (!r.ok) { console.error('gemini', r.status, (await r.text()).slice(0, 300)); return res.status(502).end(); }
    const d = await r.json(), parts = (((d.candidates || [])[0] || {}).content || {}).parts || [];
    const txt = parts.map(x => x.text || '').join('');
    return res.status(200).json(JSON.parse(txt.replace(/```json|```/g, '').trim()));
  } catch (e) { console.error('generate:', e && e.message); return res.status(502).end(); }
};
