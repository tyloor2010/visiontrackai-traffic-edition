import { Menu, X } from "lucide-react";
import { useState } from "react";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { NAV } from "./nav";

const LINK =
  "block w-full border-t border-foreground/15 py-5 text-left text-xs font-semibold uppercase tracking-[0.08em] text-foreground/90 transition-colors first:border-t-0 hover:text-ice";

const ROUND =
  "grid size-10 place-items-center rounded-full border border-foreground/50 backdrop-blur-sm transition-colors hover:bg-foreground/10";

/** Phone-only menu: a round button in the header that slides a glass panel in from the side. */
export function MobileMenu({ onContact }: { onContact: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button type="button" aria-label="Open menu" className={ROUND}>
            <Menu className="size-4" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="right"
          // Returning focus to the header button would scroll the page back to the top
          // right after an in-page link moved it.
          onCloseAutoFocus={(event) => event.preventDefault()}
          className="flex w-[82vw] max-w-sm flex-col gap-0 rounded-l-[1.75rem] border-l border-foreground/30 bg-background/85 p-0 backdrop-blur-md [&>button:last-of-type]:hidden"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 pt-6 pb-4">
            <SheetTitle className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-foreground/60">
              Menu
            </SheetTitle>
            <SheetClose asChild>
              <button type="button" aria-label="Close menu" className={ROUND}>
                <X className="size-4" />
              </button>
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">Links to each part of the page</SheetDescription>
          <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)} className={LINK}>
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onContact();
              }}
              className={LINK}
            >
              Contact Us
            </button>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
