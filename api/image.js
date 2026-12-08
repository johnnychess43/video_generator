// Generates a scene-specific anime keyframe with NVIDIA FLUX. The API key stays server-side.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.NVIDIA_FLUX_KEY || process.env.NVIDIA_API_KEY;
  if (!key) return res.status(503).json({ error: 'NVIDIA_FLUX_KEY (or NVIDIA_API_KEY fallback) is missing in Vercel Environment Variables. Add it and redeploy.' });
  const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 500) : '';
  const visual = typeof req.body?.visualDescription === 'string' ? req.body.visualDescription.trim().slice(0, 700) : '';
  const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim().slice(0, 500) : '';
  const shot = String(req.body?.shotType || 'wide').slice(0, 30);
  const sceneNumber = Math.max(1, Math.min(20, Number(req.body?.sceneNumber) || 1));
  const totalScenes = Math.max(1, Math.min(20, Number(req.body?.totalScenes) || 10));
  const format = String(req.body?.format || '9:16');
  if (!caption) return res.status(400).json({ error: 'This scene has no caption yet.' });
  const ratio = format === '16:9' ? [1344,768] : format === '1:1' ? [1024,1024] : format === '4:5' ? [896,1120] : [768,1344];
  const prompt = 'Create ONE polished original Japanese anime film keyframe for scene ' + sceneNumber + ' of ' + totalScenes + '. High-end 2D hand-drawn anime feature-film illustration, detailed cinematic environment, expressive storytelling, deliberate composition, atmospheric lighting, rich color grading, crisp line art. STORY CONTEXT: ' + idea + '. SCENE CAPTION: ' + caption + '. EXACT VISUAL DIRECTION: ' + (visual || caption) + '. SHOT TYPE: ' + shot + '. IMPORTANT: depict the exact scene direction, not a generic character portrait. Vary framing and subjects naturally: use environmental establishing shots, wide shots, objects, architecture, action choreography, supporting characters, antagonists, and close-ups only when the scene calls for them. Do not force the main hero into every image. If a recurring character is present, preserve their appearance; if the scene describes a location or object without a character, show that location or object as the main subject. The scene must look visually different from other moments in the story. No subtitles, no text, no logos, no watermark.';
  try {
    const upstream = await fetch('https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ prompt, mode: 'base', cfg_scale: 5, width: ratio[0], height: ratio[1], seed: 0, steps: 30 })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status === 429 ? 429 : 502).json({ error: (data?.detail?.[0]?.msg || data?.detail || data?.message || 'NVIDIA image generation failed. Check model access and API quota.').toString().slice(0, 240) });
    const base64 = data?.artifacts?.[0]?.base64;
    if (!base64) return res.status(502).json({ error: 'NVIDIA returned no image. Check the model response and API access.' });
    return res.status(200).json({ image: 'data:image/jpeg;base64,' + base64, provider: 'NVIDIA FLUX.1-dev', sceneNumber });
  } catch (error) {
    console.error('NVIDIA image generation error:', error);
    return res.status(502).json({ error: 'Could not reach NVIDIA image generation. Please try again.' });
  }
};
