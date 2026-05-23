import {
  BookOpen,
  Boxes,
  CheckCircle2,
  CircleDashed,
  FileText,
  Image as ImageIcon,
  Layers3,
  Library,
  MonitorPlay,
  Settings2,
  Sparkles,
} from "lucide-react";
import styles from "./page.module.css";
import { loadDecisionsBatch } from "@/lib/ingestion";
import { defaultLessonSpec, seedCards, students } from "@/lib/lessonModel";

const vocabCards = seedCards.filter((card) => card.type === "vocab");

const slideTypeLabels: Record<string, string> = {
  title: "Title",
  warmup_image_question: "Warm-up",
  vocab_card: "Vocab Card",
  idiom_gap_match: "Idiom Gap Match",
  teacher_blank: "Teacher Notes",
  match_review: "Review",
  final_reflection: "Reflection",
};

export default function Home() {
  const ingestionBatch = loadDecisionsBatch();
  const selectedStudent = students.find((student) => student.id === defaultLessonSpec.studentId);

  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <BookOpen size={22} aria-hidden="true" />
          </div>
          <div>
            <h1>Lesson Studio</h1>
            <p>Local classroom deck builder</p>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Workspace">
          <a className={styles.navItemActive} href="#builder">
            <Layers3 size={18} aria-hidden="true" />
            Builder
          </a>
          <a className={styles.navItem} href="#cards">
            <Library size={18} aria-hidden="true" />
            Cards
          </a>
          <a className={styles.navItem} href="/ingestion/decisions">
            <CircleDashed size={18} aria-hidden="true" />
            Approval
          </a>
          <a className={styles.navItem} href="#spec">
            <FileText size={18} aria-hidden="true" />
            Lesson Spec
          </a>
          <a className={styles.navItem} href="#settings">
            <Settings2 size={18} aria-hidden="true" />
            Policies
          </a>
        </nav>

        <section className={styles.policyPanel} id="settings" aria-labelledby="policy-title">
          <h2 id="policy-title">Usage Mode</h2>
          <div className={styles.segmented} aria-label="Usage mode">
            <button className={styles.segmentActive}>Classroom</button>
            <button className={styles.segment}>Distributable</button>
          </div>
          <p>
            Existing images are allowed for private lessons. Shareable decks must use cleared or
            generated images.
          </p>
        </section>
      </aside>

      <section className={styles.workspace}>
        <header className={styles.topbar}>
          <div>
            <p className={styles.kicker}>Prototype workflow</p>
            <h2>{defaultLessonSpec.title}</h2>
          </div>
          <div className={styles.actions}>
            <button className={styles.iconButton} title="Preview lesson">
              <MonitorPlay size={18} aria-hidden="true" />
            </button>
            <button className={styles.primaryButton}>
              <Sparkles size={18} aria-hidden="true" />
              Draft PPTX
            </button>
          </div>
        </header>

        <section className={styles.summaryGrid} aria-label="Library summary">
          <div className={styles.metric}>
            <span>Vocab</span>
            <strong>{ingestionBatch.summary.vocab_selected_for_v1}</strong>
            <p>selected from {ingestionBatch.summary.vocab_candidates}</p>
          </div>
          <div className={styles.metric}>
            <span>Idioms</span>
            <strong>{ingestionBatch.summary.idiom_candidates}</strong>
            <p>single gap-match slide</p>
          </div>
          <div className={styles.metric}>
            <span>Blanks</span>
            <strong>3</strong>
            <p>teacher-fill slides</p>
          </div>
          <div className={styles.metric}>
            <span>Deck</span>
            <strong>{defaultLessonSpec.slides.length}</strong>
            <p>planned slides</p>
          </div>
        </section>

        <div className={styles.mainGrid}>
          <section className={styles.panel} id="builder" aria-labelledby="builder-title">
            <div className={styles.panelHeader}>
              <div>
                <p className={styles.kicker}>Builder</p>
                <h3 id="builder-title">Lesson Shape</h3>
              </div>
              <CheckCircle2 className={styles.successIcon} size={22} aria-hidden="true" />
            </div>

            <div className={styles.formGrid}>
              <label>
                Student
                <select defaultValue={defaultLessonSpec.studentId} suppressHydrationWarning>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} - {student.level}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Topic
                <input defaultValue={defaultLessonSpec.topic} suppressHydrationWarning />
              </label>
              <label>
                Series
                <select defaultValue="Speaking Lesson Topics" suppressHydrationWarning>
                  <option>Speaking Lesson Topics</option>
                  <option>Great Gatsby Guide to Speaking</option>
                  <option>Animals Everywhere</option>
                  <option>English for Meetings</option>
                </select>
              </label>
              <label>
                Template
                <select defaultValue={defaultLessonSpec.template} suppressHydrationWarning>
                  <option value="vocab_idiom_conversation">Vocab + idiom conversation</option>
                </select>
              </label>
            </div>

            {selectedStudent ? (
              <div className={styles.profileStrip}>
                <span>{selectedStudent.ageGroup}</span>
                <span>{selectedStudent.interests.join(", ")}</span>
                <span>{selectedStudent.goals.join(", ")}</span>
              </div>
            ) : null}

            <div className={styles.slideList}>
              {defaultLessonSpec.slides.map((slide, index) => (
                <article className={styles.slideRow} key={slide.id}>
                  <span className={styles.slideNumber}>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{slide.title}</strong>
                    <p>{slideTypeLabels[slide.type]}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.panel} id="cards" aria-labelledby="cards-title">
            <div className={styles.panelHeader}>
              <div>
                <p className={styles.kicker}>Card Library</p>
                <h3 id="cards-title">Selected Cards</h3>
              </div>
              <Boxes size={22} aria-hidden="true" />
            </div>

            <div className={styles.cardStack}>
              {vocabCards.map((card) =>
                card.type === "vocab" ? (
                  <article className={styles.lessonCard} key={card.id}>
                    <div>
                      <span className={styles.badge}>Vocab</span>
                      <h4>{card.scramble}</h4>
                      <p>{card.definition}</p>
                    </div>
                    <strong>{card.word}</strong>
                  </article>
                ) : null,
              )}
            </div>
          </section>
        </div>

        <section className={styles.approvalPanel} id="approval" aria-labelledby="approval-title">
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.kicker}>Ingestion Approval</p>
              <h3 id="approval-title">{ingestionBatch.source.title}</h3>
            </div>
            <div className={styles.batchMeta}>
              <span>{ingestionBatch.parser.name}</span>
              <span>{new Date(ingestionBatch.generated_at).toLocaleString("en-ZA")}</span>
            </div>
          </div>

          <div className={styles.approvalSummary}>
            <div>
              <strong>{ingestionBatch.summary.vocab_candidates}</strong>
              <span>vocab candidates</span>
            </div>
            <div>
              <strong>{ingestionBatch.summary.vocab_selected_for_v1}</strong>
              <span>selected for v1 deck</span>
            </div>
            <div>
              <strong>{ingestionBatch.summary.idiom_candidates}</strong>
              <span>idioms in approved set</span>
            </div>
          </div>

          <a className={styles.reviewLink} href="/ingestion/decisions">
            Open editable review
          </a>
        </section>

        <section className={styles.specPanel} id="spec" aria-labelledby="spec-title">
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.kicker}>Review Before Export</p>
              <h3 id="spec-title">Lesson Spec Preview</h3>
            </div>
            <ImageIcon size={22} aria-hidden="true" />
          </div>

          <pre>{JSON.stringify(defaultLessonSpec, null, 2)}</pre>
        </section>
      </section>
    </main>
  );
}
