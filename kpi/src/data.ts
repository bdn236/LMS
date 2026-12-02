export const categories = [
  "Finance & Ops",
  "Engineering",
  "Analytics",
  "Design",
] as const;

export type Format = "Video" | "PDF" | "Slides" | "Quiz";

export type Resource = {
  name: string;
  src: string;
  type: "PDF" | "Slides";
};

export type Question = {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
};

export type Lesson = {
  id: string;
  title: string;
  type: Format;
  summary: string;
  src?: string;
  seconds?: number;
  pages?: number;
  download?: boolean;
  images?: { src: string; caption: string }[];
  questions?: Question[];
  resources?: Resource[];
};

export type Module = {
  id: string;
  name: string;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  instructor: string;
  initials: string;
  role: string;
  rating: number;
  reviews: number;
  students: number;
  updated: string;
  description: string;
  outcomes: string[];
  art: string;
  modules: Module[];
  custom?: boolean;
};

export type LearningTrack = {
  id: string;
  title: string;
  tagline: string;
  duration: string;
  courseIds: string[];
};

export const learningTracks: LearningTrack[] = [
  {
    id: "product-engineering",
    title: "Modern Engineering & Reliability",
    tagline: "Pair fast client rendering with resilient error budgets and edge SLIs.",
    duration: "2 courses · 8 lessons",
    courseIds: ["web-architecture", "distributed-systems"],
  },
  {
    id: "strategy-economics",
    title: "Finance & Operating Strategy",
    tagline: "Connect contribution margin modeling with supply-chain execution.",
    duration: "2 courses · 8 lessons",
    courseIds: ["unit-economics", "operations-strategy"],
  },
  {
    id: "analytics-craft",
    title: "Product Analytics & Design",
    tagline: "Combine clean telemetry contracts with calm, inclusive interfaces.",
    duration: "2 courses · 8 lessons",
    courseIds: ["product-analytics", "interface-craft"],
  },
];

type CourseRecord = {
  id: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  instructor: string;
  initials: string;
  role: string;
  rating: number;
  reviews: number;
  students: number;
  description: string;
  outcomes: string[];
  topics: [string, string, string];
  slideCaptions: [string, string, string];
  questions: Question[];
};

