import { useEffect, useRef, useState, type ReactNode } from "react";

import milkyWayPoster from "@/assets/milky-way-poster.jpg.asset.json";
import milkyWay from "@/assets/milky-way.mp4.asset.json";
import moonwalkPoster from "@/assets/moonwalk-poster.jpg.asset.json";
import moonwalk from "@/assets/moonwalk.mp4.asset.json";
import starfieldPoster from "@/assets/starfield-poster.jpg.asset.json";
import starfield from "@/assets/starfield.mp4.asset.json";
import warpPoster from "@/assets/warp-poster.jpg.asset.json";
import warp from "@/assets/warp.mp4.asset.json";

interface Clip {
  name: string;
  src: string;
  poster: string;
  /** Framing and treatment for this clip. */
  look: string;
  /** Opacity class while this clip is the one in view. */
  shown: string;
}

const CLIPS: Clip[] = [
  {
    name: "starfield",
    src: starfield.url,
    poster: starfieldPoster.url,
    look: "",
    shown: "opacity-100",
  },
  {
    name: "milky-way",
    src: milkyWay.url,
    poster: milkyWayPoster.url,
    // Zoomed from the top edge so the generator's mark in the bottom corner is cut off.
    look: "origin-top scale-[1.15] object-top",
    shown: "opacity-100",
  },
  {
    name: "moonwalk",
    src: moonwalk.url,
    poster: moonwalkPoster.url,
    // Low-resolution source: dimmed and softened so it reads as atmosphere, not pixels.
    look: "scale-[1.04] blur-[2px] contrast-[1.1]",
    shown: "opacity-50",
  },
  { name: "warp", src: warp.url, poster: warpPoster.url, look: "", shown: "opacity-100" },
];

/** Which clip plays behind each section. */
const SECTION_CLIP: Record<string, number> = {
  problem: 0,
  solution: 1,
  system: 2,
  demo: 3,
  benchmarks: 0,
  team: 1,
};

const FADE_MS = 1200;

/**
 * Wraps the sections below the first screen with one looping video layer that
 * stays pinned to the viewport and cross-fades to the clip of the section in view.
 */
export function SectionBackdrop({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const near = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), {
      rootMargin: "25% 0px",
    });
    near.observe(el);
    const middle = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const clip = SECTION_CLIP[entry.target.id];
          if (entry.isIntersecting && clip !== undefined) setActive(clip);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const id of Object.keys(SECTION_CLIP)) {
      const section = document.getElementById(id);
      if (section) middle.observe(section);
    }
    return () => {
      near.disconnect();
      middle.disconnect();
    };
  }, []);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (inView && !still && i === active) {
        void video.play().catch(() => undefined);
      } else if (!video.paused) {
        // Let the outgoing clip keep moving until its fade has finished.
        timers.push(window.setTimeout(() => video.pause(), inView ? FADE_MS : 0));
      }
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [active, inView]);

  return (
    <div ref={root} className="relative isolate bg-background">
      {/* The pinned layer lives in a box exactly as tall as the sections, so it can never slide over the footer. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-screen overflow-hidden">
          {CLIPS.map((clip, i) => (
            <video
              key={clip.name}
              ref={(node) => {
                videos.current[i] = node;
              }}
              data-testid={`backdrop-${clip.name}`}
              data-active={i === active}
              src={clip.src}
              poster={clip.poster}
              muted
              loop
              playsInline
              preload="metadata"
              className={`absolute inset-0 size-full object-cover transition-opacity ease-in-out ${clip.look} ${
                i === active ? clip.shown : "opacity-0"
              }`}
              style={{ transitionDuration: `${FADE_MS}ms` }}
            />
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
