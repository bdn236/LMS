"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
} from "lucide-react";
import { Course, Lesson, Resource, coursePath, lessons } from "./data";
import { useCourse, useStore } from "./store";
import {
  Badge,
  Bar,
  Empty,
  MediaIcon,
  Modal,
  MonogramAvatar,
  Tabs,
} from "./ui";
import { VideoViewer, PDFViewer, Gallery, Quiz } from "./viewers";
import { useFile } from "./files";

function AttachmentRow({ r }: { r: Resource }) {
  const src = useFile(r.src);
  const [open, setOpen] = useState(false);

  return (
    <div
      className="row"
      style={{
        padding: "0.65rem 0.85rem",
        border: "1px solid var(--line)",
        borderRadius: "0.55rem",
        background: "var(--surface)",
      }}
    >
      <MediaIcon type={r.type} />
      <button type="button" className="text-link" onClick={() => setOpen(true)}>
        {r.name}
      </button>
      <div className="grow" />
      <a
        className="icon-btn"
        aria-label={`Download ${r.name}`}
        download={`${r.name}.${r.type === "PDF" ? "pdf" : "webp"}`}
        href={src || r.src}
      >
        <Download size={16} aria-hidden="true" />
      </a>
      {open && (
        <Modal wide title={r.name} onClose={() => setOpen(false)}>
          {r.type === "PDF" ? (
            <PDFViewer
              l={{
                id: "attachment",
                type: "PDF",
                title: r.name,
                src: r.src,
                summary: "",
                download: true,
              }}
              position={() => {}}
            />
          ) : (
            <img src={src || r.src} alt={r.name} />
          )}
        </Modal>
      )}
    </div>
  );
}

