"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers3 } from "lucide-react";
import { coursePath, learningTracks, lessons } from "../../data";
import { useStore } from "../../store";
import { Bar } from "../../ui";

export default function PathsPage() {
  const { courses, s, progress, trackProgress, enrollTrack } = useStore();

  return (
    <div className="page-wrap">
      <header className="studio-welcome">
        <div>
          <h1 id="main-heading" tabIndex={-1}>
            Guided <span className="serif-accent">tracks</span>
          </h1>
          <p>
            Follow curated sequences combining multiple courses into one focused
            curriculum.
          </p>
        </div>
      </header>

      <div style={{ display: "grid", gap: "1.5rem" }}>
        {learningTracks.map((track) => {
          const trackCourses = track.courseIds
            .map((id) => courses.find((c) => c.id === id))
            .filter((c): c is NonNullable<typeof c> => Boolean(c));
          const pct = trackProgress(track);
          const allEnrolled = track.courseIds.every((id) =>
            s.enrolled.includes(id),
          );

          return (
            <section
              key={track.id}
              style={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: "0.9rem",
                overflow: "hidden",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                className="row spread"
                style={{
                  padding: "1.25rem 1.4rem",
                  borderBlockEnd: "1px solid var(--line)",
                  background: "var(--rail)",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div style={{ display: "grid", gap: "0.3rem" }}>
                  <span className="muted" style={{ fontSize: "0.82rem" }}>
                    {track.duration}
                  </span>
                  <h2 style={{ fontSize: "1.35rem" }}>{track.title}</h2>
                  <p className="muted" style={{ maxWidth: "62ch" }}>
                    {track.tagline}
                  </p>
                </div>

                <div style={{ display: "grid", gap: "0.5rem", minInlineSize: "13.5rem" }}>
                  <div className="row spread" style={{ fontSize: "0.82rem" }}>
                    <span className="muted">Completion</span>
                    <strong>{pct}%</strong>
                  </div>
                  <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />
                  <button
                    type="button"
                    className={allEnrolled ? "btn soft sm" : "btn primary sm"}
                    onClick={() => enrollTrack(track)}
                  >
                    <Layers3 size={15} aria-hidden="true" />
                    {allEnrolled ? "Track Active" : "Enroll in Track"}
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "1rem",
                  padding: "1.25rem 1.4rem",
                }}
              >
                {trackCourses.map((c, idx) => {
                  const cp = progress(c);
                  const enrolled = s.enrolled.includes(c.id);
                  return (
                    <article
                      key={c.id}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: "0.7rem",
                        padding: "1.05rem",
                        background: "var(--bg)",
                        display: "grid",
                        gap: "0.65rem",
                        alignContent: "space-between",
                      }}
                    >
                      <div style={{ display: "grid", gap: "0.35rem" }}>
                        <div className="row spread">
                          <span
                            style={{
                              color: "var(--primary)",
                              fontSize: "0.8rem",
                              fontWeight: 600,
                            }}
                          >
                            Course {idx + 1} · {c.category}
                          </span>
                          {cp === 100 && (
                            <CheckCircle2
                              size={16}
                              style={{ color: "var(--teal)" }}
                              aria-label="Completed"
                            />
                          )}
                        </div>
                        <h3 style={{ fontSize: "1.06rem" }}>{c.title}</h3>
                        <p className="muted" style={{ fontSize: "0.86rem" }}>
                          {lessons(c).length} lessons · {c.instructor}
                        </p>
                      </div>

                      <div style={{ display: "grid", gap: "0.5rem" }}>
                        {enrolled && (
                          <Bar value={cp} tone={cp === 100 ? "teal" : "primary"} />
                        )}
                        <Link
                          href={coursePath(c, enrolled)}
                          prefetch={false}
                          className="text-link"
                          style={{ fontSize: "0.86rem" }}
                        >
                          {enrolled ? `Continue (${cp}%)` : "View syllabus"}
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