const records: CourseRecord[] = [
  {
    id: "unit-economics",
    title: "Financial Modeling & Unit Economics",
    category: "Finance & Ops",
    level: "Intermediate",
    price: 79,
    instructor: "Farhana Chowdhury",
    initials: "FC",
    role: "VP, Financial Strategy",
    rating: 4.9,
    reviews: 214,
    students: 1480,
    description:
      "Separate direct delivery costs, model channel payback windows in gross-margin months, and audit cohort retention clearly.",
    outcomes: [
      "Separate Contribution Margin I and II in SaaS P&Ls",
      "Calculate channel CAC payback in net margin months",
      "Audit Net Dollar Retention without survival bias",
      "Link hiring gates to quarterly efficiency bands",
    ],
    topics: [
      "Contribution Margin & Payback",
      "Unit Economics Field Workbook",
      "Cohort & Retention Breakdowns",
    ],
    slideCaptions: [
      "Contribution margin waterfall separating hosting and onboarding support",
      "Channel acquisition payback velocity across inbound and sales motions",
      "Gross retention versus seat expansion across cohort quarters",
    ],
    questions: [
      {
        prompt:
          "Which denominator gives an accurate CAC payback period in months?",
        choices: [
          "Monthly ARPA multiplied by gross margin percentage",
          "Annual contract value before COGS",
          "Gross bookings including one-time setup fees",
        ],
        answer: 0,
        why: "Cash recovery depends on recurring gross-margin dollars per month, not top-line bookings.",
      },
      {
        prompt:
          "Why separate expansion revenue from first-year acquisition payback?",
        choices: [
          "Expansion from older accounts can conceal weak new-customer economics",
          "Expansion revenue cannot be reported in quarterly models",
          "It changes GAAP invoice dates",
        ],
        answer: 0,
        why: "Isolating initial cohort payback shows whether new acquisition channels pay back on their own.",
      },
    ],
  },
  {
    id: "web-architecture",
    title: "Modern Web Architecture & Performance",
    category: "Engineering",
    level: "Intermediate",
    price: 0,
    instructor: "Tariq Mahmud",
    initials: "TM",
    role: "Principal Web Engineer",
    rating: 4.9,
    reviews: 318,
    students: 2640,
    description:
      "Streamline rendering paths, rely on native HTML dialog and popover primitives, and hit real-world Core Web Vitals budgets.",
    outcomes: [
      "Eliminate theme flashes and hydration blocking",
      "Adopt native dialog, popover, and details primitives",
      "Keep p75 LCP under 1.8s and INP under 120ms",
      "Ship conditional polyfills only when missing",
    ],
    topics: [
      "Rendering & Native Primitives",
      "Web Performance Field Workbook",
      "Core Vitals Architecture Slides",
    ],
    slideCaptions: [
      "Critical path timing from static HTML shell to hydrated islands",
      "Real-user Core Web Vitals targets at the 75th percentile",
      "Three-layer progressive enhancement stack with targeted polyfills",
    ],
    questions: [
      {
        prompt:
          "Why favor native <dialog> with showModal() over custom div overlays?",
        choices: [
          "The browser handles top-layer stacking, inert background, and Esc dismissal",
          "It disables CSS styling automatically",
          "It requires fewer HTML tags than a button",
        ],
        answer: 0,
        why: "Native modal dialogs supply reliable focus containment and keyboard behavior out of the box.",
      },
      {
        prompt: "How should polyfills for newer browser APIs be loaded?",
        choices: [
          "Conditionally via feature detection only when native support is missing",
          "Bundled unconditionally in the root head script",
          "Loaded on every mouseover event",
        ],
        answer: 0,
        why: "Feature-detected dynamic imports avoid shipping extra bytes to modern browsers.",
      },
    ],
  },
  {
    id: "product-analytics",
    title: "Product Analytics & Experiment Design",
    category: "Analytics",
    level: "Intermediate",
    price: 69,
    instructor: "Sadia Rahman",
    initials: "SR",
    role: "Staff Product Analyst",
    rating: 4.8,
    reviews: 245,
    students: 1920,
    description:
      "Design typed Object-Action event schemas, measure activation friction honestly, and run controlled A/B tests without peeking bias.",
    outcomes: [
      "Define versioned Object_Action telemetry schemas",
      "Spot Sample Ratio Mismatch within 24 hours",
      "Pair conversion funnels with time-to-value metrics",
      "Document flat and negative experiments cleanly",
    ],
    topics: [
      "Telemetry & Sequential Testing",
      "Experiment Spec Workbook",
      "Funnel & Power Diagrams",
    ],
    slideCaptions: [
      "Typed Object-Action event contract verified in staging CI",
      "Activation funnel pairing step conversion with elapsed time",
      "Pre-registered statistical power, SRM audit, and cycle length",
    ],
    questions: [
      {
        prompt:
          "What does a Sample Ratio Mismatch check catch within the first 24 hours?",
        choices: [
          "Broken randomization or dropped telemetry skewing variant split",
          "Color contrast regressions in dark mode",
          "Server CPU spikes during backups",
        ],
        answer: 0,
        why: "An unexpected traffic split signals instrumentation bugs that invalidate test results.",
      },
      {
        prompt: "Why avoid tying product analytics to DOM CSS class selectors?",
        choices: [
          "Routine UI refactors silently break downstream metric continuity",
          "CSS selectors do not work over HTTPS",
          "They block form submission",
        ],
        answer: 0,
        why: "Explicit state-transition events stay accurate across visual redesigns.",
      },
    ],
  },
  {
    id: "interface-craft",
    title: "Interface Craft & Design Systems",
    category: "Design",
    level: "Beginner",
    price: 0,
    instructor: "Nadia Karim",
    initials: "NK",
    role: "Design Systems Lead",
    rating: 4.9,
    reviews: 289,
    students: 2210,
    description:
      "Build calm visual hierarchy using layered semantic tokens, crisp typography scales, and accessible light-and-dark interactive states.",
    outcomes: [
      "Separate primitive palettes from semantic roles",
      "Establish typographic rhythm without card clutter",
      "Verify contrast across text and control boundaries",
      "Design keyboard-first focus and validation states",
    ],
    topics: [
      "Tokens, Hierarchy & Restraint",
      "Design System Audit Workbook",
      "Token & State Visual Guide",
    ],
    slideCaptions: [
      "Three-tier token hierarchy mapping primitives to semantic intent",
      "Using typography and quiet tonal contrast instead of heavy borders",
      "Contrast and non-color state indicators across keyboard flows",
    ],
    questions: [
      {
        prompt:
          "Why shouldn't active tabs or form errors rely on color alone?",
        choices: [
          "Users with color-vision differences or forced-colors mode need shape or text cues",
          "Browsers ignore CSS border colors in dark mode",
          "It doubles CSS file size",
        ],
        answer: 0,
        why: "Combining color with underlines, icons, or clear text ensures universal clarity.",
      },
      {
        prompt:
          "Why prefer :user-invalid over :invalid for form error styling?",
        choices: [
          "It waits until after the user interacts rather than flagging empty fields on load",
          "It skips checking required attributes",
          "It works only on checkboxes",
        ],
        answer: 0,
        why: "Deferring validation feedback until interaction prevents premature error noise.",
      },
    ],
  },
  {
    id: "distributed-systems",
    title: "Distributed Systems & Reliability",
    category: "Engineering",
    level: "Advanced",
    price: 95,
    instructor: "Arjun Mehta",
    initials: "AM",
    role: "Staff Infrastructure Engineer",
    rating: 4.9,
    reviews: 189,
    students: 1190,
    description:
      "Measure customer-visible availability at the edge, tune multi-window burn-rate alerts, and shorten incident recovery with canary rollbacks.",
    outcomes: [
      "Define edge-measured Service Level Indicators",
      "Configure multi-window burn-rate paging rules",
      "Enforce error-budget freeze policies cleanly",
      "Shorten MTTR with automated canary rollbacks",
    ],
    topics: [
      "Error Budgets & Burn Alerts",
      "Reliability Policy Workbook",
      "SLO & MTTR Architecture",
    ],
    slideCaptions: [
      "Rolling 28-day error budget paired with p99 latency SLO",
      "Multi-window 14.4x and 6.0x burn-rate alerting thresholds",
      "Incident timeline comparing detection against automated rollback",
    ],
    questions: [
      {
        prompt:
          "Why check both a 1-hour and a 5-minute window for fast burn alerts?",
        choices: [
          "It catches sharp outages fast while ignoring brief self-healed blips",
          "It doubles the monthly error budget automatically",
          "It replaces load-balancer logging",
        ],
        answer: 0,
        why: "Confirming the short window is still burning prevents midnight pages for transient spikes.",
      },
      {
        prompt: "Why avoid setting a 100% availability SLO?",
        choices: [
          "It leaves zero error budget for safe deployments and obscures real risk",
          "HTTP clients reject 100% uptime headers",
          "It slows down database reads",
        ],
        answer: 0,
        why: "An explicit error budget aligns product velocity with realistic customer reliability.",
      },
    ],
  },
  {
    id: "operations-strategy",
    title: "Operations & Supply Chain Strategy",
    category: "Finance & Ops",
    level: "Beginner",
    price: 59,
    instructor: "Elena Morales",
    initials: "EM",
    role: "Director of Operations",
    rating: 4.8,
    reviews: 162,
    students: 1580,
    description:
      "Expose handoff bottlenecks with Little's Law, organize shift boards by SLA urgency, and size safety inventory from p90 lead-time tails.",
    outcomes: [
      "Apply Little's Law across fulfillment handoffs",
      "Prioritize operational queues by SLA slack",
      "Track rolling 7-day p50 and p90 lead-time spreads",
      "Score suppliers across OTIF, quality, and variance",
    ],
    topics: [
      "Cycle Time & Exception Boards",
      "Fulfillment Operations Workbook",
      "Queue & Lead-Time Diagrams",
    ],
    slideCaptions: [
      "Handoff dwell across inbound receiving, quality hold, and dispatch",
      "Exception-first fulfillment table ranked by breach urgency",
      "Sizing safety stock from 90th-percentile supplier tail delays",
    ],
    questions: [
      {
        prompt:
          "According to Little's Law, what shortens cycle time without adding staff?",
        choices: [
          "Reducing work-in-progress queue depth between handoffs",
          "Holding shipments until Friday",
          "Averaging delays over 90-day windows",
        ],
        answer: 0,
        why: "Lower WIP at constant throughput directly reduces wait time across stages.",
      },
      {
        prompt: "Why base safety stock on p90 lead time instead of mean lead time?",
        choices: [
          "Occasional late-tail deliveries cause stockouts even when averages look fine",
          "p90 is always lower than the mean",
          "It removes the need for carrier tracking",
        ],
        answer: 0,
        why: "Tail variance drives operational disruption that simple averages mask.",
      },
    ],
  },
];

