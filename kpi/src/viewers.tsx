"use client";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  Expand,
  Maximize,
  PanelLeft,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Lesson, clock } from "./data";
import { useFile } from "./files";
import { useStore } from "./store";
import { Bar, Modal } from "./ui";

type Cue = { start: number; end: number; text: string };

function parseVttTime(raw: string): number {
  const parts = raw.trim().split(":");
  if (parts.length === 3) {
    return (
      Number(parts[0]) * 3600 +
      Number(parts[1]) * 60 +
      Number(parts[2].replace(",", "."))
    );
  }
  if (parts.length === 2) {
    return Number(parts[0]) * 60 + Number(parts[1].replace(",", "."));
  }
  return 0;
}

function parseVtt(text: string): Cue[] {
  const blocks = text.replace(/\r/g, "").split(/\n\n+/);
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block.trim().split("\n");
    const tsIdx = lines.findIndex((ln) => ln.includes("-->"));
    if (tsIdx === -1) continue;
    const [a, b] = lines[tsIdx].split("-->");
    const body = lines.slice(tsIdx + 1).join(" ").trim();
    if (!body) continue;
    cues.push({
      start: parseVttTime(a),
      end: parseVttTime(b.split(" ")[0]),
      text: body,
    });
  }
  return cues;
}

function toggleFullscreen(node: HTMLElement | null) {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else node?.requestFullscreen?.().catch(() => {});
}

