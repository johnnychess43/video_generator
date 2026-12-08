// Anime Reel Studio: Gemini develops the creative brief; OpenAI structures the final storyboard.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim() : '';
  if (idea.length < 8 || idea.length > 1800) return res.status(400).json({ error: 'Enter a story idea between 8 and 1,800 characters.' });
  const platform = String(req.body?.platform || 'tiktok').slice(0, 30);
  const format = String(req.body?.format || '9:16').slice(0, 10);
  const statuses = { gemini: 'not configured', openai: 'not configured' };
  let creativeBrief = idea;
  try {
    if (process.env.GEMINI_API_KEY) {
      const g = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(process.env.GEMINI_API_KEY), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: 'You are an anime screenwriter. Expand the user idea into a concise, coherent cinematic story outline with a protagonist, visual identity, setting, conflict, emotional arc, action beats and ending. Preserve a consistent character design. Return plain text only.' }] }, contents: [{ role: 'user', parts: [{ text: idea }] }], generationConfig: { temperature: 0.85, maxOutputTokens: 1800 } })
      });
      const gd = await g.json();
      if (!g.ok) throw new Error(gd?.error?.message || 'Gemini request failed');
      creativeBrief = gd?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n').trim() || idea;
      statuses.gemini = 'success';
    }
    if (!process.env.OPENAI_API_KEY) {
      if (statuses.gemini !== 'success') return res.status(503).json({ error: 'Add GEMINI_API_KEY or OPENAI_API_KEY to Vercel and redeploy.' });
      const scenes = creativeBrief.split(/\n+/).filter(Boolean).slice(0, 10).map((line, i) => ({ caption: line.slice(0, 110), background: ['sakura','night','storm','neon'][i % 4], effect: ['petals','sparkles','rain','speed'][i % 4], expression: ['happy','shock','sad','smug'][i % 4], camera: ['zoom','pan','shake','still'][i % 4], duration: 6 }));
      return res.status(200).json({ scenes, providers: statuses });
    }
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4.1-mini', temperature: 0.8, response_format: { type: 'json_object' }, messages: [
        { role: 'system', content: 'You are the storyboard director for Anime Reel Studio. Create exactly 10 coherent anime scenes with a beginning, rising action, turning point, climax and satisfying ending. Return only JSON: {"scenes":[...]}. Each scene has caption (max 110 characters), speech (one or two natural spoken sentences: narrator voiceover or character dialogue, around 8–22 words, no stage directions, keep story continuity), background (sakura|neon|night|storm), effect (petals|sparkles|speed|rain|none), expression (happy|smug|sad|shock), camera (zoom|pan|shake|still), duration (5 to 8). Keep characters and events consistent. No markdown.' },
        { role: 'user', content: 'Original idea: ' + idea + '\nGemini creative story brief: ' + creativeBrief + '\nTarget: ' + platform + ', aspect ratio ' + format + '. Turn this into ten cinematic storyboard beats with short captions.' }
      ] })
    });
    const data = await upstream.json();
    if (!upstream.ok) throw new Error(data?.error?.message || 'OpenAI storyboard request failed');
    statuses.openai = 'success';
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('OpenAI returned an empty response.');
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.scenes)) throw new Error('AI response did not contain a scenes list.');
    return res.status(200).json({ scenes: parsed.scenes.slice(0, 10), providers: statuses });
  } catch (error) {
    console.error('Anime Reel AI generation error:', error);
    return res.status(502).json({ error: String(error.message || 'AI generation failed').slice(0, 240), providers: statuses });
  }
};
