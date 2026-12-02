"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import {
  Course,
  Format,
  Lesson,
  Module,
  categories,
  coursePath,
  lessons,
} from "../../data";
import { useStore } from "../../store";
import { CourseLedgerTable, MediaIcon, Modal } from "../../ui";
import { saveFile } from "../../files";
import { attachFormValidationSync } from "../../platform";

function uid() {
  return crypto.randomUUID();
}

function blankLesson(type: Format): Lesson {
  return {
    id: uid(),
    title: "",
    type,
    summary: "",
    ...(type === "Video"
      ? { seconds: 45, src: "/media/unit-economics/demo.mp4" }
      : type === "PDF"
        ? { pages: 3, src: "/media/unit-economics/workbook.pdf", download: true }
        : type === "Slides"
          ? {
              images: [
                {
                  src: "/media/unit-economics/slide-1.webp",
                  caption: "Reference overview diagram",
                },
              ],
            }
          : {
              questions: [
                {
                  prompt: "Which practice keeps cohort reporting accurate?",
                  choices: [
                    "Separate initial acquisition payback from later expansion",
                    "Blend all renewal dates into one cohort",
                    "Exclude direct delivery costs",
                  ],
                  answer: 0,
                  why: "Isolating initial cohort payback reveals true channel efficiency.",
                },
              ],
            }),
  };
}

