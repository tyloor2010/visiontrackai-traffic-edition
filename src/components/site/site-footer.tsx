import { ArrowUpRight } from "lucide-react";

import { NAV } from "./nav";
import { COPY, EYEBROW, PILL } from "./section";

export function SiteFooter({ onContact }: { onContact: () => void }) {
  return (
    <footer
      id="contact"
      className="border-t border-foreground/15 px-[4.7vw] py-[4vw] max-md:px-5 max-md:py-14"
    >
      <div className="grid gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="font-display text-base leading-relaxed text-ice lg:text-xl">
            VisionTrack: Traffic (Vision Box)
          </p>
          <p className="mt-4 max-w-md text-[0.8125rem] font-semibold uppercase leading-[1.6] tracking-[0.04em] text-foreground/70">
            Edge-powered traffic monitoring, vehicle tracking and evidence-led incident review.
          </p>
          <p className="mt-4 max-w-md text-[0.8125rem] font-semibold uppercase leading-[1.6] tracking-[0.04em] text-foreground/70">
            The traffic edition of the main VisionTrack project at{" "}
            <a
              href="https://visiontrackai.site"
              target="_blank"
              rel="noopener"
              className="text-foreground underline underline-offset-4 transition-colors hover:text-ice"
            >
              visiontrackai.site
            </a>
          </p>
        </div>
        <nav aria-label="Footer">
          <p className={EYEBROW}>Quick Links</p>
          <ul className="mt-5 space-y-3">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-foreground/85 transition-colors hover:text-ice"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className={EYEBROW}>Contact</p>
          <p className={`${COPY} mt-5`}>
            For competition judges, mentors and transport and city infrastructure collaborators.
          </p>
          <button type="button" onClick={onContact} className={`${PILL} mt-5`}>
            Contact Us <ArrowUpRight className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
