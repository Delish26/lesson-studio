import { loadDecisionsReviewBatch } from "@/lib/ingestion";
import { ReviewForm } from "./ReviewForm";

export default function DecisionsIngestionPage() {
  return <ReviewForm initialBatch={loadDecisionsReviewBatch()} />;
}
