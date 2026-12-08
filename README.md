# Anime Reel Studio

A responsive anime reel creator with AI story-to-scenes generation, animated canvas preview, scene editing and browser-based WebM export.

## Enable AI on Vercel
1. Open the Vercel project connected to this repository.
2. Go to **Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with your OpenAI API key. Keep it server-side; never add it to the HTML or use a `NEXT_PUBLIC_` prefix.
4. Enable it for Production and Preview, save, then redeploy.
5. Enter a story idea on the website and choose **Create story scenes**.

The browser calls `/api/generate`; the Vercel serverless function calls OpenAI using the secret environment variable. The key is never sent to the browser.

## Features
- AI-generated five-scene anime story outlines, captions and visual direction.
- TikTok, Reels, Shorts, square, Facebook 4:5 and YouTube 16:9 formats.
- Scene editor for captions, backgrounds, effects, expressions, camera movement and duration.
- Character colour customizer and animated canvas preview.
- Timeline playback, seeking, add/delete scenes, project JSON save/load.
- Browser-based WebM export using MediaRecorder.
- Local template fallback if the AI endpoint is unavailable.

## Limitations
AI generation requires a valid OpenAI API key and a deployment supporting Vercel serverless functions. The visual preview is currently a stylized canvas animation, not generated anime footage. Export currently produces WebM; AI-generated character images/video and MP4 export are future upgrades.
