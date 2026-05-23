import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import YAML from "yaml";
import type { IngestionBatch } from "@/lib/ingestion";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidReviewBatch(value: unknown): value is IngestionBatch {
  if (!isObject(value)) return false;

  return (
    value.batch_id === "decisions-candidates" &&
    Array.isArray(value.vocab_cards) &&
    Array.isArray(value.idiom_sets) &&
    isObject(value.source) &&
    isObject(value.summary)
  );
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as unknown;

  if (!isValidReviewBatch(body)) {
    return NextResponse.json({ error: "Invalid Decisions review payload." }, { status: 400 });
  }

  const reviewedBatch: IngestionBatch = {
    ...body,
    reviewed_at: new Date().toISOString(),
  };

  const outputPath = path.join(process.cwd(), "data", "ingestion", "decisions-reviewed.yaml");

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, YAML.stringify(reviewedBatch, { lineWidth: 100 }), "utf8");

  return NextResponse.json({
    ok: true,
    path: outputPath,
  });
}
