# Fluent Daily Coach

A free personal communication learning website and responsive web app.

## Run locally

`npm ci`
`npm run dev`

Open http://localhost:3000. For a static production preview, run `npm run build` then `python3 -m http.server 3000 --directory out` with the dev server stopped.

## Content

21 curated lessons across seven categories and 15 vocabulary expressions. Lessons reference the seven English communication PDFs where verified; additional email, meeting and IT exercises are original supplementary teaching material. The resource extraction script reads the original files without modifying them:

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

Create a personal GitHub repository, initialize git in this application directory, review tracked files, commit and push to that repository. Do not add original PDFs or private extraction artifacts. Import the repository into Vercel, select Next.js, use npm ci and npm run build, and select the Hobby plan if eligible. No environment variables or backend services are required. Vercel Hobby is subject to personal/noncommercial eligibility and usage limits: https://vercel.com/docs/plans/hobby.

## Data and browser support

Learning data is stored in IndexedDB and theme preferences in localStorage. Use Settings to export records before changing devices or clearing browser data. Natural narration uses locally generated Kokoro MP3 files. Browser-local voices and the eSpeak NG (Spellophone) engine are available as alternatives; no external speech service is selected. Audio playback speed and progress use browser media controls. The speaking exercise can record a clip with microphone permission; the clip is kept in memory for the current practice session and is not uploaded or persisted. The web app manifest enables install options on supporting browsers; offline caching is not included. The writing tool uses explicit text rules, not AI.

## Verification

Run npm run lint, npm run typecheck, npm run build and npm test (with the dev server running on port 3000 and Chrome installed).

## Audio generation

Kokoro is open-source, Apache-2.0: https://github.com/hexgrad/kokoro. Pre-generated narration is served from public/neural/; the model is not shipped to browsers or Vercel. For new lessons, run `python3 scripts/prepare-neural-model.py` (downloads and verifies model weights locally), then `npm run generate-audio`. The generator uses development-only dependencies and does not contact speech APIs. The lightweight eSpeak fallback is sourced from https://github.com/Spelling-Creator/spellophone (GPL-3.0-or-later); assets are copied locally by predev and prebuild.
