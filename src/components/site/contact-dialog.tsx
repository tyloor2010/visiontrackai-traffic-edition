import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { sendContactMessage } from "@/lib/contact.functions";

import { EYEBROW, PILL } from "./section";

const FIELD =
  "mt-2 w-full rounded-xl border border-foreground/25 bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-foreground/35 focus:border-ice focus:outline-hidden";

interface ContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContactDialog({ open, onOpenChange }: ContactDialogProps) {
  const send = useServerFn(sendContactMessage);
  const [sent, setSent] = useState(false);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (result) => {
      if (result.ok) setSent(true);
    },
  });
  const failed = mutation.isError || (mutation.isSuccess && !mutation.data.ok);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setSent(false);
      mutation.reset();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const read = (key: string) => {
      const value = form.get(key);
      return typeof value === "string" ? value : "";
    };
    mutation.mutate({
      data: {
        name: read("name"),
        email: read("email"),
        message: read("message"),
        trap: read("website"),
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-2xl border-foreground/20 bg-background/95 p-5 sm:p-7 backdrop-blur-xl max-sm:w-[calc(100vw-2rem)] max-sm:rounded-2xl">
        <DialogHeader>
          <p className={EYEBROW}>VisionTrack: Traffic (Vision Box)</p>
          <DialogTitle className="font-display text-xl font-normal text-ice">
            Contact Us
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-foreground/70">
            Project inquiries from competition judges, mentors and transport and city infrastructure
            collaborators.
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div role="status" className="rounded-xl border border-safe/50 px-4 py-6 text-center">
            <p className="font-display text-sm text-safe">Message received</p>
            <p className="mt-2 text-sm text-foreground/75">Thank you for reaching out.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs font-semibold uppercase tracking-[0.08em]">
              Name
              <input name="name" required maxLength={100} autoComplete="name" className={FIELD} />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em]">
              Email
              <input
                name="email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                className={FIELD}
              />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em]">
              Message
              <textarea name="message" required maxLength={2000} rows={4} className={FIELD} />
            </label>
            <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
              <input name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {failed ? (
              <p role="alert" className="text-sm text-critical">
                Your message was not sent. Please try again.
              </p>
            ) : null}
            <button
              type="submit"
              disabled={mutation.isPending}
              className={`${PILL} w-full disabled:opacity-50`}
            >
              {mutation.isPending ? "Sending…" : "Send Message"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
