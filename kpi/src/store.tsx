"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import {
  Course,
  LearningTrack,
  seedCourses,
  lessons,
  learningTracks,
} from "./data";

export type Note = { id: string; text: string; at: string; created: string };
export type Post = {
  id: string;
  author: string;
  initials: string;
  text: string;
  date: string;
  replies: { id: string; author: string; text: string; date: string }[];
};
export type Activity = { course: string; lesson: string; day: string };

export type State = {
  enrolled: string[];
  saved: string[];
  done: Record<string, string[]>;
  last: Record<string, string>;
  recent: string;
  notes: Record<string, Note[]>;
  posts: Record<string, Post[]>;
  scores: Record<string, number>;
  custom: Course[];
  activity: Activity[];
  learnerName: string;
  learnerRole: string;
};

const STORAGE_KEY = "kpi-lms-state-v2";

function recentDays(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-CA");
}

function buildInitialState(): State {
  return {
    enrolled: ["unit-economics", "web-architecture", "interface-craft"],
    saved: ["product-analytics", "distributed-systems"],
    done: {
      "unit-economics": ["unit-economics-l1", "unit-economics-l2"],
      "web-architecture": ["web-architecture-l1"],
      "interface-craft": [
        "interface-craft-l1",
        "interface-craft-l2",
        "interface-craft-l3",
        "interface-craft-l4",
      ],
    },
    last: {
      "unit-economics": "unit-economics-l3",
      "web-architecture": "web-architecture-l2",
      "interface-craft": "interface-craft-l4",
    },
    recent: "unit-economics",
    notes: {
      "unit-economics/unit-economics-l1": [
        {
          id: "n-seed-1",
          text: "Isolate hosting and payment fees in Margin I before computing channel payback.",
          at: "0:12",
          created: "Yesterday",
        },
      ],
      "web-architecture/web-architecture-l1": [
        {
          id: "n-seed-2",
          text: "Load popovers and focusgroup polyfills conditionally only when unsupported.",
          at: "0:18",
          created: "Today",
        },
      ],
    },
    posts: {
      "unit-economics/unit-economics-l1": [
        {
          id: "p-seed-1",
          author: "Anika Rahman",
          initials: "AR",
          text: "Should dedicated customer onboarding labor sit inside CAC or Margin II?",
          date: "2 days ago",
          replies: [
            {
              id: "r-seed-1",
              author: "Farhana Chowdhury",
              text: "Include 90-day onboarding implementation inside fully loaded CAC; ongoing support stays in Margin II.",
              date: "1 day ago",
            },
          ],
        },
      ],
    },
    scores: {
      "interface-craft/interface-craft-l4": 100,
    },
    custom: [],
    activity: [
      { course: "interface-craft", lesson: "interface-craft-l1", day: recentDays(5) },
      { course: "interface-craft", lesson: "interface-craft-l2", day: recentDays(4) },
      { course: "interface-craft", lesson: "interface-craft-l3", day: recentDays(3) },
      { course: "interface-craft", lesson: "interface-craft-l4", day: recentDays(2) },
      { course: "unit-economics", lesson: "unit-economics-l1", day: recentDays(1) },
      { course: "unit-economics", lesson: "unit-economics-l2", day: recentDays(1) },
      { course: "web-architecture", lesson: "web-architecture-l1", day: recentDays(0) },
    ],
    learnerName: "Anika Rahman",
    learnerRole: "Product Operations Lead",
  };
}

