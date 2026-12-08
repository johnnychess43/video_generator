// Vercel serverless function. Configure OPENAI_API_KEY in Vercel Environment Variables. This endpoint currently creates storyboards, not finished anime footage.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'AI is not configured. Add OPENAI_API_KEY in Vercel Environment Variables, then redeploy.' });
  const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim() : '';
  if (idea.length < 8) return res.status(400).json({ error: 'Please enter a story idea with at least 8 characters.' });
  if (idea.length > 1800) return res.status(400).json({ error: 'Please keep your story idea under 1,800 characters.' });
  const platform = String(req.body?.platform || 'tiktok').slice(0, 30);
  const format = String(req.body?.format || '9:16').slice(0, 10);
  try {
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4.1-mini', temperature: 0.8, response_format: { type: 'json_object' }, messages: [
        { role: 'system', content: 'You are the story director for Anime Reel Studio. Create exactly 10 coherent anime scenes with a beginning, rising action, turning point, climax and satisfying ending. Return only JSON: {"scenes":[...]}. Each scene has caption (max 110 characters), background (sakura|neon|night|storm), effect (petals|sparkles|speed|rain|none), expression (happy|smug|sad|shock), camera (zoom|pan|shake|still), duration (5 to 8). Keep characters and events consistent. No markdown.' },
        { role: 'user', content: 'Story idea: ' + idea + '\nTarget: ' + platform + ', aspect ratio ' + format + '. Make captions short and cinematic.' }
      ] })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status === 429 ? 429 : 502).json({ error: (data?.error?.message || 'AI provider request failed.').slice(0, 240) });
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.scenes)) return res.status(502).json({ error: 'The AI response did not contain a scenes list.' });
    return res.status(200).json({ scenes: parsed.scenes.slice(0, 10) });
  } catch (error) {
    console.error('Anime Reel AI generation error:', error);
    return res.status(500).json({ error: 'Could not generate the story right now. Please try again.' });
  }
}
