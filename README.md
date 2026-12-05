# Fluent Daily Coach

A free personal communication learning website and responsive web app.

## Run locally

`npm ci`
`npm run dev`

Open http://localhost:3000. For a static production preview, run `npm run build` then `python3 -m http.server 3000 --directory out` with the dev server stopped.

## Content

35 curated lessons across seven categories and 48 vocabulary expressions, including an ordered ten-lesson My Class Notes path from 11 handwritten photos. Lessons reference the eight English communication PDFs where verified; additional email, meeting and IT exercises are original supplementary teaching material. The resource extraction script reads the original files without modifying them:

`python3 scripts/extract-resources.py /home/bs01672/Downloads/Learning`

Requires Python and pdftotext. Raw extracts and inventory are saved privately under ignored codex-workspace/. One scanned PDF has negligible extracted text and needs OCR. Internal technical knowledge-base and raw document content are not distributed.

## Structure

- app/: statically generated routes and styling
- components/: learning interface, speech controls and UI primitives
- data/: curated educational content
- lib/: persistence, recommendations, analytics and writing rules
- scripts/: local resource extraction
- tests/: browser verification
- public/: web app manifest and icons

## Deployment

The app follows the DSE Trade Helper GitHub-to-Vercel deployment pattern.

1. Create a personal GitHub repository. Add it as the remote for this local repository and push the existing `main` branch only after reviewing the content.
2. In Vercel, import the GitHub repository. Choose the Hobby plan if eligible for personal, noncommercial use. The root is this repository; select the Other framework preset and Node.js 24.x. Fluent is a Next.js static export, so the deployment serves the generated HTML and assets rather than using the Next.js server adapter.
3. The checked-in `vercel.json` installs locked dependencies, runs lint, TypeScript and the production build, then publishes `out/` using the Other preset. Keep the output directory as `out`; the checked-in configuration overrides dashboard defaults. No environment variables, databases, API tokens or speech model downloads are needed.
4. Connect production to `main`. Vercel creates preview deployments for other branches and a production deployment for changes merged or pushed to `main`.
5. For future changes, create a branch and open a pull request. Wait for the GitHub Actions **Build and browser tests** check, inspect the Vercel preview, then merge to `main`. Require that check via GitHub branch protection where your repository plan supports it. Direct pushes may deploy before the GitHub browser suite finishes; use the reviewed PR flow to avoid that.
6. Check the deployed site: dashboard, lessons, listening, practice and storage. Roll back using Vercel's prior deployment if needed.

CI runs on pull requests to main, pushes to main, and manual workflow dispatch. It uses Node 24, npm ci, ESLint, TypeScript, static export, then Playwright against the built static site. No external deployment credentials are stored here.

Official references: https://vercel.com/docs/git/vercel-for-github and https://vercel.com/docs/plans/hobby. Hobby usage and personal/noncommercial eligibility limits apply. Keep original documents, model downloads, and private work notes outside the tracked/public content.

## Data and browser support

Learning data is stored in IndexedDB and theme preferences in localStorage. Use Settings to export records before changing devices or clearing browser data. Natural narration uses locally generated Kokoro MP3 files. Browser-local voices and the eSpeak NG (Spellophone) engine are available as alternatives; no external speech service is selected. Audio playback speed and progress use browser media controls. The speaking exercise can record a clip with microphone permission; the clip is kept in memory for the current practice session and is not uploaded or persisted. The web app manifest enables install options on supporting browsers; offline caching is not included. The writing tool uses explicit text rules, not AI.

## Verification

Run `npm run verify:build` and `npm test` with the dev server running on port 3000 and Chrome installed. For a production-output CI check locally, run `CI=true FLUENT_BROWSER_CHANNEL=chrome npm test` after building. GitHub Actions installs its own Chromium browser.

## Audio generation

Kokoro is open-source, Apache-2.0: https://github.com/hexgrad/kokoro. Pre-generated narration is served from public/neural/; the model is not shipped to browsers or Vercel. For new lessons, first run `ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci --prefix scripts/audio-generator` locally, then `python3 scripts/prepare-neural-model.py` (downloads and verifies model weights locally), and `npm run generate-audio`. The generator uses a separate local-only dependency manifest in scripts/audio-generator, never installed by Vercel or the deployment CI. It does not contact speech APIs. The lightweight eSpeak fallback is sourced from https://github.com/Spelling-Creator/spellophone (GPL-3.0-or-later); assets are copied locally by predev and prebuild.
