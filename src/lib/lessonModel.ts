export type UsageMode = "classroom_private" | "distributable";

export type CardStatus = "trusted" | "candidate" | "needs_review";

export type TeachingCard =
  | {
      id: string;
      type: "vocab";
      word: string;
      scramble: string;
      definition: string;
      contextSentence: string;
      question: string;
      series: string;
      sourceLesson: string;
      sourceSlide?: number;
      status: CardStatus;
      imageStatus: "unknown" | "classroom_ok" | "distribution_ok";
    }
  | {
      id: string;
      type: "idiom";
      idiom: string;
      missingWord: string;
      prompt: string;
      definition: string;
      series: string;
      sourceLesson: string;
      sourceSlide?: number;
      status: CardStatus;
      imageStatus: "unknown" | "classroom_ok" | "distribution_ok";
    };

export type StudentProfile = {
  id: string;
  name: string;
  level: string;
  ageGroup: string;
  interests: string[];
  goals: string[];
  preferredShape: string[];
};

export type LessonSpec = {
  title: string;
  studentId: string;
  topic: string;
  usageMode: UsageMode;
  template: "vocab_idiom_conversation";
  slides: Array<{
    id: string;
    type:
      | "title"
      | "warmup_image_question"
      | "vocab_card"
      | "idiom_gap_match"
      | "teacher_blank"
      | "match_review"
      | "final_reflection";
    title: string;
    sourceCardIds?: string[];
  }>;
};

export const students: StudentProfile[] = [
  {
    id: "clara",
    name: "Clara",
    level: "B2",
    ageGroup: "teenager",
    interests: ["literature", "fashion", "psychology"],
    goals: ["richer discussion", "idiomatic expression"],
    preferredShape: ["story context", "idioms", "discussion", "reflection"],
  },
  {
    id: "b1-adult",
    name: "B1 Adult Conversation",
    level: "B1",
    ageGroup: "adult",
    interests: ["work", "travel", "daily decisions"],
    goals: ["confidence", "clear explanations"],
    preferredShape: ["image warm-up", "vocabulary", "controlled idioms"],
  },
];

export const seedCards: TeachingCard[] = [
  {
    id: "decisions-vocab-assess",
    type: "vocab",
    word: "assess",
    scramble: "asssse",
    definition: "to look at something carefully before deciding what to do",
    contextSentence: "Before choosing a course, assess the cost, time, and value.",
    question: "What do you assess before making an expensive purchase?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-consider",
    type: "vocab",
    word: "consider",
    scramble: "cderonsi",
    definition: "to look at an idea carefully before deciding",
    contextSentence: "She considered three options before choosing the safest one.",
    question: "What do you usually consider before saying yes to a plan?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-prioritise",
    type: "vocab",
    word: "prioritise",
    scramble: "piseriorit",
    definition: "to decide what needs attention first",
    contextSentence: "When work is busy, I prioritise urgent messages.",
    question: "What do you prioritise when you are short on time?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-select",
    type: "vocab",
    word: "select",
    scramble: "sectel",
    definition: "to pick something carefully for a reason",
    contextSentence: "The team selected the quiet cafe for the meeting.",
    question: "When are you selective about food, clothes, or people?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-justify",
    type: "vocab",
    word: "justify",
    scramble: "jifyust",
    definition: "to give a good reason for an action or decision",
    contextSentence: "He justified the price by explaining the quality.",
    question: "What expensive thing is easy to justify buying?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-approve",
    type: "vocab",
    word: "approve",
    scramble: "arovepp",
    definition: "to give official permission",
    contextSentence: "The manager approved the new schedule.",
    question: "Would you approve a four-day workweek?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-vocab-reject",
    type: "vocab",
    word: "reject",
    scramble: "rectej",
    definition: "to decide against an idea, offer, or plan",
    contextSentence: "She rejected the offer because it had no remote-work option.",
    question: "What kind of job offer would you reject?",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-idiom-weigh-options",
    type: "idiom",
    idiom: "weigh your options",
    missingWord: "options",
    prompt: "weigh your _____",
    definition: "think carefully about different choices",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-idiom-sit-fence",
    type: "idiom",
    idiom: "sit on the fence",
    missingWord: "fence",
    prompt: "sit on the _____",
    definition: "not choose between two sides or options",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-idiom-green-light",
    type: "idiom",
    idiom: "green-light something",
    missingWord: "light",
    prompt: "green-_____ something",
    definition: "give permission for something to start",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-idiom-rule-out",
    type: "idiom",
    idiom: "rule something out",
    missingWord: "rule",
    prompt: "_____ something out",
    definition: "decide that an option will not be used",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
  {
    id: "decisions-idiom-drawing-board",
    type: "idiom",
    idiom: "go back to the drawing board",
    missingWord: "drawing",
    prompt: "go back to the _____ board",
    definition: "start planning again because the first idea did not work",
    series: "Speaking Lesson Topics",
    sourceLesson: "2026 Speaking Lesson Topics: Decisions",
    status: "trusted",
    imageStatus: "classroom_ok",
  },
];

export const defaultLessonSpec: LessonSpec = {
  title: "Decisions: Vocabulary and Idioms",
  studentId: "b1-adult",
  topic: "decisions",
  usageMode: "classroom_private",
  template: "vocab_idiom_conversation",
  slides: [
    { id: "slide-title", type: "title", title: "Decisions" },
    { id: "slide-warmup", type: "warmup_image_question", title: "Warm-up" },
    ...seedCards
      .filter((card) => card.type === "vocab")
      .map((card, index) => ({
        id: `slide-vocab-${index + 1}`,
        type: "vocab_card" as const,
        title: card.word,
        sourceCardIds: [card.id],
      })),
    {
      id: "slide-idioms",
      type: "idiom_gap_match",
      title: "Idiom Gap Match",
      sourceCardIds: seedCards.filter((card) => card.type === "idiom").map((card) => card.id),
    },
    { id: "slide-blank-1", type: "teacher_blank", title: "Notes" },
    { id: "slide-blank-2", type: "teacher_blank", title: "Notes" },
    { id: "slide-blank-3", type: "teacher_blank", title: "Notes" },
    {
      id: "slide-review",
      type: "match_review",
      title: "Review",
      sourceCardIds: seedCards.map((card) => card.id),
    },
    { id: "slide-reflection", type: "final_reflection", title: "Final Reflection" },
  ],
};