export function VideoViewer({
  l,
  position,
  theater,
}: {
  l: Lesson;
  position: (tag: string) => void;
  theater: () => void;
}) {
  const src = useFile(l.src);
  const v = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setTime] = useState(0);
  const [d, setDuration] = useState(l.seconds || 45);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);
  const [cc, setCC] = useState(true);
  const [cues, setCues] = useState<Cue[]>([]);

  const isSeedVideo = Boolean(src?.endsWith("/demo.mp4"));
  const vttUrl = isSeedVideo ? src?.replace("demo.mp4", "captions.vtt") : "";
  const posterUrl = isSeedVideo ? src?.replace("demo.mp4", "cover.webp") : undefined;
  const chapters = isSeedVideo ? [0, 15, 30] : [];

  useEffect(() => {
    if (!vttUrl) {
      setCues([]);
      return;
    }
    let alive = true;
    fetch(vttUrl)
      .then((res) => (res.ok ? res.text() : ""))
      .then((txt) => {
        if (alive && txt) setCues(parseVtt(txt));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [vttUrl]);

  function playToggle() {
    if (!v.current) return;
    if (playing) v.current.pause();
    else v.current.play().catch(() => setError(true));
  }

  function seekTo(sec: number) {
    if (!v.current) return;
    v.current.currentTime = sec;
    setTime(sec);
    position(clock(sec));
  }

  return (
    <div
      className={cues.length ? "video-stage-grid" : "video-stage-grid no-transcript"}
      ref={box}
    >
      <div className="video-frame">
        <div className="video-surface">
          <video
            ref={v}
            src={src}
            width={960}
            height={540}
            poster={posterUrl}
            playsInline
            preload="auto"
            onClick={playToggle}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || l.seconds || 45);
              if (e.currentTarget.textTracks[0]) {
                e.currentTarget.textTracks[0].mode = cc ? "showing" : "hidden";
              }
            }}
            onTimeUpdate={(e) => {
              const cur = e.currentTarget.currentTime;
              setTime(cur);
              position(clock(cur));
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setError(true)}
          >
            {vttUrl && (
              <track
                kind="captions"
                srcLang="en"
                label="English"
                src={vttUrl}
                default
              />
            )}
          </video>

          {error ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                padding: "1rem",
              }}
            >
              This video asset could not be loaded.
            </div>
          ) : (
            !playing && (
              <button
                type="button"
                className="big-play"
                onClick={playToggle}
                aria-label="Play lecture video"
              >
                <Play fill="currentColor" aria-hidden="true" />
              </button>
            )
          )}
        </div>

        <div className="video-controls">
          <div className="timeline-track">
            <input
              aria-label="Seek video timeline"
              type="range"
              min="0"
              max={d}
              step="0.1"
              value={t}
              onChange={(e) => seekTo(Number(e.target.value))}
            />
            {chapters.slice(1).map((cp, idx) => (
              <button
                key={cp}
                type="button"
                className="chapter-marker"
                style={{ left: `${(cp / d) * 100}%` }}
                aria-label={`Jump to chapter ${idx + 2}`}
                onClick={() => seekTo(cp)}
              />
            ))}
          </div>

          <div className="row">
            <button
              type="button"
              className="icon-btn"
              style={{ color: "#f2f2ee" }}
              aria-label={playing ? "Pause" : "Play"}
              onClick={playToggle}
            >
              {playing ? (
                <Pause size={16} aria-hidden="true" />
              ) : (
                <Play size={16} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ color: "#f2f2ee" }}
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={() => {
                if (v.current) v.current.muted = !muted;
                setMuted(!muted);
              }}
            >
              {muted ? (
                <VolumeX size={16} aria-hidden="true" />
              ) : (
                <Volume2 size={16} aria-hidden="true" />
              )}
            </button>
            <small className="mono">
              {clock(t)} / {clock(d)}
            </small>
            <div className="grow" />
            {vttUrl && (
              <button
                type="button"
                className="btn sm"
                style={{
                  minBlockSize: "1.9rem",
                  background: cc ? "var(--primary)" : "transparent",
                  color: "#ffffff",
                  borderColor: "#495163",
                }}
                aria-pressed={cc}
                aria-label="Toggle captions"
                onClick={() => {
                  const next = !cc;
                  if (v.current?.textTracks[0]) {
                    v.current.textTracks[0].mode = next ? "showing" : "hidden";
                  }
                  setCC(next);
                }}
              >
                CC
              </button>
            )}
            <select
              aria-label="Playback speed"
              defaultValue="1"
              style={{
                background: "#1d212a",
                color: "#f2f2ee",
                border: "1px solid #495163",
                borderRadius: "0.3rem",
                padding: "0.2rem 0.4rem",
                fontSize: "0.82rem",
              }}
              onChange={(e) => {
                if (v.current) v.current.playbackRate = Number(e.target.value);
              }}
            >
              {[1, 1.25, 1.5, 2].map((spd) => (
                <option key={spd} value={spd}>
                  {spd}x
                </option>
              ))}
            </select>
            <button
              type="button"
              className="icon-btn"
              style={{ color: "#f2f2ee" }}
              aria-label="Toggle theater mode"
              onClick={theater}
            >
              <Columns2 size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ color: "#f2f2ee" }}
              aria-label="Fullscreen video"
              onClick={() => toggleFullscreen(box.current)}
            >
              <Expand size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {cues.length > 0 && (
        <aside className="transcript-box" aria-label="Interactive lecture transcript">
          <div
            className="row spread"
            style={{
              padding: "0.65rem 0.85rem",
              borderBlockEnd: "1px solid var(--line)",
              background: "var(--rail)",
            }}
          >
            <strong style={{ fontSize: "0.84rem" }}>Transcript</strong>
            <span className="muted" style={{ fontSize: "0.78rem" }}>
              {cues.length} lines
            </span>
          </div>
          <div className="transcript-list">
            {cues.map((cue, idx) => {
              const isActive = t >= cue.start && t < cue.end;
              return (
                <button
                  key={idx}
                  type="button"
                  className={isActive ? "cue-btn active" : "cue-btn"}
                  onClick={() => seekTo(cue.start)}
                >
                  <span style={{ color: "var(--primary)", fontSize: "0.78rem", fontWeight: 600 }}>
                    {clock(cue.start)}
                  </span>
                  <span>{cue.text}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
}

function PdfPage({
  doc,
  page,
  small = false,
}: {
  doc: PDFDocumentProxy;
  page: number;
  small?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    let task:
      | ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]>
      | undefined;

    doc
      .getPage(page)
      .then((p) => {
        if (!active || !ref.current) return;
        const viewport = p.getViewport({ scale: small ? 0.22 : 1.65 });
        const canvas = ref.current;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        task = p.render({ canvas, viewport });
        task.promise.catch(() => {});
      })
      .catch(() => {});

    return () => {
      active = false;
      task?.cancel();
    };
  }, [doc, page, small]);

  return <canvas aria-label={`Document page ${page}`} ref={ref} />;
}

export function PDFViewer({
  l,
  position,
}: {
  l: Lesson;
  position: (s: string) => void;
}) {
  const src = useFile(l.src);
  const box = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState("Fit Width");
  const [showThumbs, setShowThumbs] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!src) return;
    let alive = true;
    let task: ReturnType<(typeof import("pdfjs-dist"))["getDocument"]> | undefined;

    import("pdfjs-dist")
      .then((pdf) => {
        if (!alive) return;
        pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        task = pdf.getDocument({ url: src });
        return task.promise.then((d) => {
          if (alive) {
            setDoc(d);
            setPage(1);
            setFailed(false);
          }
        });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
      task?.destroy().catch(() => {});
    };
  }, [src]);

  const total = doc?.numPages || l.pages || 1;
  function go(p: number) {
    setPage(p);
    position(`Page ${p}`);
  }

  return (
    <div className="reader-shell" ref={box}>
      <div className="reader-toolbar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Toggle page thumbnails"
          aria-pressed={showThumbs}
          onClick={() => setShowThumbs(!showThumbs)}
        >
          <PanelLeft size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-btn"
          disabled={page <= 1}
          aria-label="Previous page"
          onClick={() => go(page - 1)}
        >
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <span className="mono" style={{ fontSize: "0.8rem" }}>
          Page {page} / {total}
        </span>
        <button
          type="button"
          className="icon-btn"
          disabled={page >= total}
          aria-label="Next page"
          onClick={() => go(page + 1)}
        >
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <div className="grow" />
        <select
          aria-label="Document zoom"
          className="select-box"
          style={{ inlineSize: "auto", minBlockSize: "2.1rem", padding: "0.2rem 0.5rem" }}
          value={zoom}
          onChange={(e) => setZoom(e.target.value)}
        >
          {["75%", "100%", "125%", "Fit Width"].map((z) => (
            <option key={z}>{z}</option>
          ))}
        </select>
        <button
          type="button"
          className="icon-btn"
          aria-label="Fullscreen workbook"
          onClick={() => toggleFullscreen(box.current)}
        >
          <Expand size={17} aria-hidden="true" />
        </button>
        {l.download && src && (
          <a
            className="icon-btn"
            download={`${l.title}.pdf`}
            href={src}
            aria-label="Download PDF workbook"
          >
            <Download size={17} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="reader-stage">
        {showThumbs && doc && (
          <div className="reader-thumbs">
            {Array.from({ length: total }, (_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View page ${idx + 1}`}
                className={page === idx + 1 ? "on" : ""}
                onClick={() => go(idx + 1)}
              >
                <PdfPage doc={doc} page={idx + 1} small />
                <span className="mono">{idx + 1}</span>
              </button>
            ))}
          </div>
        )}
        <div className="paper-scroll">
          {doc ? (
            <div
              className="pdf-sheet"
              style={{
                width: zoom === "Fit Width" ? "min(100%, 720px)" : zoom,
              }}
            >
              <PdfPage doc={doc} page={page} />
            </div>
          ) : (
            <p style={{ padding: "2rem", color: "var(--muted)" }}>
              {failed ? "This workbook could not be rendered." : "Rendering workbook..."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function SlideImage({ src, caption }: { src: string; caption: string }) {
  const url = useFile(src);
  return <img src={url || src} alt={caption} draggable={false} />;
}

export function Gallery({
  l,
  position,
}: {
  l: Lesson;
  position: (s: string) => void;
}) {
  const slides = l.images || [];
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  if (!slides.length) {
    return (
      <div className="quiz-shell">
        <p style={{ color: "var(--muted)" }}>No visual slides attached yet.</p>
      </div>
    );
  }

  const current = slides[index] || slides[0];
  function go(next: number) {
    setIndex(next);
    position(`Slide ${next + 1}`);
  }

  return (
    <div className="slide-stage">
      <div className="reader-toolbar">
        <button
          type="button"
          className="icon-btn"
          disabled={index <= 0}
          aria-label="Previous slide"
          onClick={() => go(index - 1)}
        >
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <span className="mono">
          Slide 0{index + 1} / 0{slides.length}
        </span>
        <button
          type="button"
          className="icon-btn"
          disabled={index >= slides.length - 1}
          aria-label="Next slide"
          onClick={() => go(index + 1)}
        >
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <div className="grow" />
        <button
          type="button"
          className="btn outline sm"
          onClick={() => setZoomed(true)}
        >
          <Maximize size={15} aria-hidden="true" />
          Inspect Full Size
        </button>
      </div>

      <div className="slide-viewport">
        <SlideImage src={current.src} caption={current.caption} />
      </div>

      <div style={{ padding: "0.9rem 1.1rem", borderBlockStart: "1px solid var(--line)" }}>
        <p style={{ fontWeight: 500 }}>{current.caption}</p>
      </div>

      <div className="slide-strip" aria-label="Slide thumbnails">
        {slides.map((s, idx) => (
          <button
            key={s.src}
            type="button"
            className="slide-thumb-btn"
            aria-current={idx === index ? "true" : undefined}
            aria-label={`Select slide ${idx + 1}`}
            onClick={() => go(idx)}
          >
            <SlideImage src={s.src} caption={s.caption} />
          </button>
        ))}
      </div>

      {zoomed && (
        <Modal
          wide
          title={`Slide 0${index + 1} — Full Inspection`}
          onClose={() => setZoomed(false)}
        >
          <div style={{ display: "grid", gap: "0.85rem" }}>
            <SlideImage src={current.src} caption={current.caption} />
            <p style={{ color: "var(--muted)" }}>{current.caption}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function Quiz({
  courseId,
  l,
  done,
  complete,
}: {
  courseId: string;
  l: Lesson;
  done: boolean;
  complete: () => void;
}) {
  const { s, change, toast } = useStore();
  const key = `${courseId}/${l.id}`;
  const questions = l.questions || [];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(s.scores[key] !== undefined);

  const correctCount = questions.filter((q, idx) => answers[idx] === q.answer).length;
  const pct =
    submitted && s.scores[key] !== undefined && Object.keys(answers).length === 0
      ? s.scores[key]
      : questions.length
        ? Math.round((correctCount / questions.length) * 100)
        : 0;

  function grade() {
    if (Object.keys(answers).length < questions.length) {
      toast("Select an answer for each diagnostic question first.");
      return;
    }
    const score = Math.round((correctCount / questions.length) * 100);
    setSubmitted(true);
    change((prev) => ({
      ...prev,
      scores: { ...prev.scores, [key]: score },
    }));
    if (score >= 70 && !done) {
      complete();
    } else {
      toast(`Assessment graded: ${score}%`);
    }
  }

  function resetQuiz() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="quiz-shell">
      <div className="row spread" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <span style={{ color: "var(--primary)", fontSize: "0.82rem", fontWeight: 600 }}>
            Knowledge Check · 70% to pass
          </span>
          <h2 style={{ fontSize: "1.3rem", marginTop: "0.2rem" }}>{l.title}</h2>
        </div>
        {submitted && (
          <div style={{ minInlineSize: "11rem", display: "grid", gap: "0.3rem" }}>
            <div className="row spread" style={{ fontSize: "0.84rem" }}>
              <span>Score</span>
              <strong style={{ color: pct >= 70 ? "var(--teal)" : "var(--danger)" }}>
                {pct}%
              </strong>
            </div>
            <Bar value={pct} tone={pct >= 70 ? "teal" : "primary"} />
          </div>
        )}
      </div>

      {questions.map((q, qi) => (
        <fieldset
          key={qi}
          style={{
            border: "1px solid var(--line)",
            borderRadius: "0.6rem",
            padding: "1rem 1.1rem",
            display: "grid",
            gap: "0.65rem",
          }}
        >
          <legend style={{ fontWeight: 600, paddingInline: "0.35rem" }}>
            {qi + 1}. {q.prompt}
          </legend>
          {q.choices.map((choice, ci) => {
            const picked = answers[qi] === ci;
            const isCorrect = ci === q.answer;
            let cls = "quiz-choice";
            if (submitted && isCorrect) cls += " correct";
            else if (submitted && picked && !isCorrect) cls += " wrong";

            return (
              <label key={ci} className={cls}>
                <input
                  type="radio"
                  name={`q-${qi}`}
                  checked={picked}
                  disabled={submitted}
                  onChange={() => setAnswers((a) => ({ ...a, [qi]: ci }))}
                />
                <span className="grow">{choice}</span>
                {submitted && isCorrect && (
                  <Check size={16} style={{ color: "var(--teal)" }} aria-hidden="true" />
                )}
              </label>
            );
          })}
          {submitted && (
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--muted)",
                paddingTop: "0.25rem",
              }}
            >
              <strong>Why:</strong> {q.why}
            </p>
          )}
        </fieldset>
      ))}

      <div className="row spread">
        {!submitted ? (
          <button type="button" className="btn primary" onClick={grade}>
            Check Answers
          </button>
        ) : (
          <button type="button" className="btn soft" onClick={resetQuiz}>
            <RotateCcw size={15} aria-hidden="true" />
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}

