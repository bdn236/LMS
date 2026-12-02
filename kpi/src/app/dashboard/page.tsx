"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCheck,
  Clock3,
  Download,
  Flame,
  Play,
} from "lucide-react";
import { Course, coursePath, lessons } from "../../data";
import { useStore } from "../../store";
import {
  Bar,
  CourseCard,
  CourseLedgerTable,
  Empty,
  Tabs,
} from "../../ui";
import { useFile } from "../../files";

function downloadKpiCertificate(c: Course, learnerName: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#F7F6F2";
  ctx.fillRect(0, 0, 1600, 960);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(72, 72, 1456, 816);
  ctx.strokeStyle = "#D5D2C8";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, 1456, 816);

  ctx.fillStyle = "#145261";
  ctx.fillRect(72, 72, 1456, 18);

  ctx.fillStyle = "#145261";
  ctx.font = "600 24px sans-serif";
  ctx.fillText("KPI LEARNING  ·  CERTIFICATE OF COMPLETION", 148, 178);

  ctx.fillStyle = "#181A1F";
  ctx.font = "600 64px sans-serif";
  ctx.fillText("Certificate of Mastery", 148, 286);

  ctx.fillStyle = "#5C5F68";
  ctx.font = "400 26px sans-serif";
  ctx.fillText("Awarded to", 148, 390);

  ctx.fillStyle = "#181A1F";
  ctx.font = "600 56px sans-serif";
  ctx.fillText(learnerName, 148, 464);

  ctx.fillStyle = "#5C5F68";
  ctx.font = "400 26px sans-serif";
  ctx.fillText(
    "for completing all lessons, workbooks, and assessments in",
    148,
    542,
  );

  ctx.fillStyle = "#145261";
  ctx.font = "600 44px sans-serif";
  ctx.fillText(c.title, 148, 616, 1300);

  ctx.strokeStyle = "#E5E2D9";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(148, 706);
  ctx.lineTo(1452, 706);
  ctx.stroke();

  ctx.fillStyle = "#181A1F";
  ctx.font = "500 24px sans-serif";
  ctx.fillText(`Instructor: ${c.instructor}`, 148, 768);
  ctx.fillText(
    `Issued ${new Date().toLocaleDateString("en-CA")}`,
    1240,
    768,
  );

  const a = document.createElement("a");
  a.download = `kpi-${c.id}-certificate.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

export default function DashboardPage() {
  const { courses, s, progress } = useStore();
  const [tab, setTab] = useState("progress");

  const enrolled = courses.filter((c) => s.enrolled.includes(c.id));
  const completed = enrolled.filter((c) => progress(c) === 100);
  const inProgress = enrolled.filter((c) => progress(c) < 100);
  const saved = courses.filter((c) => s.saved.includes(c.id));

  const recent = enrolled.find((c) => c.id === s.recent) || enrolled[0];
  const recentArt = useFile(recent?.art);
  const activeLesson =
    recent &&
    (lessons(recent).find((l) => l.id === s.last[recent.id]) ||
      lessons(recent)[0]);

  const completedLessons = enrolled.flatMap((c) =>
    lessons(c).filter((l) => s.done[c.id]?.includes(l.id)),
  );
  const pagesReviewed = completedLessons.reduce((acc, l) => acc + (l.pages || 0), 0);
  const scoreValues = Object.values(s.scores);
  const avgScore = scoreValues.length
    ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
    : 0;

  const activeDays = new Set(s.activity.map((a) => a.day));
  const last14 = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - idx));
    const key = d.toLocaleDateString("en-CA");
    return { key, active: activeDays.has(key) };
  });

  function renderGrid(list: Course[], emptyTitle: string, emptyBody: string) {
    if (!list.length) {
      return (
        <Empty title={emptyTitle} body={emptyBody}>
          <Link href="/courses/" prefetch={false} className="btn soft">
            Browse Courses
          </Link>
        </Empty>
      );
    }
    return (
      <div className="course-grid" style={{ paddingTop: "0.25rem" }}>
        {list.map((c) => (
          <div key={c.id} style={{ display: "grid", gap: "0.55rem" }}>
            <CourseCard c={c} learning={s.enrolled.includes(c.id)} />
            {progress(c) === 100 && (
              <button
                type="button"
                className="btn soft sm full"
                onClick={() => downloadKpiCertificate(c, s.learnerName)}
              >
                <Download size={15} aria-hidden="true" />
                Download Certificate
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  const tabs = [
    {
      id: "progress",
      label: `In Progress (${inProgress.length})`,
      content: renderGrid(
        inProgress,
        "Nothing in progress",
        "Enroll in a course to track lessons and workbook notes here.",
      ),
    },
    {
      id: "completed",
      label: `Completed (${completed.length})`,
      content: renderGrid(
        completed,
        "No finished courses yet",
        "Complete all lessons and pass the knowledge check to download your certificate.",
      ),
    },
    {
      id: "saved",
      label: `Saved (${saved.length})`,
      content: renderGrid(
        saved,
        "No bookmarked courses",
        "Bookmark any course from the catalog to save it for later.",
      ),
    },
    {
      id: "table",
      label: "Table View",
      content: (
        <div style={{ paddingTop: "0.25rem" }}>
          <CourseLedgerTable
            courses={enrolled}
            caption="Your enrolled courses"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="page-wrap">
      <header className="studio-welcome">
        <div>
          <h1 id="main-heading" tabIndex={-1}>
            My <span className="serif-accent">Workspace</span>
          </h1>
          <p>
            {s.learnerName} · {s.learnerRole}
          </p>
        </div>
        <Link href="/courses/" prefetch={false} className="btn primary sm">
          <BookOpen size={15} aria-hidden="true" />
          Browse Courses
        </Link>
      </header>

      <div className="summary-strip">
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <BookOpen size={14} aria-hidden="true" /> Active courses
          </span>
          <span className="summary-num">{enrolled.length}</span>
        </div>
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <CheckCheck size={14} aria-hidden="true" /> Lessons done
          </span>
          <span className="summary-num">{completedLessons.length}</span>
        </div>
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <Clock3 size={14} aria-hidden="true" /> Workbook pages
          </span>
          <span className="summary-num">{pagesReviewed}</span>
        </div>
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <Award size={14} aria-hidden="true" /> Quiz average
          </span>
          <span className="summary-num">{avgScore ? `${avgScore}%` : "—"}</span>
        </div>
        <div className="summary-cell">
          <span className="row muted" style={{ fontSize: "0.8rem" }}>
            <Flame size={14} style={{ color: "var(--accent)" }} aria-hidden="true" /> Last 14 days
          </span>
          <div className="streak-strip" aria-label="14-day study cadence">
            {last14.map((d) => (
              <span
                key={d.key}
                title={d.key}
                className={d.active ? "streak-cell active" : "streak-cell"}
              />
            ))}
          </div>
        </div>
      </div>

      {recent && (
        <section
          aria-label="Resume current course"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: "0.85rem",
            padding: "1.15rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.25rem",
            alignItems: "center",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="row" style={{ gap: "1rem" }}>
            <img
              src={recentArt || recent.art}
              alt=""
              width={132}
              height={82}
              style={{
                borderRadius: "0.5rem",
                objectFit: "cover",
              }}
            />
            <div style={{ display: "grid", gap: "0.2rem" }}>
              <span style={{ color: "var(--primary)", fontSize: "0.8rem", fontWeight: 600 }}>
                Continue studying
              </span>
              <h2 style={{ fontSize: "1.18rem" }}>{recent.title}</h2>
              <p className="muted" style={{ fontSize: "0.88rem" }}>
                Next: {activeLesson?.title}
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gap: "0.65rem" }}>
            <div className="row spread" style={{ fontSize: "0.82rem" }}>
              <span className="muted">Completion</span>
              <strong>{progress(recent)}%</strong>
            </div>
            <Bar
              value={progress(recent)}
              tone={progress(recent) === 100 ? "teal" : "primary"}
            />
            <div style={{ justifySelf: "end" }}>
              <Link
                href={coursePath(recent, true)}
                prefetch={false}
                className="btn primary sm"
              >
                <Play size={15} aria-hidden="true" />
                Resume
              </Link>
            </div>
          </div>
        </section>
      )}

      <Tabs
        label="Your course lists"
        items={tabs}
        active={tab}
        onSelect={setTab}
      />
    </div>
  );
}
