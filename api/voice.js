// Secure server-side AI speech generation for Anime Reel Studio.
// Uses the OpenAI text-to-speech API; OPENAI_API_KEY never reaches the browser.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'OPENAI_API_KEY is missing in Vercel Environment Variables.' });
  const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 1800) : '';
  const allowed = ['alloy','ash','ballad','coral','echo','fable','onyx','nova','sage','shimmer','marin','cedar','verse'];
  const voice = allowed.includes(req.body?.voice) ? req.body.voice : 'coral';
  if (!text) return res.status(400).json({ error: 'Enter the words you want spoken.' });
  try {
    const upstream = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice,
        input: text,
        instructions: 'Speak naturally and expressively for an original anime film. Use clear pronunciation, emotional storytelling delivery, and a measured pace. Do not add words that are not in the script.',
        response_format: 'mp3'
      })
    });
    if (!upstream.ok) {
      const message = await upstream.text();
      let detail = message;
      try { detail = JSON.parse(message)?.error?.message || message; } catch (_) {}
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: String(detail).slice(0, 240) });
    }
    const audio = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audio.length));
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(audio);
  } catch (error) {
    console.error('Anime Reel speech generation error:', error);
    return res.status(502).json({ error: 'Could not generate speech right now. Please try again.' });
  }
};