function CourseBuilderModal({
  course,
  onClose,
}: {
  course?: Course;
  onClose: () => void;
}) {
  const { change, toast } = useStore();
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<Course>(() =>
    course
      ? structuredClone(course)
      : {
          id: uid(),
          title: "",
          category: categories[0],
          level: "Intermediate",
          price: 49,
          instructor: "Anika Rahman",
          initials: "AR",
          role: "Instructor",
          rating: 0,
          reviews: 0,
          students: 0,
          updated: new Date().toISOString().slice(0, 10),
          description: "",
          outcomes: ["Apply practical frameworks with structured templates"],
          art: "/media/interface-craft/cover.webp",
          modules: [
            {
              id: uid(),
              name: "Part 1 · Core Lesson",
              lessons: [blankLesson("Video")],
            },
          ],
          custom: true,
        },
  );
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    return attachFormValidationSync(formRef.current);
  }, []);

  function patch(v: Partial<Course>) {
    setDraft((prev) => ({ ...prev, ...v }));
  }

  function updateModule(mid: string, v: Partial<Module>) {
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === mid ? { ...m, ...v } : m)),
    }));
  }

  function updateLesson(mid: string, lid: string, v: Partial<Lesson>) {
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) =>
        m.id === mid
          ? {
              ...m,
              lessons: m.lessons.map((l) => (l.id === lid ? { ...l, ...v } : l)),
            }
          : m,
      ),
    }));
  }

  async function handleUpload(task: () => Promise<void>) {
    setBusy(true);
    setUploadError("");
    try {
      await task();
    } catch {
      setUploadError("Could not store uploaded file in browser storage.");
    } finally {
      setBusy(false);
    }
  }

  function submitCourse(e: React.FormEvent) {
    e.preventDefault();
    const form = formRef.current;
    if (form && !form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const cleaned: Course = {
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      outcomes: draft.outcomes.map((o) => o.trim()).filter(Boolean),
      modules: draft.modules.map((m, mi) => ({
        ...m,
        name: m.name.trim() || `Part ${mi + 1}`,
        lessons: m.lessons.map((l, li) => ({
          ...l,
          title: l.title.trim() || `Lesson ${li + 1}`,
          summary: l.summary.trim() || "Course lesson.",
        })),
      })),
    };

    change((prev) => {
      const exists = prev.custom.some((x) => x.id === cleaned.id);
      return {
        ...prev,
        enrolled: prev.enrolled.includes(cleaned.id)
          ? prev.enrolled
          : [...prev.enrolled, cleaned.id],
        custom: exists
          ? prev.custom.map((x) => (x.id === cleaned.id ? cleaned : x))
          : [cleaned, ...prev.custom],
      };
    });
    toast(course ? "Course updated." : "New course published.");
    onClose();
  }

  return (
    <Modal
      wide
      title={course ? "Edit Course" : "Create New Course"}
      onClose={onClose}
    >
      <form
        ref={formRef}
        onSubmit={submitCourse}
        noValidate
        style={{ display: "grid", gap: "1.1rem" }}
      >
        <div className="field-group">
          <label htmlFor="builder-title">Course Title</label>
          <span id="title-hint" className="field-hint">
            Clear descriptive title (minimum 5 characters)
          </span>
          <input
            id="builder-title"
            className="input-box"
            required
            minLength={5}
            autoFocus
            aria-describedby="title-hint"
            data-error="title-err"
            placeholder="Capacity Planning & Forecasting"
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
          <div id="title-err" className="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            Enter a course title of at least 5 characters.
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "0.85rem",
          }}
        >
          <div className="field-group">
            <label htmlFor="builder-category">Topic</label>
            <select
              id="builder-category"
              className="select-box"
              value={draft.category}
              onChange={(e) => patch({ category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="builder-level">Level</label>
            <select
              id="builder-level"
              className="select-box"
              value={draft.level}
              onChange={(e) =>
                patch({ level: e.target.value as Course["level"] })
              }
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="builder-price">Price ($ USD)</label>
            <input
              id="builder-price"
              type="number"
              min={0}
              max={999}
              className="input-box"
              value={draft.price}
              onChange={(e) => patch({ price: Number(e.target.value) || 0 })}
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="builder-desc">Summary</label>
          <span id="desc-hint" className="field-hint">
            Short overview shown on catalog cards (minimum 15 characters)
          </span>
          <textarea
            id="builder-desc"
            className="textarea-box"
            required
            minLength={15}
            aria-describedby="desc-hint"
            data-error="desc-err"
            placeholder="Learn how to link operational capacity plans with quarterly targets..."
            value={draft.description}
            onChange={(e) => patch({ description: e.target.value })}
          />
          <div id="desc-err" className="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            Provide a course summary of at least 15 characters.
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="builder-cover-upload">
            Cover Image Upload (stored locally)
          </label>
          <input
            id="builder-cover-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              void handleUpload(async () => {
                const key = await saveFile(f);
                patch({ art: key });
              });
            }}
          />
        </div>

        <div style={{ display: "grid", gap: "0.75rem" }}>
          <div className="row spread">
            <strong style={{ fontSize: "0.9rem" }}>Syllabus &amp; Lessons</strong>
            <button
              type="button"
              className="btn soft sm"
              onClick={() =>
                patch({
                  modules: [
                    ...draft.modules,
                    {
                      id: uid(),
                      name: `Part ${draft.modules.length + 1}`,
                      lessons: [blankLesson("PDF")],
                    },
                  ],
                })
              }
            >
              <Plus size={14} aria-hidden="true" />
              Add Section
            </button>
          </div>

          {draft.modules.map((mod) => (
            <div
              key={mod.id}
              style={{
                border: "1px solid var(--line)",
                borderRadius: "0.65rem",
                padding: "0.85rem",
                background: "var(--bg)",
                display: "grid",
                gap: "0.65rem",
              }}
            >
              <div className="row spread">
                <input
                  type="text"
                  className="input-box"
                  aria-label="Section name"
                  value={mod.name}
                  onChange={(e) => updateModule(mod.id, { name: e.target.value })}
                />
                <button
                  type="button"
                  className="btn soft sm"
                  onClick={() =>
                    updateModule(mod.id, {
                      lessons: [...mod.lessons, blankLesson("Video")],
                    })
                  }
                >
                  <Plus size={14} aria-hidden="true" />
                  Lesson
                </button>
              </div>

              {mod.lessons.map((les) => (
                <div
                  key={les.id}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: "0.5rem",
                    padding: "0.7rem",
                    background: "var(--surface)",
                    display: "grid",
                    gap: "0.55rem",
                  }}
                >
                  <div className="row" style={{ flexWrap: "wrap" }}>
                    <MediaIcon type={les.type} size={16} />
                    <input
                      type="text"
                      className="input-box grow"
                      required
                      aria-label="Lesson title"
                      placeholder="Lesson title"
                      value={les.title}
                      onChange={(e) =>
                        updateLesson(mod.id, les.id, { title: e.target.value })
                      }
                    />
                    <select
                      className="select-box"
                      style={{ inlineSize: "auto" }}
                      aria-label="Lesson format"
                      value={les.type}
                      onChange={(e) => {
                        const fmt = e.target.value as Format;
                        updateLesson(mod.id, les.id, {
                          ...blankLesson(fmt),
                          id: les.id,
                          title: les.title,
                          summary: les.summary,
                        });
                      }}
                    >
                      <option value="Video">Video</option>
                      <option value="PDF">PDF</option>
                      <option value="Slides">Slides</option>
                      <option value="Quiz">Quiz</option>
                    </select>
                  </div>

                  {(les.type === "Video" || les.type === "PDF") && (
                    <div className="row" style={{ flexWrap: "wrap", fontSize: "0.84rem" }}>
                      <span className="muted">Upload {les.type}:</span>
                      <input
                        type="file"
                        accept={les.type === "Video" ? "video/*" : "application/pdf"}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          void handleUpload(async () => {
                            const key = await saveFile(f);
                            updateLesson(mod.id, les.id, { src: key });
                          });
                        }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {uploadError && (
          <p style={{ color: "var(--danger)", fontSize: "0.88rem" }}>
            {uploadError}
          </p>
        )}

        <div className="row spread">
          <button type="button" className="btn soft" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={busy}>
            <Save size={15} aria-hidden="true" />
            {busy ? "Saving..." : course ? "Save Changes" : "Publish Course"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function InstructorPage() {
  const { courses, change, toast } = useStore();
  const [editing, setEditing] = useState<Course | undefined>();
  const [modalOpen, setModalOpen] = useState(false);

  const totalLearners = courses.reduce((sum, c) => sum + c.students, 0);
  const totalLessons = courses.reduce((sum, c) => sum + lessons(c).length, 0);
  const customCount = courses.filter((c) => c.custom).length;

  function removeCustom(id: string) {
    change((prev) => ({
      ...prev,
      custom: prev.custom.filter((c) => c.id !== id),
      enrolled: prev.enrolled.filter((x) => x !== id),
    }));
    toast("Custom course removed.");
  }

  return (
    <div className="page-wrap">
      <header className="studio-welcome">
        <div>
          <h1 id="main-heading" tabIndex={-1}>
            Course <span className="serif-accent">Studio</span>
          </h1>
          <p>
            Create multi-format courses with local video or PDF uploads and review
            catalog enrollment metrics.
          </p>
        </div>

        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setEditing(undefined);
            setModalOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          New Course
        </button>
      </header>

      <div className="summary-strip">
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <BookOpen size={14} aria-hidden="true" /> Published courses
          </span>
          <span className="summary-num">{courses.length}</span>
        </div>
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <Users size={14} aria-hidden="true" /> Enrolled learners
          </span>
          <span className="summary-num">{totalLearners.toLocaleString()}</span>
        </div>
        <div className="summary-cell">
          <span className="muted" style={{ fontSize: "0.8rem" }}>
            Total lessons
          </span>
          <span className="summary-num">{totalLessons}</span>
        </div>
        <div className="summary-cell">
          <span className="muted" style={{ fontSize: "0.8rem" }}>
            Custom courses
          </span>
          <span className="summary-num">{customCount}</span>
        </div>
      </div>

      <CourseLedgerTable
        courses={courses}
        caption="Course directory — sort columns or open any course in the player"
        onAction={(c) => (
          <div className="row">
            <Link
              href={coursePath(c, true)}
              prefetch={false}
              className="btn soft sm"
            >
              Open
            </Link>
            {c.custom && (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Edit ${c.title}`}
                  onClick={() => {
                    setEditing(c);
                    setModalOpen(true);
                  }}
                >
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${c.title}`}
                  onClick={() => removeCustom(c.id)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      />

      {modalOpen && (
        <CourseBuilderModal
          course={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(undefined);
          }}
        />
      )}
    </div>
  );
}