type Ctx = {
  s: State;
  courses: Course[];
  ready: boolean;
  message: string;
  toast: (m: string) => void;
  change: (fn: (prev: State) => State) => void;
  enroll: (id: string) => void;
  enrollTrack: (track: LearningTrack) => void;
  toggleSave: (id: string) => void;
  toggleComplete: (courseId: string, lessonId: string) => void;
  progress: (c: Course) => number;
  trackProgress: (t: LearningTrack) => number;
  resetDemo: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function Provider({ children }: { children: ReactNode }) {
  const [s, setState] = useState<State>(buildInitialState);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          done: parsed.done || prev.done,
          last: parsed.last || prev.last,
          notes: parsed.notes || prev.notes,
          posts: parsed.posts || prev.posts,
          scores: parsed.scores || prev.scores,
          custom: Array.isArray(parsed.custom) ? parsed.custom : [],
          activity: Array.isArray(parsed.activity) ? parsed.activity : prev.activity,
        }));
      }
    } catch {}
    setReady(true);
  }, []);

  const persist = useCallback((next: State) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const change = useCallback(
    (fn: (prev: State) => State) => {
      setState((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const toast = useCallback((m: string) => {
    setMessage(m);
  }, []);

  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(() => setMessage(""), 3200);
    return () => window.clearTimeout(t);
  }, [message]);

  const courses = useMemo(() => [...s.custom, ...seedCourses], [s.custom]);

  const enroll = useCallback(
    (id: string) => {
      change((prev) => {
        if (prev.enrolled.includes(id)) return prev;
        return {
          ...prev,
          enrolled: [...prev.enrolled, id],
          recent: id,
        };
      });
      toast("Enrolled — ready to start.");
    },
    [change, toast],
  );

  const enrollTrack = useCallback(
    (track: LearningTrack) => {
      change((prev) => ({
        ...prev,
        enrolled: Array.from(new Set([...prev.enrolled, ...track.courseIds])),
        recent: track.courseIds[0] || prev.recent,
      }));
      toast(`Enrolled in ${track.title}`);
    },
    [change, toast],
  );

  const toggleSave = useCallback(
    (id: string) => {
      let added = false;
      change((prev) => {
        const has = prev.saved.includes(id);
        added = !has;
        return {
          ...prev,
          saved: has
            ? prev.saved.filter((x) => x !== id)
            : [...prev.saved, id],
        };
      });
      toast(added ? "Saved to bookmarks." : "Removed from bookmarks.");
    },
    [change, toast],
  );

  const toggleComplete = useCallback(
    (courseId: string, lessonId: string) => {
      const today = new Date().toLocaleDateString("en-CA");
      let completedNow = false;
      change((prev) => {
        const cur = prev.done[courseId] || [];
        const exists = cur.includes(lessonId);
        completedNow = !exists;
        const nextDone = exists
          ? cur.filter((x) => x !== lessonId)
          : [...cur, lessonId];
        const nextActivity = exists
          ? prev.activity
          : [...prev.activity, { course: courseId, lesson: lessonId, day: today }];
        return {
          ...prev,
          enrolled: prev.enrolled.includes(courseId)
            ? prev.enrolled
            : [...prev.enrolled, courseId],
          done: { ...prev.done, [courseId]: nextDone },
          activity: nextActivity,
        };
      });
      toast(completedNow ? "Lesson marked complete." : "Lesson unmarked.");
    },
    [change, toast],
  );

  const progress = useCallback(
    (c: Course) => {
      const all = lessons(c);
      if (!all.length) return 0;
      const doneSet = new Set(s.done[c.id] || []);
      const count = all.filter((l) => doneSet.has(l.id)).length;
      return Math.round((count / all.length) * 100);
    },
    [s.done],
  );

  const trackProgress = useCallback(
    (t: LearningTrack) => {
      const list = t.courseIds
        .map((id) => courses.find((c) => c.id === id))
        .filter((c): c is Course => Boolean(c));
      if (!list.length) return 0;
      const sum = list.reduce((acc, c) => acc + progress(c), 0);
      return Math.round(sum / list.length);
    },
    [courses, progress],
  );

  const resetDemo = useCallback(() => {
    const fresh = buildInitialState();
    setState(fresh);
    persist(fresh);
    toast("Workspace restored to demo defaults.");
  }, [persist, toast]);

  return (
    <StoreContext.Provider
      value={{
        s,
        courses,
        ready,
        message,
        toast,
        change,
        enroll,
        enrollTrack,
        toggleSave,
        toggleComplete,
        progress,
        trackProgress,
        resetDemo,
      }}
    >
      {children}
      {message && (
        <div className="kpi-toast" role="status" aria-live="polite">
          {message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside Provider");
  return ctx;
}

export function useCourse(id: string) {
  const { courses, ready } = useStore();
  const [queryId, setQueryId] = useState("");

  useEffect(() => {
    if (id !== "studio") return;
    const params = new URLSearchParams(window.location.search);
    setQueryId(params.get("course") || "");
  }, [id]);

  const targetId = id === "studio" ? queryId : id;
  const course = courses.find((c) => c.id === targetId);
  return { course, ready, targetId, learningTracks };
}
