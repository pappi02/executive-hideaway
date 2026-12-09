"use client";

import { useEffect, useRef, useState } from "react";

export interface SectionLink {
  id: string;
  label: string;
}

/**
 * The resort page's own contents: a row of tabs that sticks under the site
 * navbar and marks the section being read. On phones the row scrolls sideways
 * and keeps the current tab in view.
 */
export default function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [top, setTop] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Sit flush under the fixed site navbar, whatever its height at this width.
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const update = () => setTop(header.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // The section being read is the last one whose top has passed a line a third
  // of the way down the screen; above the first section, none is. Worked out
  // from the scroll position (once per frame), so it is right in both directions.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let current: string | null = null;
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= line) current = section.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  // Keep the current tab in view inside the row, without moving the page.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const tab = active ? list.querySelector<HTMLElement>(`[data-section="${active}"]`) : null;
    if (!tab) {
      list.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const target = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label="On this page"
      style={{ top }}
      className="sticky z-40 border-y border-white/10 bg-[#0b0b0a]/92 backdrop-blur-md"
    >
      <ul
        ref={listRef}
        className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-7 lg:px-9 [&::-webkit-scrollbar]:hidden"
      >
        {sections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id} className="shrink-0">
              <a
                href={`#${section.id}`}
                data-section={section.id}
                aria-current={current ? "location" : undefined}
                className={`block rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${
                  current ? "bg-(--accent) text-[#0b0b0a]" : "text-white/60 hover:bg-white/8 hover:text-white"
                }`}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
