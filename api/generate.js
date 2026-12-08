// Anime Reel Studio: NVIDIA NIM handles story expansion and storyboard generation.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return res.status(503).json({ error: 'NVIDIA_API_KEY is missing in Vercel Environment Variables.' });
  const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim() : '';
  if (idea.length < 8 || idea.length > 1800) return res.status(400).json({ error: 'Enter a story idea between 8 and 1,800 characters.' });
  const platform = String(req.body?.platform || 'tiktok').slice(0, 30);
  const format = String(req.body?.format || '9:16').slice(0, 10);
  const system = 'You are the lead anime screenwriter and storyboard director for Anime Reel Studio. Expand the user idea into a coherent cinematic anime story, then return exactly 10 storyboard scenes. Preserve one consistent protagonist and character designs, clear cause-and-effect, emotional progression, rising action, a turning point, climax and satisfying ending. Return only valid JSON, no markdown, in this exact shape: {"scenes":[{"caption":"short visual caption, max 110 characters","speech":"one or two natural spoken sentences, 8–22 words, narrator or character dialogue, no stage directions","background":"sakura|neon|night|storm","effect":"petals|sparkles|speed|rain|none","expression":"happy|smug|sad|shock","camera":"zoom|pan|shake|still","duration":6}]}. Use durations from 5 to 8 seconds. Make each scene visually distinct and suitable for anime keyframe generation.';
  try {
    // Discover models available to this NVIDIA API key. Do not pin the app to retired model IDs.
    const catalogResponse = await fetch('https://integrate.api.nvidia.com/v1/models', {
      headers: { Authorization: 'Bearer ' + key }
    });
    if (!catalogResponse.ok) {
      const detail = await catalogResponse.text();
      return res.status(502).json({ error: ('Could not read NVIDIA model catalog: ' + detail).slice(0, 280), provider: 'NVIDIA NIM' });
    }
    const catalog = await catalogResponse.json();
    const availableModels = Array.isArray(catalog.data) ? catalog.data.map(item => item.id) : [];
    const preferredModels = ['openai/gpt-oss-20b', 'meta/llama-3.2-11b-vision-instruct'];
    const selectedModel = preferredModels.find(model => availableModels.includes(model));
    if (!selectedModel) {
      console.error('No supported story model found in NVIDIA catalog. Available model IDs:', availableModels);
      return res.status(503).json({ error: 'Your NVIDIA API key does not currently list a supported story-generation model. Check NVIDIA API Catalog access for GPT-OSS 20B, then retry.', provider: 'NVIDIA NIM' });
    }
    const upstream = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        temperature: 0.8,
        max_tokens: 5000,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: 'Original anime idea: ' + idea + '\nTarget platform: ' + platform + ', aspect ratio: ' + format + '. Create the complete 10-scene cinematic storyboard.' }
        ]
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const detail = data?.detail || data?.error?.message || data?.message || 'NVIDIA story generation failed. Check NVIDIA model access and API quota.';
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: String(detail).slice(0, 300), provider: 'NVIDIA NIM' });
    }
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ error: 'NVIDIA returned an empty storyboard.', provider: 'NVIDIA NIM' });
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.scenes) || !parsed.scenes.length) return res.status(502).json({ error: 'NVIDIA response did not contain a scenes list.' });
    const allowed = {
      background: ['sakura','neon','night','storm'],
      effect: ['petals','sparkles','speed','rain','none'],
      expression: ['happy','smug','sad','shock'],
      camera: ['zoom','pan','shake','still']
    };
    const scenes = parsed.scenes.slice(0, 10).map((s, i) => ({
      caption: String(s.caption || 'A cinematic anime moment').slice(0, 110),
      speech: String(s.speech || '').slice(0, 500),
      background: allowed.background.includes(s.background) ? s.background : ['sakura','night','storm','neon'][i % 4],
      effect: allowed.effect.includes(s.effect) ? s.effect : 'none',
      expression: allowed.expression.includes(s.expression) ? s.expression : 'shock',
      camera: allowed.camera.includes(s.camera) ? s.camera : 'zoom',
      duration: Math.min(8, Math.max(5, Number(s.duration) || 6))
    }));
    return res.status(200).json({ scenes, providers: { story: 'NVIDIA NIM (' + selectedModel + ')' } });
  } catch (error) {
    console.error('Anime Reel NVIDIA story generation error:', error);
    return res.status(502).json({ error: String(error.message || 'NVIDIA story generation failed').slice(0, 240), provider: 'NVIDIA NIM' });
  }
};
