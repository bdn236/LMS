"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Layers3,
  Play,
  Star,
} from "lucide-react";
import { coursePath, lessons, price } from "./data";
import { useCourse, useStore } from "./store";
import { Badge, Bar, Empty, MediaIcon, MonogramAvatar } from "./ui";
import { useFile } from "./files";

export default function CourseDetails({ id }: { id: string }) {
  const router = useRouter();
  const { course, ready } = useCourse(id);
  const { s, enroll, toggleSave, progress } = useStore();
  const accordionRef = useRef<HTMLElement>(null);
  const [allExpanded, setAllExpanded] = useState(true);

  const art = useFile(course?.art);

  if (!ready && id === "studio") {
    return (
      <div className="page-wrap">
        <p className="muted">Loading course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="page-wrap">
        <Empty
          title="Course not found"
          body="This course could not be found in the current catalog."
        >
          <Link href="/courses/" prefetch={false} className="btn primary">
            Browse Courses
          </Link>
        </Empty>
      </div>
    );
  }

  const enrolled = s.enrolled.includes(course.id);
  const saved = s.saved.includes(course.id);
  const pct = progress(course);
  const allLessons = lessons(course);

  function toggleAllModules() {
    const next = !allExpanded;
    setAllExpanded(next);
    const items = accordionRef.current?.querySelectorAll("details") || [];
    items.forEach((d) => {
      d.open = next;
    });
  }

  return (
    <div className="page-wrap detail-layout">
      <div style={{ display: "grid", gap: "1.85rem" }}>
        <nav
          aria-label="Breadcrumb"
          className="row muted"
          style={{ fontSize: "0.85rem" }}
        >
          <Link href="/courses/" prefetch={false} className="text-link">
            Courses
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{course.category}</span>
        </nav>

        <div style={{ display: "grid", gap: "0.85rem" }}>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <span className="media-badge">{course.category}</span>
            <span className="media-badge">{course.level}</span>
          </div>

          <h1
            id="main-heading"
            tabIndex={-1}
            style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.55rem)" }}
          >
            {course.title}
          </h1>

          <p className="muted" style={{ fontSize: "1.04rem", lineHeight: 1.6 }}>
            {course.description}
          </p>

          <div
            className="row"
            style={{ flexWrap: "wrap", gap: "1rem", fontSize: "0.9rem" }}
          >
            <span className="row">
              <MonogramAvatar initials={course.initials} size={30} />
              <span>
                <strong>{course.instructor}</strong> ·{" "}
                <span className="muted">{course.role}</span>
              </span>
            </span>
            <span className="row">
              <Star
                size={15}
                fill="currentColor"
                style={{ color: "var(--amber)" }}
                aria-hidden="true"
              />
              <strong>{course.rating ? course.rating.toFixed(1) : "New"}</strong>
              <span className="muted">
                ({course.reviews} reviews · {course.students.toLocaleString()} learners)
              </span>
            </span>
          </div>
        </div>

        <section style={{ display: "grid", gap: "0.85rem" }}>
          <h2 style={{ fontSize: "1.25rem" }}>What you will learn</h2>
          <ul className="outcome-list">
            {course.outcomes.map((item) => (
              <li key={item}>
                <Check
                  size={16}
                  style={{ color: "var(--teal)", flexShrink: 0, marginTop: "0.2rem" }}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          ref={accordionRef}
          className="kpi-accordion"
          aria-labelledby="syllabus-heading"
        >
          <div className="row spread">
            <h2 id="syllabus-heading" style={{ fontSize: "1.25rem" }}>
              Syllabus ({allLessons.length} lessons)
            </h2>
            <button
              type="button"
              className="btn soft sm"
              aria-expanded={allExpanded}
              onClick={toggleAllModules}
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          </div>

          {course.modules.map((mod) => (
            <details key={mod.id} open>
              <summary>{mod.name}</summary>
              <div className="accordion-body">
                <div style={{ display: "grid", gap: "0.5rem" }}>
                  {mod.lessons.map((les) => (
                    <div
                      key={les.id}
                      className="row spread"
                      style={{
                        padding: "0.65rem 0.75rem",
                        borderRadius: "0.5rem",
                        background: "var(--bg)",
                      }}
                    >
                      <div className="row">
                        <MediaIcon type={les.type} size={15} />
                        <div>
                          <div style={{ fontWeight: 500, fontSize: "0.92rem" }}>
                            {les.title}
                          </div>
                          <small className="muted">{les.summary}</small>
                        </div>
                      </div>
                      <Badge type={les.type} />
                    </div>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </section>
      </div>

      <aside className="detail-sidebar" aria-label="Enrollment options">
        <img
          src={art || course.art}
          alt=""
          width={640}
          height={400}
          style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover" }}
        />
        <div className="detail-sidebar-body">
          <div className="row spread">
            <span className="muted" style={{ fontSize: "0.85rem" }}>
              Self-paced studio
            </span>
            <strong style={{ fontSize: "1.35rem" }}>
              {enrolled ? `${pct}% done` : price(course.price)}
            </strong>
          </div>

          {enrolled && <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />}

          <button
            type="button"
            className="btn primary full"
            onClick={() => {
              if (!enrolled) enroll(course.id);
              router.push(coursePath(course, true));
            }}
          >
            <Play size={16} aria-hidden="true" />
            {enrolled ? "Continue Course" : "Enroll & Start"}
          </button>

          <button
            type="button"
            className="btn soft full"
            aria-pressed={saved}
            onClick={() => toggleSave(course.id)}
          >
            <Bookmark
              size={16}
              fill={saved ? "currentColor" : "none"}
              aria-hidden="true"
            />
            {saved ? "Saved in Bookmarks" : "Save for Later"}
          </button>

          <div
            style={{
              display: "grid",
              gap: "0.5rem",
              borderBlockStart: "1px solid var(--line)",
              paddingTop: "0.85rem",
              fontSize: "0.86rem",
            }}
            className="muted"
          >
            <div className="row spread">
              <span className="row">
                <Clock3 size={15} aria-hidden="true" /> Formats
              </span>
              <strong style={{ color: "var(--ink)" }}>Video · PDF · Slides · Quiz</strong>
            </div>
            <div className="row spread">
              <span className="row">
                <FileText size={15} aria-hidden="true" /> Updated
              </span>
              <strong style={{ color: "var(--ink)" }}>{course.updated}</strong>
            </div>
            <div className="row spread">
              <span className="row">
                <Layers3 size={15} aria-hidden="true" /> Certificate
              </span>
              <strong style={{ color: "var(--ink)" }}>Included upon completion</strong>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