export const seedCourses: Course[] = records.map((r, idx) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  level: r.level,
  price: r.price,
  instructor: r.instructor,
  initials: r.initials,
  role: r.role,
  rating: r.rating,
  reviews: r.reviews,
  students: r.students,
  updated: "2026-11-" + String(12 + idx * 2).padStart(2, "0"),
  description: r.description,
  outcomes: r.outcomes,
  art: `/media/${r.id}/cover.webp`,
  modules: [
    {
      id: `${r.id}-m1`,
      name: "Part 1 · Core Concepts & Workbook",
      lessons: [
        {
          id: `${r.id}-l1`,
          title: r.topics[0],
          type: "Video",
          seconds: 45,
          src: `/media/${r.id}/demo.mp4`,
          summary:
            "Guided briefing walking through practical trade-offs, system structure, and field benchmarks.",
          resources: [
            {
              name: "Companion Workbook (PDF)",
              src: `/media/${r.id}/workbook.pdf`,
              type: "PDF",
            },
            {
              name: "Reference Diagram",
              src: `/media/${r.id}/slide-1.webp`,
              type: "Slides",
            },
          ],
        },
        {
          id: `${r.id}-l2`,
          title: r.topics[1],
          type: "PDF",
          pages: 3,
          src: `/media/${r.id}/workbook.pdf`,
          download: true,
          summary:
            "Three-page printable field guide with structured worksheets, formulas, and review prompts.",
        },
      ],
    },
    {
      id: `${r.id}-m2`,
      name: "Part 2 · Visual Breakdown & Check",
      lessons: [
        {
          id: `${r.id}-l3`,
          title: r.topics[2],
          type: "Slides",
          summary:
            "Inspect three architectural diagrams illustrating system boundaries and review thresholds.",
          images: [
            { src: `/media/${r.id}/slide-1.webp`, caption: r.slideCaptions[0] },
            { src: `/media/${r.id}/slide-2.webp`, caption: r.slideCaptions[1] },
            { src: `/media/${r.id}/slide-3.webp`, caption: r.slideCaptions[2] },
          ],
        },
        {
          id: `${r.id}-l4`,
          title: "Knowledge Check",
          type: "Quiz",
          summary:
            "Apply the core concepts to two realistic scenarios (70% pass score).",
          questions: r.questions,
        },
      ],
    },
  ],
}));

export const lessons = (c: Course): Lesson[] =>
  c.modules.flatMap((m) => m.lessons);

export const coursePath = (c: Course, learn = false) =>
  c.custom
    ? `/${learn ? "learn" : "courses"}/studio/?course=${encodeURIComponent(c.id)}`
    : `/${learn ? "learn" : "courses"}/${c.id}/`;

export const price = (p: number) => (p === 0 ? "Free" : `$${p}`);

export const clock = (s: number) => {
  const whole = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

export const avatarPalette = (initials: string) => {
  const map: Record<string, { bg: string; fg: string }> = {
    FC: { bg: "var(--primary-soft)", fg: "var(--primary)" },
    TM: { bg: "var(--teal-soft)", fg: "var(--teal)" },
    SR: { bg: "var(--accent-soft)", fg: "var(--accent)" },
    NK: { bg: "var(--primary-soft)", fg: "var(--primary)" },
    AM: { bg: "var(--surface-2)", fg: "var(--ink)" },
    EM: { bg: "var(--accent-soft)", fg: "var(--accent)" },
    AR: { bg: "var(--primary)", fg: "var(--primary-ink)" },
  };
  return map[initials] || { bg: "var(--surface-2)", fg: "var(--ink)" };
};
