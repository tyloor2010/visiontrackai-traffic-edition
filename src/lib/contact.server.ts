import { notifyOwner } from "@lovable.dev/email-js";

import type { ContactInput } from "./contact.schema";

export async function storeAndNotify(data: ContactInput): Promise<{ ok: boolean }> {
  const { name, email, message, trap } = data;
  const id = crypto.randomUUID();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("contact_submissions")
    .insert({ id, name, email, message });
  if (error) {
    console.error("contact submission not stored:", error.message);
    return { ok: false };
  }
  if (trap) return { ok: true }; // a bot: stored, not emailed
  await notifyOwner(
    {
      subject: "New VisionTrack: Orbital contact message",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      replyTo: email,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
  );
  return { ok: true };
}
