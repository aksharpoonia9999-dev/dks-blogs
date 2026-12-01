"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BLOG_DATA } from "@/utils/helper";
import {
  ChevronLeft,
  ChevronRight,
  GreenArrow,
} from "@/components/common/Icons";

const PER_PAGE = 3;
const FADE_MS = 200;
const totalPages = Math.ceil(BLOG_DATA.length / PER_PAGE);

const readPageFromUrl = () => {
  if (typeof window === "undefined") return null;
  const p = parseInt(
    new URLSearchParams(window.location.search).get("page"),
    10,
  );
  return Number.isInteger(p) && p >= 1 && p <= totalPages ? p : null;
};

const writePageToUrl = (p) => {
  const url = new URL(window.location.href);
  if (p) url.searchParams.set("page", String(p));
  else url.searchParams.delete("page");
  window.history.pushState(window.history.state, "", url);
};

export default function Tips() {
  const sectionRef = useRef(null);
  const timerRef = useRef(null);

  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const [show, setShow] = useState(true);

  const canExpand = BLOG_DATA.length > PER_PAGE;

  const visiblePosts = expanded
    ? BLOG_DATA.slice((page - 1) * PER_PAGE, page * PER_PAGE)
    : BLOG_DATA.slice(0, PER_PAGE);

  useEffect(() => {
    const syncFromUrl = () => {
      const p = readPageFromUrl();
      if (p) {
        setExpanded(true);
        setPage(p);
      } else {
        setExpanded(false);
        setPage(1);
      }
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      clearTimeout(timerRef.current);
    };
  }, []);

  const swap = (fn) => {
    clearTimeout(timerRef.current);
    setShow(false);
    timerRef.current = setTimeout(() => {
      fn();
      setShow(true);
    }, FADE_MS);
  };

  const handleToggle = () => {
    if (!expanded) {
      writePageToUrl(2);
      swap(() => {
        setExpanded(true);
        setPage(2);
      });
    } else {
      writePageToUrl(null);
      swap(() => {
        setExpanded(false);
        setPage(1);
      });
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const goTo = (p) => {
    if (p < 1 || p > totalPages || p === page) return;
    writePageToUrl(p);
    swap(() => setPage(p));
  };

  const pagerBtn =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-light-green text-custom-green transition-colors duration-200 hover:bg-light-green disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <section
      ref={sectionRef}
      className="w-full scroll-mt-10 bg-white text-rich-black"
    >
      <div className="mx-auto flex min-h-139.5 max-w-295 flex-col px-5 py-15 md:py-20 lg:py-35">
        <div className="w-full">
          <div className="mb-12.5 flex flex-col justify-between gap-5 md:flex-row md:items-start">
            <div>
              <h2 className="max-w-112.75 font-poppins text-[clamp(28px,4vw,48px)] font-semibold leading-120 text-rich-black">
                Upholstery Tips,{" "}
                <span className="text-custom-green">Care & Inspiration</span>
              </h2>
            </div>
            <p className="max-w-106.75 text-base font-normal leading-160 text-dark-gray">
              Refresh your sofa with the right fabrics, foam, and expert advice
              plus a breakdown of reupholstery costs in Singapore.
            </p>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 transition-opacity ease-out motion-reduce:transition-none sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 ${
              show ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDuration: `${FADE_MS}ms` }}
          >
            {visiblePosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                aria-label={`Read ${post.title}`}
                className="group relative block aspect-[1.17] w-full overflow-hidden rounded-2xl shadow-blogcard focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-custom-green"
              >
                <Image
                  src={post.cardImage}
                  alt={post.cardAlt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out will-change-transform motion-reduce:transition-none lg:group-hover:scale-110 lg:group-focus-visible:scale-110"
                />

                <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/85 via-black/35 to-transparent p-6 lg:hidden">
                  <h3 className="max-w-81 text-xl font-semibold leading-120 text-white">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 max-w-81 text-lg font-normal leading-160 text-white">
                    {post.des}
                  </p>
                  <span className="mt-auto inline-flex w-fit items-center gap-1 pt-6 text-base font-semibold leading-[145%] text-white">
                    Learn More
                    <GreenArrow />
                  </span>
                </div>

                <div className="absolute inset-0 hidden flex-col justify-end bg-white p-6 transition-transform duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] will-change-transform motion-reduce:transition-none lg:flex lg:translate-y-full lg:group-hover:translate-y-0 lg:group-focus-visible:translate-y-0">
                  <h3 className="max-w-81 text-xl font-semibold leading-120 text-rich-black">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 max-w-81 text-lg font-normal leading-160 text-dark-gray">
                    {post.des}
                  </p>
                  <span className="mt-auto inline-flex w-fit items-center gap-1 pt-6 text-base font-semibold leading-[145%] text-custom-green">
                    Learn More
                    <GreenArrow />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {expanded && totalPages > 1 && (
            <nav
              aria-label="Blog pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => goTo(page - 1)}
                disabled={page === 1}
                aria-label="Previous page"
                className={pagerBtn}
              >
                <ChevronLeft />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => goTo(p)}
                  aria-label={`Page ${p}`}
                  aria-current={p === page ? "page" : undefined}
                  className={`h-10 w-10 cursor-pointer rounded-full text-base font-semibold transition-colors duration-200 ${
                    p === page
                      ? "bg-custom-green text-white"
                      : "text-dark-gray hover:bg-light-green"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goTo(page + 1)}
                disabled={page === totalPages}
                aria-label="Next page"
                className={pagerBtn}
              >
                <ChevronRight />
              </button>
            </nav>
          )}

          {canExpand && (
            <div className="mt-7.5 flex justify-center">
              <button
                type="button"
                onClick={handleToggle}
                aria-expanded={expanded}
                className="relative cursor-pointer overflow-hidden rounded-full border border-transparent bg-custom-green px-7 py-3 text-base font-semibold leading-160 text-white transition-all duration-500 hover:border-light-green hover:shadow-[0_0_0_3px_rgba(183,245,213,0.12),0_8px_30px_rgba(0,0,0,0.12)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-custom-green active:scale-95"
              >
                {expanded ? "Show Less" : "Show More"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
