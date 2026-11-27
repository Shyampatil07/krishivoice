# KrishiVoice

A voice-first agricultural guidance prototype for farmers in India. It supports Marathi, Hindi and English through browser speech recognition and speech synthesis, with a text fallback.

## What works
- Select Marathi (`mr-IN`), Hindi (`hi-IN`) or Indian English (`en-IN`).
- Tap the microphone to speak; recognized text appears for review.
- Ask a crop-care question and receive a sample answer read aloud.
- Try quick prompts for tomato yellowing, possible pests and irrigation.
- Repeat spoken answers, clear the conversation, or type if speech recognition is unavailable.
- No API keys, database, account or backend required.

## Important prototype limits
This is a demo, not an agricultural diagnostic service. The sample knowledge base is intentionally small and does not replace local expert advice. It does not fetch live weather, mandi prices or government scheme data. Browser speech recognition support varies; Chrome/Edge generally provide the best experience. Microphone access requires localhost or HTTPS. Speech recognition may send audio to the browser vendor's speech service depending on browser implementation. Do not enter personal or sensitive information.

## Run locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Build for production
```bash
npm run build
npm run preview
```

## Run with Docker (one command)
Requires Docker with Compose.

```bash
docker compose up --build
```
Open http://localhost:8080. Stop with `Ctrl+C`, or run `docker compose down`.

## GitHub publishing
1. Create a **public** repository named `krishivoice`.
2. In this project folder, run:

```bash
git init
git add .
git commit -m "Build KrishiVoice voice-first prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/krishivoice.git
git push -u origin main
```

3. Replace `YOUR-USERNAME` with your GitHub username.
4. Verify the repository is public and the README, Dockerfile and docker-compose.yml are visible.
5. Test a fresh clone using `docker compose up --build`.

## Deployment
For a simple public demo, deploy the Vite app to a static host such as Netlify or Vercel using:
- Build command: `npm run build`
- Publish/output directory: `dist`

Use HTTPS so microphone access is allowed. Test speech recognition on the deployed URL and keep the text fallback visible.

## Suggested evaluation test
1. Select Marathi.
2. Tap the microphone and say: "टोमॅटोची पाने पिवळी पडत आहेत, काय करू?"
3. Confirm the transcript is captured.
4. Confirm the assistant answer appears in Marathi and is spoken aloud.
5. Tap "Listen again".
6. Switch to Hindi and ask a question.
7. Deny microphone permission or test a browser without speech recognition; verify that the text fallback still works.

See `docs/DEMO_SCRIPT.md` and `docs/PITCH_DECK_CONTENT.md`.
