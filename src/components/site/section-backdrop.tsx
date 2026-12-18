import type { ReactNode } from "react";

import network from "@/assets/traffic-network.jpg.asset.json";

/** One quiet road-image layer keeps the original continuous, open-page treatment. */
export function SectionBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-screen overflow-hidden">
          <img
            src={network.url}
            alt=""
            width={768}
            height={768}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-35"
          />
        </div>
      </div>
      {children}
    </div>
  );
}
