import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { storeAreas, cities } from "../../data/storeAreas";
import heroBg from "../../../images/Hero1 (2).webp";

const EASE = [0.22, 1, 0.36, 1];

// Lowercase and drop spaces/punctuation so "hinjewadi", "Hinjawadi" and
// "B.T Kawade" style typing all match more forgivingly.
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const ROWS = 3;


// Columns per breakpoint: 2 on mobile, 3 on tablet, 4 on laptop. Every
// screen shows exactly ROWS rows per page.
const getColumns = () => {
  if (typeof window === "undefined") return 4;
  if (window.matchMedia("(min-width: 1024px)").matches) return 4;
  if (window.matchMedia("(min-width: 640px)").matches) return 3;
  return 2;
};

function useColumns() {
  const [cols, setCols] = useState(getColumns);
  useEffect(() => {
    const onResize = () => setCols(getColumns());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return cols;
}

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export default function StoreLocatorPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const [page, setPage] = useState(1);
  const resultsRef = useRef(null);
  const cols = useColumns();
  const pageSize = cols * ROWS;
  const reduce = useReducedMotion();

  const reveal = (delay = 0, y = 32) => ({
    initial: reduce ? false : { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  // Hero entrance: plays as soon as the page opens (not on scroll).
  const intro = (delay = 0, y = 28) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  const titleWords = [
    { text: "Find" },
    { text: "Amir's" },
    { text: "Fresh" },
    { text: "Cut" },
    { text: "near", red: true },
    { text: "you", red: true },
  ];

  const results = useMemo(() => {
    const q = normalize(query);
    return storeAreas.filter((a) => {
      if (city !== "All" && a.city !== city) return false;
      if (!q) return true;
      return [a.name, a.city, ...a.nearby].some((t) => normalize(t).includes(q));
    });
  }, [query, city]);

  const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedResults = results.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const goToPage = (p) => {
    setPage(p);
    resultsRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <main className="min-h-screen bg-white text-[#171719]">

      {/* ================= HERO + SEARCH ================= */}
      <section
        style={{ clipPath: "url(#store-hero-wave)" }}
        className="relative isolate overflow-hidden bg-[#1c1412] px-6 pb-24 pt-16 sm:px-8 sm:pb-28 lg:px-10 lg:pb-32 lg:pt-24"
      >
        {/* the hero image itself is cropped to a single wave along the bottom */}
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <clipPath id="store-hero-wave" clipPathUnits="objectBoundingBox">
              <path d="M0,0 H1 V0.93 C0.85,1 0.72,0.88 0.55,0.93 C0.38,0.98 0.2,0.99 0,0.9 Z" />
            </clipPath>
          </defs>
        </svg>
        <motion.img
          src={heroBg}
          alt=""
          aria-hidden="true"
          decoding="async"
          initial={reduce ? false : { scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, ease: EASE }}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1c1412]/70 via-[#1c1412]/45 to-[#1c1412]/80" />

        <div className="mx-auto max-w-[1320px] text-center">

          <motion.p {...intro(0.1, 16)} className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#FFB800]">
            Store Locator
          </motion.p>

          <h1
            aria-label="Find Amir's Fresh Cut near you"
            className="mx-auto whitespace-nowrap text-[clamp(1.55rem,6vw,3.75rem)] font-semibold tracking-tight text-white"
          >
            {titleWords.map((w, i) => (
              <span key={w.text} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.25 + i * 0.1, ease: EASE }}
                  className={`inline-block ${w.red ? "text-[#EC1F36]" : ""}`}
                >
                  {w.text}
                  {i < titleWords.length - 1 ? " " : ""}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p {...intro(0.95, 20)} className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/70">
            Search your area to see if we are available close to you.
          </motion.p>

          {/* SEARCH BOX */}
          <motion.div {...intro(1.1, 28)} className="mx-auto mt-9 max-w-2xl">
            <label htmlFor="area-search" className="sr-only">
              Search your area
            </label>
            <div className="flex items-center gap-3 rounded-full border border-white/20 bg-white px-5 py-3.5 shadow-xl shadow-black/30 transition focus-within:border-[#EC1F36] focus-within:shadow-lg focus-within:shadow-[#EC1F36]/10">
              <span className="text-[#EC1F36]">
                <SearchIcon />
              </span>
              <input
                id="area-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search your area, e.g. Hinjawadi"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none [&::-ms-clear]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="rounded-full px-2 text-sm font-semibold text-neutral-400 transition hover:text-[#EC1F36]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* CITY FILTER */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {["All", ...cities].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    setPage(1);
                  }}
                  className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
                    city === c
                      ? "border-[#EC1F36] bg-[#EC1F36] text-white"
                      : "border-white/30 bg-white/10 text-white backdrop-blur hover:border-[#EC1F36] hover:bg-[#EC1F36]/20"
                  }`}
                >
                  {c === "All" ? "All Areas" : c}
                </button>
              ))}
            </div>
          </motion.div>

        </div>

      </section>


      {/* ================= RESULTS ================= */}
      <section ref={resultsRef} className="scroll-mt-24 px-6 pb-24 pt-12 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1320px]">

          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400" aria-live="polite">
            {results.length} {results.length === 1 ? "area" : "areas"} found
          </p>

          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {pagedResults.map((area, i) => (
                <motion.article
                  key={area.name}
                  {...reveal((i % 4) * 0.06, 28)}
                  className="group flex flex-col items-start gap-3 rounded-[22px] border border-neutral-200 bg-[#FAFAFA] p-4 sm:flex-row sm:gap-4 sm:p-5 transition-all duration-300 hover:border-[#EC1F36] hover:bg-[#FFF4F5] hover:shadow-lg hover:shadow-[#EC1F36]/10"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#EC1F36] ring-1 ring-neutral-200 transition group-hover:ring-[#EC1F36]">
                    <PinIcon />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold leading-snug tracking-tight sm:text-lg">{area.name}</h2>
                    <p className="mt-0.5 text-sm text-neutral-500">{area.city}</p>
                    {area.nearby.length > 0 && (
                      <p className="mt-2 hidden text-xs leading-5 text-neutral-400 sm:block">
                        {area.nearby.slice(0, 4).join(" · ")}
                      </p>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-[24px] border border-dashed border-neutral-300 p-10 text-center">
              <p className="text-lg font-semibold">No stores found in &ldquo;{query}&rdquo;</p>
              <p className="mt-2 text-sm leading-6 text-neutral-500">
                Try another area name, or contact us and we&apos;ll help you find the nearest store.
              </p>
              <Link
                to="/contact"
                className="mt-5 inline-flex rounded-full bg-[#EC1F36] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c8172d]"
              >
                Contact Us →
              </Link>
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {currentPage > 1 && (
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  className="h-9 rounded-full border border-neutral-300 px-4 text-sm font-semibold text-neutral-600 transition hover:border-[#EC1F36] hover:text-[#EC1F36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC1F36]"
                >
                  Prev
                </button>
              )}

              {[currentPage, currentPage + 1].filter((n) => n <= totalPages).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === currentPage ? "page" : undefined}
                  onClick={() => goToPage(n)}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC1F36] ${
                    n === currentPage
                      ? "border-[#EC1F36] bg-[#EC1F36] text-white"
                      : "border-neutral-300 text-[#171719] hover:border-[#EC1F36] hover:bg-[#FFF4F5] hover:text-[#EC1F36]"
                  }`}
                >
                  {n}
                </button>
              ))}

              {currentPage < totalPages && (
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  className="h-9 rounded-full border border-neutral-300 px-4 text-sm font-semibold text-neutral-600 transition hover:border-[#EC1F36] hover:text-[#EC1F36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC1F36]"
                >
                  Next
                </button>
              )}
            </nav>
          )}

        </div>
      </section>
    </main>
  );
}
