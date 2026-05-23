# Domain Language

This document captures the shared vocabulary for Lesson Studio. Use these terms consistently in
code, data files, UI labels, and future planning.

## Purpose

Lesson Studio is a local tool for turning an ESL teacher's existing classroom presentations into a
reusable teaching-card library, then using that library to generate future presentation decks.

The source archive is treated as read-only. The app creates derived candidate batches, reviewed
batches, approved libraries, lesson specs, and later exported PPTX files.

## Core Concepts

### Teaching Card

The smallest reusable teaching unit. A teaching card is smaller than a slide and smaller than a
lesson. It captures one teachable item plus the fields needed to use it in class.

Current card types:

- `vocab` - scrambled word, answer word, definition, context sentence, conversation question.
- `idiom` - full idiom, gap-match prompt, missing word, learner-friendly definition.

### Vocab Card

A teaching card for vocabulary discovery.

Required before generation:

- `scramble`
- `candidate_word` or `approved_word`
- `definition`
- provenance fields such as `source_lesson` and `source_line`

Preferred before generation:

- `context_sentence`
- `conversation_question`

### Idiom Card

A reusable individual idiom. Idiom cards are stored individually for search/reuse, but the default
deck format presents five idioms together as one gap-match slide.

### Idiom Set

A curated group of idiom cards intended to appear together on one `idiom_gap_match` slide.

An idiom set includes:

- five idiom items by default
- one missing keyword per idiom
- a word bank built from the missing keywords

### Lesson Spec

A reviewable intermediate lesson plan used before PPTX generation. It should contain full
card-level content, not just slide titles.

Current default lesson shape:

- title
- warm-up image question
- seven vocab cards
- one idiom gap-match slide containing five idioms
- three teacher-fill blank slides
- review slide
- final reflection

### Teacher Blank Slide

A lightly scaffolded blank slide for the teacher to fill during the live lesson. It should not be
treated as generated content.

## Source And Derived Data

### Source Archive

Read-only exported classroom material. In the prototype, only the Decisions markdown fixture is
copied into this repo under `content/`.

The broader archive may contain private or copyrighted images and should not be pushed to GitHub
without an explicit sharing policy.

### Candidate Batch

Raw parser output from a source lesson. It is reproducible and should not be edited manually.

Current path:

```text
data/ingestion/decisions-candidates.yaml
```

### Reviewed Batch

Human-edited review output. It preserves all rows, including pending/rejected rows.

Current path:

```text
data/ingestion/decisions-reviewed.yaml
```

### Approved Library

Future target files for reusable approved content:

```text
data/cards/cards.jsonl
data/idiom-sets/idiom-sets.jsonl
```

These do not exist yet. The next milestone should promote approved rows from reviewed YAML into
these libraries.

## Approval Lifecycle

Candidate rows move through this lifecycle:

```text
raw_extract -> candidate -> approved | rejected | pending
```

Longer-term rule trust:

```text
candidate -> approved -> trusted_rule -> usable_in_generation
```

Approval is batch-first in the UI but card-level in data. A lesson batch can be reviewed as a whole,
while individual cards and idiom items can be approved, edited, or rejected.

## Usage Modes

### Classroom Private

Existing images may be used for private online classroom teaching unless explicitly blocked.

### Distributable

Only cleared or generated images may be used. If a lesson uses unsafe/unknown images, the app should
stop and ask for replacement approval before export.

## Image Policy

Images should eventually be copied into a managed asset library rather than linked directly from the
source archive.

Planned asset metadata:

- `asset_id`
- `source_path`
- `managed_path`
- `rights_status`
- `classroom_ok`
- `distribution_ok`
- `source_lesson`
- `source_slide`
- generated prompt metadata for AI-created replacements

## Current Prototype Scope

Implemented:

- Next.js local app.
- Decisions markdown fixture inside `content/`.
- Rule-based Decisions ingestion script.
- Candidate YAML output.
- Editable review route at `/ingestion/decisions`.
- Save Review API that writes `decisions-reviewed.yaml`.
- Dashboard at `/`.

Not implemented yet:

- Promotion to approved JSONL libraries.
- Real PPTX generation.
- Image ingestion/asset management.
- Student lesson history and spaced review.
- GitHub push, because GitHub CLI authentication is not complete.
