import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

const repoRoot = path.resolve(import.meta.dirname, "..");
const sourcePath = path.resolve(
  repoRoot,
  "content",
  "google-slides-markdown",
  "2026 Speaking Lesson Topics- Decisions.md",
);
const outputPath = path.resolve(repoRoot, "data", "ingestion", "decisions-candidates.yaml");

const wordMap = new Map([
  ["cckhe", { word: "check", confidence: 0.98, selected: false }],
  ["asssse", { word: "assess", confidence: 0.98, selected: true }],
  ["tnkhi", { word: "think", confidence: 0.98, selected: false }],
  ["cderonsi", { word: "consider", confidence: 0.98, selected: true }],
  ["rnka", { word: "rank", confidence: 0.98, selected: false }],
  ["piseriorit", { word: "prioritise", confidence: 0.96, selected: true }],
  ["csehoo", { word: "choose", confidence: 0.98, selected: false }],
  ["sectel", { word: "select", confidence: 0.98, selected: true }],
  ["elainxp", { word: "explain", confidence: 0.98, selected: false }],
  ["jifyust", { word: "justify", confidence: 0.98, selected: true }],
  ["aeptcc", { word: "accept", confidence: 0.98, selected: false }],
  ["arovepp", { word: "approve", confidence: 0.98, selected: true }],
  ["ruseef", { word: "refuse", confidence: 0.98, selected: false }],
  ["rectej", { word: "reject", confidence: 0.98, selected: true }],
]);

const idiomDefinitions = new Map([
  ["go back to the drawing board", "start planning again, because the first idea didn't work"],
  ["rule something out", "decide that an option will not be used"],
  ["weigh your options", "think carefully about different choices"],
  ["green-light something", "give permission for something to start"],
  ["sit on the fence", "not choose between two sides or options"],
]);

const missingWordMap = new Map([
  ["weigh your options", { prompt: "weigh your _____", missingWord: "options" }],
  ["sit on the fence", { prompt: "sit on the _____", missingWord: "fence" }],
  ["green-light something", { prompt: "green-_____ something", missingWord: "light" }],
  ["rule something out", { prompt: "_____ something out", missingWord: "rule" }],
  [
    "go back to the drawing board",
    { prompt: "go back to the _____ board", missingWord: "drawing" },
  ],
]);

function cleanDefinition(value) {
  return value.replace(/\s+/g, " ").trim();
}

function slug(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseMetadata(lines) {
  const title = lines[0]?.replace(/^\uFEFF?#+\s*/, "").trim() ?? "Untitled";
  const metadata = { title };

  for (const line of lines) {
    const source = line.match(/^- Source:\s*(.+)$/);
    const driveId = line.match(/^- Google Drive ID:\s*(.+)$/);
    const created = line.match(/^- Created:\s*(.+)$/);
    const modified = line.match(/^- Modified:\s*(.+)$/);

    if (source) metadata.source = source[1].trim();
    if (driveId) metadata.google_drive_id = driveId[1].trim();
    if (created) metadata.created = created[1].trim();
    if (modified) metadata.modified = modified[1].trim();
  }

  return metadata;
}

function extractVocab(lines, sourceLesson) {
  const cards = [];

  for (let index = 0; index < lines.length - 1; index += 1) {
    const match = lines[index].trim().match(/^([a-z]{4,12})\s*-\s*$/i);
    if (!match) continue;

    const scramble = match[1].toLowerCase();
    const definition = cleanDefinition(lines[index + 1] ?? "");
    const inference = wordMap.get(scramble);

    if (!definition || !inference) continue;

    cards.push({
      id: `decisions-vocab-${slug(inference.word)}`,
      type: "vocab",
      status: "candidate",
      approval: "pending",
      scramble,
      candidate_word: inference.word,
      approved_word: null,
      confidence: inference.confidence,
      selected_for_v1: inference.selected,
      definition,
      context_sentence: "",
      conversation_question: "",
      source_lesson: sourceLesson,
      source_series: "Speaking Lesson Topics",
      source_slide: null,
      source_line: index + 1,
      rights_status: "unknown",
      classroom_ok: true,
      distribution_ok: false,
    });
  }

  return cards;
}

function extractIdioms(lines, sourceLesson) {
  const idiomStart = lines.findIndex((line) => line.trim() === "weigh your options");
  const matchStart = lines.findIndex((line) => line.trim().toLowerCase() === "idiom match");
  const idiomLines = lines
    .slice(idiomStart, matchStart)
    .map((line) => line.trim())
    .filter(Boolean);

  const items = idiomLines.map((idiom) => {
    const gap = missingWordMap.get(idiom);

    return {
      id: `decisions-idiom-${slug(idiom)}`,
      type: "idiom",
      status: "candidate",
      approval: "pending",
      idiom,
      prompt: gap?.prompt ?? idiom,
      missing_word: gap?.missingWord ?? "",
      definition: idiomDefinitions.get(idiom) ?? "",
      confidence: gap && idiomDefinitions.has(idiom) ? 0.98 : 0.72,
      source_lesson: sourceLesson,
      source_series: "Speaking Lesson Topics",
      source_slide: null,
      rights_status: "unknown",
      classroom_ok: true,
      distribution_ok: false,
    };
  });

  return {
    id: "decisions-idiom-set",
    type: "idiom_set",
    status: "candidate",
    approval: "pending",
    title: "Decision idioms",
    source_lesson: sourceLesson,
    source_series: "Speaking Lesson Topics",
    word_bank: items.map((item) => item.missing_word),
    items,
  };
}

const source = await readFile(sourcePath, "utf8");
const lines = source.split(/\r?\n/);
const metadata = parseMetadata(lines);
const vocabCards = extractVocab(lines, metadata.title);
const idiomSet = extractIdioms(lines, metadata.title);

const batch = {
  batch_id: "decisions-candidates",
  generated_at: new Date().toISOString(),
  parser: {
    name: "decisions-google-slides-markdown-v1",
    mode: "rule_based_with_explicit_word_inference",
  },
  source: {
    path: sourcePath,
    ...metadata,
  },
  summary: {
    vocab_candidates: vocabCards.length,
    vocab_selected_for_v1: vocabCards.filter((card) => card.selected_for_v1).length,
    idiom_sets: 1,
    idiom_candidates: idiomSet.items.length,
  },
  vocab_cards: vocabCards,
  idiom_sets: [idiomSet],
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, YAML.stringify(batch, { lineWidth: 100 }), "utf8");

console.log(`Wrote ${outputPath}`);
console.log(
  `Extracted ${batch.summary.vocab_candidates} vocab candidates and ${batch.summary.idiom_candidates} idioms.`,
);
