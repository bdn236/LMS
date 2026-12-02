"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowUpDown,
  Bookmark,
  BookOpen,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  Home,
  Image as Picture,
  Menu,
  Monitor,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  SquareCheckBig,
  Star,
  Sun,
  Video,
  X,
} from "lucide-react";
import {
  Course,
  Format,
  avatarPalette,
  coursePath,
  lessons,
  price,
} from "./data";
import { useStore } from "./store";
import { useFile } from "./files";
import {
  ThemeChoice,
  applyThemeChoice,
  attachClosedByFallback,
  closeDialogWithMotion,
  ensureFocusGroupPolyfill,
  ensurePopoverPolyfill,
  readStoredTheme,
  runViewTransition,
} from "./platform";

export function Brand() {
  return (
    <Link href="/" prefetch={false} className="rail-brand" aria-label="KPI Learning Home">
      <img src="/icon.svg" alt="" width={28} height={28} />
      <span className="rail-brand-title">KPI</span>
      <span className="rail-brand-tag">Learning</span>
    </Link>
  );
}

export function MonogramAvatar({
  initials,
  size = 28,
}: {
  initials: string;
  size?: number;
}) {
  const pal = avatarPalette(initials);
  return (
    <span
      className="avatar-circle"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.39)),
        background: pal.bg,
        color: pal.fg,
      }}
    >
      {initials}
    </span>
  );
}

export function MediaIcon({
  type,
  size = 15,
}: {
  type: Format;
  size?: number;
}) {
  const I = {
    Video: Video,
    PDF: FileText,
    Slides: Picture,
    Quiz: SquareCheckBig,
  }[type];
  return <I size={size} strokeWidth={1.75} aria-hidden="true" />;
}

export function Badge({ type, label }: { type: Format; label?: string }) {
  return (
    <span className={"media-badge " + type.toLowerCase()}>
      <MediaIcon type={type} size={13} />
      {label || type}
    </span>
  );
}

export function Bar({
  value,
  tone = "primary",
}: {
  value: number;
  tone?: "primary" | "teal";
}) {
  return (
    <div
      className={tone === "teal" ? "bar teal" : "bar"}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Course completion"
    >
      <i style={{ width: `${value}%` }} />
    </div>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const cleanupFallback = attachClosedByFallback(d, () => {
      void closeDialogWithMotion(d);
    });
    const onCancel = (e: Event) => {
      e.preventDefault();
      void closeDialogWithMotion(d);
    };
    d.addEventListener("cancel", onCancel);
    return () => {
      cleanupFallback();
      d.removeEventListener("cancel", onCancel);
      if (d.open) d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={wide ? "kpi-modal wide" : "kpi-modal"}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={() => onCloseRef.current()}
    >
      <div className="modal-header">
        <h1 id={titleId}>{title}</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            if (ref.current) void closeDialogWithMotion(ref.current);
          }}
          aria-label="Close dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
};

