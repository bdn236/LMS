"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Play } from "lucide-react";
import {
  categories,
  coursePath,
  learningTracks,
  lessons,
} from "../data";
import { useStore } from "../store";
import { Bar, CourseCard, MediaIcon, Tabs } from "../ui";
import { useFile } from "../files";

export default function Home() {
  const { courses, s, progress, trackProgress } = useStore();
  const [catTab, setCatTab] = useState("All");

  const activeCourse =
    courses.find((c) => c.id === s.recent) || courses[0];
  const activeArt = useFile(activeCourse.art);
  const allLessons = lessons(activeCourse);
  const nextLesson =
    allLessons.find((l) => l.id === s.last[activeCourse.id]) || allLessons[0];
  const pct = progress(activeCourse);
  const doneSet = new Set(s.done[activeCourse.id] || []);

  const tabItems = ["All", ...categories].map((cat) => {
    const filtered =
      cat === "All" ? courses : courses.filter((c) => c.category === cat);
    return {
      id: cat,
      label: cat === "All" ? `All (${filtered.length})` : cat,
      content: (
        <div className="course-grid" style={{ paddingTop: "0.25rem" }}>
          {filtered.map((c) => (
            <CourseCard key={c.id} c={c} learning={s.enrolled.includes(c.id)} />
          ))}
        </div>
      ),
    };
  });

  return (
    <div className="page-wrap">
      <header className="studio-welcome">
        <div>
          <h1 id="main-heading" tabIndex={-1}>
            Welcome back,{" "}
            <span className="serif-accent">
              {s.learnerName.split(" ")[0]}
            </span>
          </h1>
          <p>
            Pick up your current lesson or explore structured courses across
            finance, engineering, analytics, and design.
          </p>
        </div>
        <Link href="/courses/" prefetch={false} className="btn soft sm">
          All courses
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <section className="resume-stage" aria-label="Continue active course">
        <div className="resume-stage-copy">
          <div style={{ display: "grid", gap: "0.6rem" }}>
            <div className="row spread">
              <span
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  color: "var(--primary)",
                }}
              >
                Continue learning · {activeCourse.category}
              </span>
              <span className="muted" style={{ fontSize: "0.82rem" }}>
                {pct}% complete
              </span>
            </div>
            <h2 style={{ fontSize: "1.55rem" }}>{activeCourse.title}</h2>
            <p className="muted" style={{ fontSize: "0.94rem" }}>
              Up next: <strong style={{ color: "var(--ink)" }}>{nextLesson?.title}</strong>
            </p>
          </div>

          <div style={{ display: "grid", gap: "0.85rem" }}>
            <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />

            <div className="chapter-pills" aria-label="Course lessons">
              {allLessons.map((les) => {
                const isDone = doneSet.has(les.id);
                return (
                  <Link
                    key={les.id}
                    href={
                      coursePath(activeCourse, true) +
                      (activeCourse.custom ? "&" : "?") +
                      "lesson=" +
                      les.id
                    }
                    prefetch={false}
                    className="chapter-pill"
                  >
                    {isDone ? (
                      <Check
                        size={13}
                        style={{ color: "var(--teal)" }}
                        aria-hidden="true"
                      />
                    ) : (
                      <MediaIcon type={les.type} size={13} />
                    )}
                    <span>{les.title}</span>
                  </Link>
                );
              })}
            </div>

            <div className="row" style={{ flexWrap: "wrap", paddingTop: "0.2rem" }}>
              <Link
                href={coursePath(activeCourse, true)}
                prefetch={false}
                className="btn primary"
              >
                <Play size={15} aria-hidden="true" />
                Resume Lesson
              </Link>
              <Link
                href={coursePath(activeCourse, false)}
                prefetch={false}
                className="btn soft"
              >
                View Syllabus
              </Link>
            </div>
          </div>
        </div>

        <div className="resume-stage-media">
          <img
            src={activeArt || activeCourse.art}
            alt=""
            width={640}
            height={420}
          />
        </div>
      </section>

      <section aria-label="Learning tracks">
        <div className="section-head">
          <div>
            <h2>Guided tracks</h2>
            <p className="muted" style={{ fontSize: "0.92rem", marginTop: "0.2rem" }}>
              Paired courses organized around cohesive skills.
            </p>
          </div>
          <Link href="/paths/" prefetch={false} className="text-link">
            View all tracks
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="track-shelf">
          {learningTracks.map((t) => {
            const tp = trackProgress(t);
            return (
              <Link
                key={t.id}
                href="/paths/"
                prefetch={false}
                className="track-tile"
              >
                <div style={{ display: "grid", gap: "0.35rem" }}>
                  <span className="muted" style={{ fontSize: "0.8rem" }}>
                    {t.duration}
                  </span>
                  <h3 style={{ fontSize: "1.08rem" }}>{t.title}</h3>
                  <p className="muted" style={{ fontSize: "0.88rem" }}>
                    {t.tagline}
                  </p>
                </div>
                <div style={{ display: "grid", gap: "0.3rem" }}>
                  <div className="row spread" style={{ fontSize: "0.78rem" }}>
                    <span className="muted">Track progress</span>
                    <strong>{tp}%</strong>
                  </div>
                  <Bar value={tp} tone={tp === 100 ? "teal" : "primary"} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-label="Explore courses">
        <div className="section-head">
          <div>
            <h2>Courses</h2>
            <p className="muted" style={{ fontSize: "0.92rem", marginTop: "0.2rem" }}>
              Video briefings, interactive PDF workbooks, diagrams, and checks.
            </p>
          </div>
          <Link href="/courses/" prefetch={false} className="text-link">
            Open catalog
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <Tabs
          label="Filter courses by topic"
          items={tabItems}
          active={catTab}
          onSelect={setCatTab}
        />
      </section>
    </div>
  );
}
