"use client";
import { useMemo, useState } from "react";
import { LayoutGrid, TableProperties } from "lucide-react";
import { categories } from "../../data";
import { useStore } from "../../store";
import { CourseCard, CourseLedgerTable, Empty } from "../../ui";

export default function CoursesPage() {
  const { courses, s } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [pricing, setPricing] = useState("All");
  const [view, setView] = useState<"grid" | "table">("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (level !== "All" && c.level !== level) return false;
      if (pricing === "Free" && c.price !== 0) return false;
      if (pricing === "Paid" && c.price === 0) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [courses, query, category, level, pricing]);

  return (
    <div className="page-wrap">
      <header className="studio-welcome">
        <div>
          <h1 id="main-heading" tabIndex={-1}>
            Course <span className="serif-accent">catalog</span>
          </h1>
          <p>
            Browse courses as visual cards or switch to a sortable comparison
            table.
          </p>
        </div>

        <div className="row" role="group" aria-label="Display mode">
          <button
            type="button"
            className={view === "grid" ? "btn primary sm" : "btn soft sm"}
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            Cards
          </button>
          <button
            type="button"
            className={view === "table" ? "btn primary sm" : "btn soft sm"}
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
          >
            <TableProperties size={15} aria-hidden="true" />
            Table
          </button>
        </div>
      </header>

      <div className="filter-bar" role="search" aria-label="Filter courses">
        <div style={{ flex: "1 1 220px" }}>
          <label htmlFor="catalog-search" className="visually-hidden">
            Search courses
          </label>
          <input
            id="catalog-search"
            type="search"
            className="input-box"
            placeholder="Search courses, topics, or instructors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="catalog-category" className="visually-hidden">
            Topic
          </label>
          <select
            id="catalog-category"
            className="select-box"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Topics</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="catalog-level" className="visually-hidden">
            Level
          </label>
          <select
            id="catalog-level"
            className="select-box"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label htmlFor="catalog-price" className="visually-hidden">
            Price
          </label>
          <select
            id="catalog-price"
            className="select-box"
            value={pricing}
            onChange={(e) => setPricing(e.target.value)}
          >
            <option value="All">All Pricing</option>
            <option value="Free">Free</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <span className="muted" style={{ fontSize: "0.84rem", paddingInline: "0.3rem" }}>
          {filtered.length} courses
        </span>
      </div>

      {filtered.length === 0 ? (
        <Empty
          title="No matching courses"
          body="Try clearing one of the active filters to view all courses."
        >
          <button
            type="button"
            className="btn soft"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setLevel("All");
              setPricing("All");
            }}
          >
            Reset Filters
          </button>
        </Empty>
      ) : view === "grid" ? (
        <div className="course-grid">
          {filtered.map((c) => (
            <CourseCard key={c.id} c={c} learning={s.enrolled.includes(c.id)} />
          ))}
        </div>
      ) : (
        <CourseLedgerTable
          courses={filtered}
          caption="KPI Course Directory — select any column header to sort"
        />
      )}
    </div>
  );
}