export function Tabs({
  label,
  items,
  active,
  onSelect,
}: {
  label: string;
  items: TabItem[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const baseId = useId();
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const hasMounted = useRef(false);

  useEffect(() => {
    ensureFocusGroupPolyfill();
  }, []);

  useEffect(() => {
    const cleanups: (() => void)[] = [];
    for (const item of items) {
      const panel = panelRefs.current[item.id];
      if (!panel) continue;
      const handler = () => onSelect(item.id);
      panel.addEventListener("beforematch", handler);
      cleanups.push(() => panel.removeEventListener("beforematch", handler));
    }
    return () => cleanups.forEach((fn) => fn());
  }, [items, onSelect]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    const list = listRef.current;
    const el = tabRefs.current[active];
    if (!list || !el) return;
    const leftEdge = el.offsetLeft;
    const rightEdge = leftEdge + el.offsetWidth;
    if (leftEdge < list.scrollLeft) {
      list.scrollTo({ left: leftEdge, behavior: "smooth" });
    } else if (rightEdge > list.scrollLeft + list.clientWidth) {
      list.scrollTo({
        left: rightEdge - list.clientWidth,
        behavior: "smooth",
      });
    }
  }, [active]);

  return (
    <div className="tabs-wrap">
      <div
        ref={listRef}
        className="tablist-scroller"
        aria-label={label}
        {...({ focusgroup: "tablist nomemory" } as Record<string, string>)}
      >
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[item.id] = node;
              }}
              type="button"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              {...(selected
                ? ({ focusgroupstart: "" } as Record<string, string>)
                : {})}
              onClick={() => onSelect(item.id)}
              onFocus={() => onSelect(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div className="tab-panels-stack">
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <div
              key={item.id}
              ref={(node) => {
                panelRefs.current[item.id] = node;
                if (node) {
                  if (selected) node.removeAttribute("hidden");
                  else node.setAttribute("hidden", "until-found");
                }
              }}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${item.id}`}
              tabIndex={selected ? 0 : undefined}
              hidden={!selected}
            >
              {item.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CourseCard({
  c,
  learning = false,
}: {
  c: Course;
  learning?: boolean;
}) {
  const { s, progress, toggleSave } = useStore();
  const saved = s.saved.includes(c.id);
  const enrolled = s.enrolled.includes(c.id);
  const pct = progress(c);
  const art = useFile(c.art);
  const all = lessons(c);
  const href = coursePath(c, learning || enrolled);

  return (
    <article className="course-card">
      <img src={art || c.art} alt="" width={640} height={400} />

      <header>
        <div className="course-card-meta">
          <span style={{ fontWeight: 600, color: "var(--primary)" }}>
            {c.category}
          </span>
          <span>·</span>
          <span>{c.level}</span>
          <button
            type="button"
            className="card-bookmark"
            aria-pressed={saved}
            aria-label={
              saved ? `Remove ${c.title} from bookmarks` : `Bookmark ${c.title}`
            }
            onClick={() => toggleSave(c.id)}
          >
            <Bookmark
              size={14}
              fill={saved ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        </div>
        <h3>
          <Link href={href} prefetch={false} className="card-link">
            {c.title}
          </Link>
        </h3>
      </header>

      <div className="course-card-body">
        <p>{c.description}</p>
        <div className="row" style={{ fontSize: "0.82rem" }}>
          <MonogramAvatar initials={c.initials} size={22} />
          <span>{c.instructor}</span>
          <span>·</span>
          <span>{all.length} lessons</span>
        </div>
        {enrolled && (
          <div style={{ display: "grid", gap: "0.3rem" }}>
            <div className="row spread" style={{ fontSize: "0.78rem" }}>
              <span>Progress</span>
              <strong style={{ color: "var(--ink)" }}>{pct}%</strong>
            </div>
            <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />
          </div>
        )}
      </div>

      <footer>
        <span className="row" style={{ gap: "0.3rem" }}>
          <Star
            size={14}
            fill="currentColor"
            style={{ color: "var(--amber)" }}
            aria-hidden="true"
          />
          <strong>{c.rating ? c.rating.toFixed(1) : "New"}</strong>
          <span className="muted">({c.students.toLocaleString()})</span>
        </span>
        <span style={{ fontWeight: 600, color: "var(--primary)" }}>
          {enrolled ? (pct === 100 ? "Completed" : "Continue") : price(c.price)}
        </span>
      </footer>
    </article>
  );
}

export type SortColumn =
  | "title"
  | "category"
  | "level"
  | "students"
  | "rating"
  | "price";

export function CourseLedgerTable({
  courses,
  caption,
  actionLabel,
  onAction,
}: {
  courses: Course[];
  caption: string;
  actionLabel?: string | ((c: Course) => string);
  onAction?: (c: Course) => ReactNode;
}) {
  const { s, progress } = useStore();
  const [sortCol, setSortCol] = useState<SortColumn>("title");
  const [sortDir, setSortDir] = useState<"ascending" | "descending">("ascending");
  const [statusMsg, setStatusMsg] = useState("");
  const collator = useMemo(
    () => new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }),
    [],
  );

  const sorted = useMemo(() => {
    const arr = [...courses];
    const factor = sortDir === "ascending" ? 1 : -1;
    arr.sort((a, b) => {
      if (sortCol === "students" || sortCol === "rating" || sortCol === "price") {
        return factor * (a[sortCol] - b[sortCol]);
      }
      return factor * collator.compare(a[sortCol], b[sortCol]);
    });
    return arr;
  }, [courses, sortCol, sortDir, collator]);

  function handleSort(col: SortColumn, label: string) {
    const nextDir =
      sortCol === col && sortDir === "ascending" ? "descending" : "ascending";
    runViewTransition(() => {
      setSortCol(col);
      setSortDir(nextDir);
      setStatusMsg(`Sorted by ${label}, ${nextDir}, ${courses.length} courses`);
    });
  }

  const thSort = (col: SortColumn) => (sortCol === col ? sortDir : undefined);

  return (
    <div style={{ display: "grid", gap: "0.45rem" }}>
      <div className="visually-hidden" role="status" aria-live="polite">
        {statusMsg}
      </div>
      <div
        className="table-region"
        tabIndex={0}
        role="region"
        aria-label={caption}
      >
        <table className="kpi-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col" aria-sort={thSort("title")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("title", "Course")}
                >
                  <span>Course</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col" aria-sort={thSort("category")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("category", "Topic")}
                >
                  <span>Topic</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col" aria-sort={thSort("level")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("level", "Level")}
                >
                  <span>Level</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col" aria-sort={thSort("students")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("students", "Learners")}
                >
                  <span>Learners</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col" aria-sort={thSort("rating")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("rating", "Rating")}
                >
                  <span>Rating</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col" aria-sort={thSort("price")}>
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort("price", "Status")}
                >
                  <span>Status</span>
                  <span className="sort-indicator" aria-hidden="true">
                    <ArrowUpDown size={13} />
                  </span>
                </button>
              </th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const enrolled = s.enrolled.includes(c.id);
              const pct = progress(c);
              return (
                <tr key={c.id}>
                  <th scope="row">
                    <div style={{ display: "grid", gap: "0.15rem" }}>
                      <Link
                        href={coursePath(c, enrolled)}
                        prefetch={false}
                        className="text-link"
                      >
                        {c.title}
                      </Link>
                      <small className="muted" style={{ fontWeight: 400 }}>
                        {c.instructor}
                      </small>
                    </div>
                  </th>
                  <td data-label="Topic">
                    <span className="media-badge">{c.category}</span>
                  </td>
                  <td data-label="Level">{c.level}</td>
                  <td data-label="Learners">{c.students.toLocaleString()}</td>
                  <td data-label="Rating">
                    {c.rating ? `${c.rating.toFixed(1)} / 5` : "New"}
                  </td>
                  <td data-label="Status">
                    {enrolled ? `${pct}% complete` : price(c.price)}
                  </td>
                  <td data-label="Action">
                    {onAction ? (
                      onAction(c)
                    ) : (
                      <Link
                        className="btn soft sm"
                        href={coursePath(c, enrolled)}
                        prefetch={false}
                      >
                        {typeof actionLabel === "function"
                          ? actionLabel(c)
                          : actionLabel || (enrolled ? "Continue" : "View")}
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Empty({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "0.85rem",
        padding: "2.5rem 1.5rem",
        textAlign: "center",
        display: "grid",
        gap: "0.65rem",
        justifyItems: "center",
      }}
    >
      <h2 style={{ fontSize: "1.2rem" }}>{title}</h2>
      <p className="muted" style={{ maxWidth: "44ch" }}>
        {body}
      </p>
      {children}
    </div>
  );
}

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/paths/", label: "Tracks", icon: Compass },
  { href: "/courses/", label: "Courses", icon: BookOpen },
  { href: "/dashboard/", label: "My Workspace", icon: GraduationCap },
  { href: "/instructor/", label: "Course Studio", icon: SlidersHorizontal },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { courses, s, progress, resetDemo } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const isStudioPlayer = pathname.startsWith("/learn/");

  useEffect(() => {
    ensurePopoverPolyfill();
    setTheme(readStoredTheme());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kpi-color-scheme") {
        const next = readStoredTheme();
        setTheme(next);
        applyThemeChoice(next);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function pickTheme(choice: ThemeChoice) {
    setTheme(choice);
    applyThemeChoice(choice);
  }

  const enrolledList = useMemo(
    () => courses.filter((c) => s.enrolled.includes(c.id)).slice(0, 3),
    [courses, s.enrolled],
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses.slice(0, 5);
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        lessons(c).some((l) => l.title.toLowerCase().includes(q)),
    );
  }, [courses, query]);

  const themeControls = (
    <div style={{ display: "grid", gap: "0.8rem" }}>
      <div className="row spread">
        <div>
          <strong style={{ fontSize: "0.92rem" }}>{s.learnerName}</strong>
          <div className="muted" style={{ fontSize: "0.78rem" }}>
            {s.learnerRole}
          </div>
        </div>
      </div>

      <div>
        <div className="muted" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
          Appearance
        </div>
        <div
          className="theme-segmented"
          role="group"
          aria-label="Color theme"
        >
          <button
            type="button"
            aria-pressed={theme === "system"}
            onClick={() => pickTheme("system")}
          >
            <Monitor size={13} aria-hidden="true" />
            Auto
          </button>
          <button
            type="button"
            aria-pressed={theme === "light"}
            onClick={() => pickTheme("light")}
          >
            <Sun size={13} aria-hidden="true" />
            Light
          </button>
          <button
            type="button"
            aria-pressed={theme === "dark"}
            onClick={() => pickTheme("dark")}
          >
            <Moon size={13} aria-hidden="true" />
            Dark
          </button>
        </div>
      </div>

      <button
        type="button"
        className="btn soft sm full"
        onClick={resetDemo}
      >
        <RotateCcw size={14} aria-hidden="true" />
        Reset Demo Progress
      </button>
    </div>
  );

  return (
    <div className={isStudioPlayer ? "app-shell studio-mode" : "app-shell"}>
      {!isStudioPlayer && (
        <aside className="app-rail" aria-label="Workspace navigation">
          <Brand />

          <button
            type="button"
            className="rail-search-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search courses and lessons"
          >
            <span className="row" style={{ gap: "0.45rem" }}>
              <Search size={14} aria-hidden="true" />
              <span>Search...</span>
            </span>
            <span className="kbd-hint">Ctrl K</span>
          </button>

          <nav className="rail-nav" aria-label="Primary">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {enrolledList.length > 0 && (
            <div>
              <div className="rail-section-label">Active Courses</div>
              <div className="rail-courses">
                {enrolledList.map((c) => {
                  const pct = progress(c);
                  return (
                    <Link
                      key={c.id}
                      href={coursePath(c, true)}
                      prefetch={false}
                      className="rail-course-link"
                    >
                      <span
                        style={{
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {c.title}
                      </span>
                      <div className="rail-course-meta">
                        <span>{c.category}</span>
                        <span>{pct}%</span>
                      </div>
                      <Bar value={pct} tone={pct === 100 ? "teal" : "primary"} />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rail-footer">
            <button
              type="button"
              className="profile-trigger"
              popoverTarget="kpi-rail-prefs"
              aria-label="Account and appearance settings"
            >
              <MonogramAvatar initials="AR" size={30} />
              <div style={{ display: "grid", lineHeight: 1.25 }}>
                <strong style={{ fontSize: "0.86rem" }}>{s.learnerName}</strong>
                <span className="muted" style={{ fontSize: "0.75rem" }}>
                  Display &amp; Demo
                </span>
              </div>
            </button>

            <div id="kpi-rail-prefs" popover="auto" className="anchored-panel">
              {themeControls}
            </div>
          </div>
        </aside>
      )}

      <div className="app-main">
        {!isStudioPlayer && (
          <header className="mobile-topbar">
            <Brand />
            <div className="row" style={{ gap: "0.45rem" }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen(true)}
                aria-label="Search courses"
              >
                <Search size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="mobile-menu-btn"
                popoverTarget="kpi-mobile-menu"
                popoverTargetAction="toggle"
              >
                <Menu size={16} aria-hidden="true" />
                <span>Menu</span>
              </button>
            </div>

            <div
              id="kpi-mobile-menu"
              ref={mobileMenuRef}
              popover="auto"
              className="mobile-menu-popover"
            >
              <nav className="rail-nav" aria-label="Mobile navigation">
                {navLinks.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        try {
                          mobileMenuRef.current?.hidePopover();
                        } catch {}
                      }}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div style={{ borderBlockStart: "1px solid var(--line)", paddingTop: "0.75rem" }}>
                {themeControls}
              </div>
            </div>
          </header>
        )}

        <main id="main" style={{ flex: 1 }}>
          {children}
        </main>
      </div>

      {searchOpen && (
        <Modal title="Search Courses & Lessons" onClose={() => setSearchOpen(false)}>
          <div style={{ display: "grid", gap: "0.9rem" }}>
            <div className="field-group">
              <label htmlFor="kpi-quick-search">
                Filter by course title, topic, instructor, or lesson
              </label>
              <input
                id="kpi-quick-search"
                type="search"
                className="input-box"
                autoFocus
                placeholder="Try unit economics, web architecture, Nadia..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gap: "0.45rem" }}>
              {searchResults.length ? (
                searchResults.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                      padding: "0.75rem 0.9rem",
                      borderRadius: "0.6rem",
                      border: "1px solid var(--line)",
                      background: "var(--bg)",
                      textAlign: "start",
                    }}
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(coursePath(c, s.enrolled.includes(c.id)));
                    }}
                  >
                    <div style={{ display: "grid", gap: "0.15rem" }}>
                      <span style={{ fontSize: "0.76rem", color: "var(--primary)", fontWeight: 600 }}>
                        {c.category}
                      </span>
                      <strong>{c.title}</strong>
                      <small className="muted">
                        {c.instructor} · {lessons(c).length} lessons
                      </small>
                    </div>
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                ))
              ) : (
                <p className="muted">No matching courses found.</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