function StudioWorkspace({ c }: { c: Course }) {
  const { s, change, progress, toggleComplete, toast } = useStore();
  const all = lessons(c);
  const [activeId, setActiveId] = useState(() => {
    if (typeof window === "undefined") return s.last[c.id] || all[0]?.id;
    const q = new URLSearchParams(window.location.search).get("lesson");
    return all.find((x) => x.id === q)?.id || s.last[c.id] || all[0]?.id;
  });
  const [showRail, setShowRail] = useState(true);
  const [mobileRail, setMobileRail] = useState(false);
  const [tab, setTab] = useState("overview");
  const [noteText, setNoteText] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyTarget, setReplyTarget] = useState("");
  const posRef = useRef("0:00");

  const l = all.find((x) => x.id === activeId) || all[0];

  useEffect(() => {
    if (!l) return;
    posRef.current =
      l.type === "PDF"
        ? "Page 1"
        : l.type === "Slides"
          ? "Slide 1"
          : l.type === "Video"
            ? "0:00"
            : "Quiz";
    change((prev) =>
      prev.last[c.id] === l.id && prev.recent === c.id
        ? prev
        : { ...prev, recent: c.id, last: { ...prev.last, [c.id]: l.id } },
    );
  }, [l?.id, c.id, change]);

  if (!l) {
    return (
      <div className="page-wrap">
        <Empty
          title="No lessons published"
          body="This course does not contain lessons yet."
        />
      </div>
    );
  }

  const key = `${c.id}/${l.id}`;
  const doneIds = s.done[c.id] || [];
  const isDone = doneIds.includes(l.id);
  const idx = all.indexOf(l);
  const pct = progress(c);
  const notes = s.notes[key] || [];
  const posts = s.posts[key] || [];

  function selectLesson(item: Lesson) {
    setActiveId(item.id);
    setMobileRail(false);
    setTab("overview");
  }

  function addNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    const item = {
      id: crypto.randomUUID(),
      text: trimmed,
      at: posRef.current,
      created: "Saved",
    };
    change((prev) => ({
      ...prev,
      notes: { ...prev.notes, [key]: [item, ...(prev.notes[key] || [])] },
    }));
    setNoteText("");
    toast(`Note pinned at ${posRef.current}`);
  }

  function deleteNote(id: string) {
    change((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [key]: (prev.notes[key] || []).filter((n) => n.id !== id),
      },
    }));
  }

  function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = questionText.trim();
    if (!trimmed) return;
    change((prev) => ({
      ...prev,
      posts: {
        ...prev.posts,
        [key]: [
          {
            id: crypto.randomUUID(),
            author: s.learnerName,
            initials: "AR",
            text: trimmed,
            date: "Just now",
            replies: [],
          },
          ...(prev.posts[key] || []),
        ],
      },
    }));
    setQuestionText("");
    toast("Posted to discussion.");
  }

  function addReply(postId: string) {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    change((prev) => ({
      ...prev,
      posts: {
        ...prev.posts,
        [key]: (prev.posts[key] || []).map((p) =>
          p.id === postId
            ? {
                ...p,
                replies: [
                  ...p.replies,
                  {
                    id: crypto.randomUUID(),
                    author: s.learnerName,
                    text: trimmed,
                    date: "Just now",
                  },
                ],
              }
            : p,
        ),
      },
    }));
    setReplyText("");
    setReplyTarget("");
  }

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <div style={{ display: "grid", gap: "1rem", paddingTop: "0.4rem" }}>
          <p className="muted" style={{ lineHeight: 1.65 }}>
            {l.summary}
          </p>
          {l.resources && l.resources.length > 0 && (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <strong style={{ fontSize: "0.86rem" }}>Resources</strong>
              {l.resources.map((r) => (
                <AttachmentRow key={r.name} r={r} />
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "notes",
      label: `Notes (${notes.length})`,
      content: (
        <div style={{ display: "grid", gap: "1rem", paddingTop: "0.4rem" }}>
          <form onSubmit={addNote} style={{ display: "grid", gap: "0.55rem" }}>
            <div className="field-group">
              <label htmlFor="kpi-note-input">
                Add a note (tagged at {posRef.current})
              </label>
              <textarea
                id="kpi-note-input"
                className="textarea-box"
                placeholder="Write a key takeaway or question..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
            </div>
            <div>
              <button type="submit" className="btn primary sm">
                Save Note
              </button>
            </div>
          </form>
          {notes.length > 0 && (
            <div style={{ display: "grid", gap: "0.55rem" }}>
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="row spread"
                  style={{
                    padding: "0.75rem 0.9rem",
                    border: "1px solid var(--line)",
                    borderRadius: "0.6rem",
                    background: "var(--surface)",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ display: "grid", gap: "0.2rem" }}>
                    <small style={{ color: "var(--primary)", fontWeight: 600 }}>
                      {n.at} · {n.created}
                    </small>
                    <p>{n.text}</p>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Delete note"
                    onClick={() => deleteNote(n.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "qa",
      label: `Discussion (${posts.length})`,
      content: (
        <div style={{ display: "grid", gap: "1rem", paddingTop: "0.4rem" }}>
          <form onSubmit={addQuestion} style={{ display: "grid", gap: "0.55rem" }}>
            <div className="field-group">
              <label htmlFor="kpi-qa-input">Ask a question</label>
              <textarea
                id="kpi-qa-input"
                className="textarea-box"
                placeholder="Share a question with the instructor or fellow learners..."
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />
            </div>
            <div>
              <button type="submit" className="btn soft sm">
                Post Question
              </button>
            </div>
          </form>

          {posts.map((post) => (
            <div
              key={post.id}
              style={{
                padding: "0.9rem 1rem",
                border: "1px solid var(--line)",
                borderRadius: "0.65rem",
                background: "var(--surface)",
                display: "grid",
                gap: "0.65rem",
              }}
            >
              <div className="row">
                <MonogramAvatar initials={post.initials} size={26} />
                <strong>{post.author}</strong>
                <span className="muted" style={{ fontSize: "0.82rem" }}>
                  {post.date}
                </span>
              </div>
              <p>{post.text}</p>
              {post.replies.map((rep) => (
                <div
                  key={rep.id}
                  style={{
                    marginInlineStart: "1rem",
                    paddingInlineStart: "0.85rem",
                    borderInlineStart: "2px solid var(--primary)",
                    display: "grid",
                    gap: "0.2rem",
                  }}
                >
                  <small style={{ color: "var(--primary)", fontWeight: 600 }}>
                    {rep.author} · {rep.date}
                  </small>
                  <p style={{ fontSize: "0.92rem" }}>{rep.text}</p>
                </div>
              ))}
              {replyTarget === post.id ? (
                <div className="row">
                  <input
                    type="text"
                    className="input-box"
                    aria-label="Reply text"
                    placeholder="Write a reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => addReply(post.id)}
                  >
                    Reply
                  </button>
                </div>
              ) : (
                <div>
                  <button
                    type="button"
                    className="text-link"
                    style={{ fontSize: "0.84rem" }}
                    onClick={() => setReplyTarget(post.id)}
                  >
                    Reply
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className={showRail ? "studio-shell" : "studio-shell theater"}>
      <aside
        className={mobileRail ? "studio-rail mobile-open" : "studio-rail"}
        aria-label="Course syllabus"
      >
        <div className="row spread">
          <Link href="/" prefetch={false} className="text-link">
            <ChevronLeft size={16} aria-hidden="true" />
            Home
          </Link>
          <Link
            href={coursePath(c, false)}
            prefetch={false}
            className="muted"
            style={{ fontSize: "0.84rem", fontWeight: 500 }}
          >
            Overview
          </Link>
        </div>

        <div style={{ display: "grid", gap: "0.45rem" }}>
          <h2 style={{ fontSize: "1.02rem" }}>{c.title}</h2>
          <div className="row spread muted" style={{ fontSize: "0.8rem" }}>
            <span>Course progress</span>
            <strong style={{ color: "var(--ink)" }}>{pct}%</strong>
          </div>
          <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />
        </div>

        <div style={{ display: "grid", gap: "0.95rem" }}>
          {c.modules.map((mod) => (
            <div key={mod.id} style={{ display: "grid", gap: "0.3rem" }}>
              <div className="muted" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                {mod.name}
              </div>
              {mod.lessons.map((item) => {
                const active = item.id === l.id;
                const itemDone = doneIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="lesson-nav-btn"
                    aria-current={active ? "true" : undefined}
                    onClick={() => selectLesson(item)}
                  >
                    <MediaIcon type={item.type} size={15} />
                    <span>{item.title}</span>
                    {itemDone && (
                      <CheckCircle2
                        size={15}
                        style={{ color: "var(--teal)" }}
                        aria-label="Completed"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      <div className="studio-stage">
        <div className="row spread" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
          <div className="row">
            <button
              type="button"
              className="btn soft sm"
              onClick={() => setMobileRail(!mobileRail)}
              aria-label="Open course syllabus"
            >
              <Menu size={15} aria-hidden="true" />
              Syllabus
            </button>
            <button
              type="button"
              className="btn soft sm"
              onClick={() => setShowRail(!showRail)}
            >
              {showRail ? (
                <PanelLeftClose size={15} aria-hidden="true" />
              ) : (
                <PanelLeftOpen size={15} aria-hidden="true" />
              )}
              {showRail ? "Focus Mode" : "Show Syllabus"}
            </button>
            <Badge type={l.type} />
          </div>

          <button
            type="button"
            className={isDone ? "btn complete-btn sm" : "btn primary sm"}
            onClick={() => toggleComplete(c.id, l.id)}
          >
            <Check size={15} aria-hidden="true" />
            {isDone ? "Completed" : "Mark Complete"}
          </button>
        </div>

        <div>
          <span className="muted" style={{ fontSize: "0.84rem" }}>
            Lesson {idx + 1} of {all.length} · {c.title}
          </span>
          <h1
            id="main-heading"
            tabIndex={-1}
            style={{ fontSize: "clamp(1.45rem, 2.5vw, 1.95rem)", marginTop: "0.2rem" }}
          >
            {l.title}
          </h1>
        </div>

        {l.type === "Video" && (
          <VideoViewer
            l={l}
            position={(tag) => {
              posRef.current = tag;
            }}
            theater={() => setShowRail((v) => !v)}
          />
        )}
        {l.type === "PDF" && (
          <PDFViewer
            l={l}
            position={(tag) => {
              posRef.current = tag;
            }}
          />
        )}
        {l.type === "Slides" && (
          <Gallery
            l={l}
            position={(tag) => {
              posRef.current = tag;
            }}
          />
        )}
        {l.type === "Quiz" && (
          <Quiz
            courseId={c.id}
            l={l}
            done={isDone}
            complete={() => toggleComplete(c.id, l.id)}
          />
        )}

        <div className="row spread">
          <button
            type="button"
            className="btn soft sm"
            disabled={idx <= 0}
            onClick={() => selectLesson(all[idx - 1])}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            className="btn soft sm"
            disabled={idx >= all.length - 1}
            onClick={() => selectLesson(all[idx + 1])}
          >
            Next Lesson
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <Tabs
          label="Lesson notes and discussion"
          items={tabs}
          active={tab}
          onSelect={setTab}
        />
      </div>
    </div>
  );
}

export default function Player({ id }: { id: string }) {
  const { course, ready } = useCourse(id);
  if (!ready && id === "studio") {
    return (
      <div className="page-wrap">
        <p className="muted">Loading lesson studio...</p>
      </div>
    );
  }
  if (!course) {
    return (
      <div className="page-wrap">
        <Empty
          title="Course not found"
          body="This course could not be found."
        >
          <Link href="/courses/" prefetch={false} className="btn primary">
            Browse Courses
          </Link>
        </Empty>
      </div>
    );
  }
  return <StudioWorkspace c={course} />;
}
