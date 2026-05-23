# Lesson Studio

Local ESL lesson planning and deck-generation workspace.

The current prototype focuses on one vertical slice:

- ingest the Decisions source markdown
- extract vocab and idiom candidates
- review/edit candidates in a browser
- save a reviewed YAML batch separately from raw parser output

## Requirements

- Node.js 20 or newer
- npm

## Setup

```powershell
npm install
npm run ingest:decisions
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open `http://127.0.0.1:3000`.

## Key Routes

- `/` - dashboard and lesson-shape preview
- `/ingestion/decisions` - editable review screen for the Decisions candidate batch

## Data Flow

```text
content/google-slides-markdown/2026 Speaking Lesson Topics- Decisions.md
-> npm run ingest:decisions
-> data/ingestion/decisions-candidates.yaml
-> /ingestion/decisions Save Review
-> data/ingestion/decisions-reviewed.yaml
```

The raw parser output is reproducible and should not be edited by hand. Human edits are saved to
`data/ingestion/decisions-reviewed.yaml`.

## Verification

```powershell
npm run lint
npm run build
```

## Notes

This repository intentionally includes only the small Decisions markdown fixture required by the
prototype. The broader classroom image/content archive may contain private or copyrighted material
and should stay out of GitHub until there is an explicit sharing policy.
