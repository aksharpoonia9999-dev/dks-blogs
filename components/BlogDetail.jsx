"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "@/components/common/Icons";

const Heading = ({ text, highlight }) => {
  if (!highlight || !text.includes(highlight)) return text;
  const [before, ...rest] = text.split(highlight);
  return (
    <>
      {before}
      <span className="text-custom-green">{highlight}</span>
      {rest.join(highlight)}
    </>
  );
};

const BlogDetail = ({ post }) => {
  const router = useRouter();
  const [activeId, setActiveId] = useState("overview");

  const heroRef = useRef(null);
  const lockedRef = useRef(false);
  const unlockTimer = useRef(null);

  const tocItems = [
    { id: "overview", title: post.title },
    ...post.sections.map((s) => ({ id: s.id, title: s.title })),
  ];

  useEffect(() => {
    const ids = post.sections.map((s) => s.id);
    let ticking = false;

    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.35;
      let current = "overview";

      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (lockedRef.current) {
        clearTimeout(unlockTimer.current);
        unlockTimer.current = setTimeout(() => {
          lockedRef.current = false;
        }, 150);
        return;
      }
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(unlockTimer.current);
    };
  }, [post.sections]);

  const handleSelect = (id) => {
    setActiveId(id);

    lockedRef.current = true;
    clearTimeout(unlockTimer.current);
    unlockTimer.current = setTimeout(() => {
      lockedRef.current = false;
    }, 150);

    const target =
      id === "overview" ? heroRef.current : document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <main className="bg-custom-white pb-15 text-rich-black md:pb-20">
      <section ref={heroRef} className="scroll-mt-20 pt-8 sm:pt-12.5">
        <div className="mx-auto w-full max-w-295 px-5">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="group mb-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-light-green px-4 py-2 text-base font-semibold leading-160 text-custom-green transition-colors duration-200 hover:bg-light-green focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-custom-green active:scale-95"
          >
            <ChevronLeft
              size={18}
              className="transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transition-none"
            />
            Back
          </button>

          <div className="flex max-w-207.5 flex-col gap-4 pb-7 sm:pb-12.5">
            <h1 className="text-[30px] font-semibold leading-120 sm:text-[40px] lg:text-[48px]">
              <Heading text={post.title} highlight={post.highlight} />
            </h1>
            <p className="text-base leading-160 text-dark-gray">{post.des}</p>
          </div>
        </div>

        <div className="relative h-[clamp(180px,56.25vw,360px)] w-full overflow-hidden bg-neutral-200 md:h-90 lg:h-140 xl:h-181">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-295 grid-cols-1 items-start gap-10 px-5 pt-8 sm:pt-12.5 lg:grid-cols-[minmax(0,700px)_387px] lg:justify-between lg:gap-12">
        <article className="flex flex-col gap-9 sm:gap-12.5">
          {post.sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="flex scroll-mt-24 flex-col gap-5"
            >
              <h2
                className={`text-[24px] font-semibold leading-120 sm:text-[28px] lg:text-[32px] ${
                  s.image ? "mb-3" : ""
                }`}
              >
                {s.title}
              </h2>

              {s.image && (
                <div className="relative mx-auto aspect-700/464 w-[90%] max-w-140 overflow-hidden rounded-xl bg-neutral-200 sm:rounded-2xl md:mx-0 md:w-full md:max-w-none">
                  <Image
                    src={s.image}
                    alt={s.title}
                    fill
                    sizes="(max-width: 639px) 90vw, (max-width: 767px) 560px, (max-width: 1023px) calc(100vw - 40px), 700px"
                    className="object-cover"
                  />
                </div>
              )}

              <p className="text-base leading-160 text-dark-gray">
                {s.description}
              </p>

              {s.points?.length > 0 && (
                <div className="flex flex-col gap-3">
                  {s.points.map((p) => (
                    <p
                      key={p.label}
                      className="text-base leading-160 text-dark-gray"
                    >
                      <strong className="font-semibold text-rich-black">
                        {p.label}:
                      </strong>{" "}
                      {p.text}
                    </p>
                  ))}
                </div>
              )}
            </section>
          ))}

          {post.conclusion && (
            <section className="flex flex-col gap-4">
              <h2 className="text-[24px] font-semibold leading-120 sm:text-[28px] lg:text-[32px]">
                {post.conclusion.title}
              </h2>
              <p className="text-base leading-160 text-dark-gray">
                {post.conclusion.text}
              </p>
            </section>
          )}
        </article>

        <aside className="order-first flex flex-col gap-5.5 rounded-2xl bg-custom-white p-5 shadow-blogcard sm:p-6 lg:sticky lg:top-12.5 lg:order-0 lg:rounded-[20px] lg:p-8">
          <h3 className="text-base font-semibold leading-160">
            Table of content
          </h3>
          <hr className="w-full border-0 border-t border-soft-black" />
          <nav className="flex flex-col gap-1.25" aria-label="Table of content">
            {tocItems.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`w-full cursor-pointer rounded-lg px-3 py-1.5 text-left text-base leading-160 transition-colors duration-200 ${
                    isActive
                      ? "bg-custom-green text-custom-white"
                      : "text-dark-gray hover:bg-light-green"
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </nav>
        </aside>
      </div>
    </main>
  );
};

export default BlogDetail;
