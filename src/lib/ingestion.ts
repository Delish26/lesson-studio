import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import YAML from "yaml";

export type ApprovalState = "pending" | "approved" | "rejected";

export type VocabCandidate = {
  id: string;
  type: "vocab";
  status: "candidate";
  approval: ApprovalState;
  scramble: string;
  candidate_word: string;
  approved_word: string | null;
  confidence: number;
  selected_for_v1: boolean;
  definition: string;
  context_sentence: string;
  conversation_question: string;
  source_lesson: string;
  source_series: string;
  source_slide: number | null;
  source_line: number;
  rights_status: "unknown" | "generated" | "cleared";
  classroom_ok: boolean;
  distribution_ok: boolean;
};

export type IdiomCandidate = {
  id: string;
  type: "idiom";
  status: "candidate";
  approval: ApprovalState;
  idiom: string;
  prompt: string;
  missing_word: string;
  definition: string;
  confidence: number;
  source_lesson: string;
  source_series: string;
  source_slide: number | null;
  rights_status: "unknown" | "generated" | "cleared";
  classroom_ok: boolean;
  distribution_ok: boolean;
};

export type IdiomSetCandidate = {
  id: string;
  type: "idiom_set";
  status: "candidate";
  approval: ApprovalState;
  title: string;
  source_lesson: string;
  source_series: string;
  word_bank: string[];
  items: IdiomCandidate[];
};

export type IngestionBatch = {
  batch_id: string;
  generated_at: string;
  reviewed_at?: string;
  parser: {
    name: string;
    mode: string;
  };
  source: {
    path: string;
    title: string;
    source: string;
    google_drive_id: string;
    created: string;
    modified: string;
  };
  summary: {
    vocab_candidates: number;
    vocab_selected_for_v1: number;
    idiom_sets: number;
    idiom_candidates: number;
  };
  vocab_cards: VocabCandidate[];
  idiom_sets: IdiomSetCandidate[];
};

export function loadDecisionsBatch(): IngestionBatch {
  const batchPath = path.join(process.cwd(), "data", "ingestion", "decisions-candidates.yaml");
  return YAML.parse(readFileSync(batchPath, "utf8")) as IngestionBatch;
}

export function loadDecisionsReviewBatch(): IngestionBatch {
  const reviewedPath = path.join(process.cwd(), "data", "ingestion", "decisions-reviewed.yaml");
  if (existsSync(reviewedPath)) {
    return YAML.parse(readFileSync(reviewedPath, "utf8")) as IngestionBatch;
  }

  return loadDecisionsBatch();
}
