# Anime Reel Studio

A responsive, browser-based anime reel maker. The app is a self-contained static website: no build step, package installation, or API key is required.

## Run locally
Open `index.html` in a modern browser (Chrome or Edge recommended).

## Features
- Social video formats: TikTok, Instagram Reels, YouTube Shorts, square feed, Facebook 4:5, and YouTube 16:9.
- Four-scene story outline generator based on a user's prompt (local templates; not cloud AI).
- Scene editor for captions, background, effects, expression, camera movement, and duration.
- Character colour customizer and animated canvas preview.
- Timeline playback, seek, add/delete scenes, and project JSON save/load.
- Browser-based WebM video export using MediaRecorder.

## Important limitations
Story outlines are generated from built-in templates. The app does not currently call an AI model or generate photorealistic anime footage. Video export depends on browser MediaRecorder support and produces WebM.

## GitHub Pages
In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. GitHub Pages will publish the site from this repository.
