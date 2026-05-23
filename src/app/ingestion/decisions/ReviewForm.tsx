"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ApprovalState, IdiomSetCandidate, IngestionBatch, VocabCandidate } from "@/lib/ingestion";
import styles from "./review.module.css";

type SaveState = "idle" | "saving" | "saved" | "error";

function cloneBatch(batch: IngestionBatch): IngestionBatch {
  return JSON.parse(JSON.stringify(batch)) as IngestionBatch;
}

function updateApproval(value: string): ApprovalState {
  if (value === "approved" || value === "rejected") return value;
  return "pending";
}

export function ReviewForm({ initialBatch }: { initialBatch: IngestionBatch }) {
  const [batch, setBatch] = useState<IngestionBatch>(() => cloneBatch(initialBatch));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string>("");

  const selectedCount = useMemo(
    () => batch.vocab_cards.filter((card) => card.selected_for_v1).length,
    [batch.vocab_cards],
  );
  const approvedCount = useMemo(
    () =>
      batch.vocab_cards.filter((card) => card.approval === "approved").length +
      batch.idiom_sets.flatMap((set) => set.items).filter((item) => item.approval === "approved")
        .length,
    [batch.idiom_sets, batch.vocab_cards],
  );

  function updateVocab(id: string, updates: Partial<VocabCandidate>) {
    setBatch((current) => ({
      ...current,
      vocab_cards: current.vocab_cards.map((card) =>
        card.id === id ? { ...card, ...updates } : card,
      ),
    }));
  }

  function updateIdiomSet(id: string, updates: Partial<IdiomSetCandidate>) {
    setBatch((current) => ({
      ...current,
      idiom_sets: current.idiom_sets.map((set) =>
        set.id === id ? { ...set, ...updates } : set,
      ),
    }));
  }

  function updateIdiom(setId: string, itemId: string, updates: Partial<IdiomSetCandidate["items"][number]>) {
    setBatch((current) => ({
      ...current,
      idiom_sets: current.idiom_sets.map((set) =>
        set.id === setId
          ? {
              ...set,
              items: set.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item,
              ),
              word_bank: set.items
                .map((item) => (item.id === itemId ? updates.missing_word ?? item.missing_word : item.missing_word))
                .filter(Boolean),
            }
          : set,
      ),
    }));
  }

  async function saveReview() {
    setSaveState("saving");
    setError("");

    const response = await fetch("/api/ingestion/decisions/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(batch),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Could not save review.");
      setSaveState("error");
      return;
    }

    setSaveState("saved");
  }

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <div>
          <Link href="/" className={styles.backLink}>
            Back to dashboard
          </Link>
          <p className={styles.kicker}>Editable review</p>
          <h1>{batch.source.title}</h1>
          <p className={styles.sourceLine}>{batch.parser.name}</p>
        </div>
        <div className={styles.saveBox}>
          <button onClick={saveReview} disabled={saveState === "saving"}>
            {saveState === "saving" ? "Saving..." : "Save Review"}
          </button>
          <span aria-live="polite">
            {saveState === "saved"
              ? "Saved to data/ingestion/decisions-reviewed.yaml"
              : saveState === "error"
                ? error
                : "Raw extraction remains unchanged"}
          </span>
        </div>
      </header>

      <section className={styles.summaryGrid} aria-label="Review summary">
        <div>
          <strong>{batch.vocab_cards.length}</strong>
          <span>vocab candidates</span>
        </div>
        <div>
          <strong>{selectedCount}</strong>
          <span>selected for v1</span>
        </div>
        <div>
          <strong>{batch.idiom_sets[0]?.items.length ?? 0}</strong>
          <span>idiom candidates</span>
        </div>
        <div>
          <strong>{approvedCount}</strong>
          <span>approved items</span>
        </div>
      </section>

      <section className={styles.reviewGrid}>
        <section className={styles.panel} aria-labelledby="vocab-heading">
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.kicker}>Card-level approval</p>
              <h2 id="vocab-heading">Vocab Candidates</h2>
            </div>
          </div>

          <div className={styles.cardStack}>
            {batch.vocab_cards.map((card) => (
              <article className={card.selected_for_v1 ? styles.cardSelected : styles.card} key={card.id}>
                <div className={styles.cardTop}>
                  <label className={styles.checkboxLabel}>
                    <input
                      checked={card.selected_for_v1}
                      type="checkbox"
                      onChange={(event) =>
                        updateVocab(card.id, { selected_for_v1: event.currentTarget.checked })
                      }
                    />
                    Selected for v1
                  </label>
                  <span>{Math.round(card.confidence * 100)}%</span>
                </div>

                <div className={styles.fieldGrid}>
                  <label>
                    Scramble
                    <input
                      value={card.scramble}
                      onChange={(event) => updateVocab(card.id, { scramble: event.target.value })}
                    />
                  </label>
                  <label>
                    Candidate word
                    <input
                      value={card.candidate_word}
                      onChange={(event) =>
                        updateVocab(card.id, { candidate_word: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    Approval
                    <select
                      value={card.approval}
                      onChange={(event) =>
                        updateVocab(card.id, { approval: updateApproval(event.target.value) })
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label>
                    Approved word
                    <input
                      value={card.approved_word ?? ""}
                      onChange={(event) =>
                        updateVocab(card.id, { approved_word: event.target.value || null })
                      }
                    />
                  </label>
                </div>

                <label className={styles.wideField}>
                  Definition
                  <textarea
                    value={card.definition}
                    onChange={(event) => updateVocab(card.id, { definition: event.target.value })}
                    rows={2}
                  />
                </label>
                <label className={styles.wideField}>
                  Context sentence
                  <textarea
                    value={card.context_sentence}
                    onChange={(event) =>
                      updateVocab(card.id, { context_sentence: event.target.value })
                    }
                    rows={2}
                  />
                </label>
                <label className={styles.wideField}>
                  Conversation question
                  <textarea
                    value={card.conversation_question}
                    onChange={(event) =>
                      updateVocab(card.id, { conversation_question: event.target.value })
                    }
                    rows={2}
                  />
                </label>

                <dl className={styles.provenance}>
                  <div>
                    <dt>Source</dt>
                    <dd>{card.source_lesson}</dd>
                  </div>
                  <div>
                    <dt>Line</dt>
                    <dd>{card.source_line}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="idiom-heading">
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.kicker}>Grouped slide approval</p>
              <h2 id="idiom-heading">Idiom Set</h2>
            </div>
          </div>

          {batch.idiom_sets.map((set) => (
            <div className={styles.idiomSet} key={set.id}>
              <div className={styles.fieldGrid}>
                <label>
                  Set title
                  <input
                    value={set.title}
                    onChange={(event) => updateIdiomSet(set.id, { title: event.target.value })}
                  />
                </label>
                <label>
                  Approval
                  <select
                    value={set.approval}
                    onChange={(event) =>
                      updateIdiomSet(set.id, { approval: updateApproval(event.target.value) })
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </label>
              </div>

              <div className={styles.wordBank}>
                <span>Word bank</span>
                <strong>{set.word_bank.join(" | ")}</strong>
              </div>

              <div className={styles.idiomRows}>
                {set.items.map((item) => (
                  <article className={styles.idiomRow} key={item.id}>
                    <div className={styles.fieldGrid}>
                      <label>
                        Prompt
                        <input
                          value={item.prompt}
                          onChange={(event) =>
                            updateIdiom(set.id, item.id, { prompt: event.target.value })
                          }
                        />
                      </label>
                      <label>
                        Missing word
                        <input
                          value={item.missing_word}
                          onChange={(event) =>
                            updateIdiom(set.id, item.id, { missing_word: event.target.value })
                          }
                        />
                      </label>
                      <label>
                        Full idiom
                        <input
                          value={item.idiom}
                          onChange={(event) =>
                            updateIdiom(set.id, item.id, { idiom: event.target.value })
                          }
                        />
                      </label>
                      <label>
                        Approval
                        <select
                          value={item.approval}
                          onChange={(event) =>
                            updateIdiom(set.id, item.id, {
                              approval: updateApproval(event.target.value),
                            })
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </label>
                    </div>
                    <label className={styles.wideField}>
                      Definition
                      <textarea
                        value={item.definition}
                        onChange={(event) =>
                          updateIdiom(set.id, item.id, { definition: event.target.value })
                        }
                        rows={2}
                      />
                    </label>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </section>
    </main>
  );
}
