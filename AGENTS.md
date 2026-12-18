<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The public showcase is one page: `src/routes/index.tsx` holds the first screen and composes anchored sections from `src/components/site/*`; navigation uses in-page anchors. Why: the owner asked for one smooth-scrolling shell.
- Demo risk maths (TTI, collision probability, status thresholds) lives in `src/lib/collision.ts` as pure functions with tests in `src/test/collision.test.ts`; the canvas only draws. Why: the rules stay testable.
- Contact messages are stored in `contact_submissions` from server code, then emailed with `notifyOwner`. Why: no message may depend on email alone.

- The public `/dashboard` route composes `src/components/dashboard/*`; signed-in operations use `src/lib/traffic.functions.ts` and caller-scoped Lovable Cloud policies. Why: everyone can open the control centre without exposing saved camera addresses or operator records.

- Vite explicitly defines the public Cloud browser URL and publishable key for deployment; never define private credentials or edit generated Cloud clients. Why: published bundles must not depend on missing build-time environment injection.
