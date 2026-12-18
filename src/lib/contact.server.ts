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
  if (trap) return { ok: true };

  const webhookUrl = process.env["CONTACT_WEBHOOK_URL"];
  if (!webhookUrl) return { ok: true };

  const headers = new Headers({ "content-type": "application/json" });
  const webhookToken = process.env["CONTACT_WEBHOOK_TOKEN"];
  if (webhookToken) headers.set("authorization", `Bearer ${webhookToken}`);

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({
      subject: "New VisionTrack contact message",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      replyTo: email,
    }),
  });
  if (!response.ok) {
    throw new Error(`Contact notification failed with status ${response.status}.`);
  }

  return { ok: true };
}
