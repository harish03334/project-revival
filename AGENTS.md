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

## Imported app (Kural Kavasam UAE)
- The whole app is one screen: `src/routes/index.tsx` renders `src/components/KuralApp.tsx`, which switches tabs in state. Why: migrated as-is from a Google AI Studio single-page app.
- Imported components keep their hard-coded Tailwind colors rather than semantic tokens. Why: preserves the original look exactly.
- Safety Assistant scans go by direct browser `fetch` to the user's n8n webhook (`src/services/scanService.ts`), with `src/engine/scamRules.ts` as the offline fallback; every scan is kept in localStorage and feeds the dashboard and Incident Reports. Why: the user asked for a live RAG verdict with no mock data and no n8n connector.
- Image scans (`src/services/imageScanService.ts`) read QR codes with jsQR and text with tesseract.js, both loaded with `import()` inside the handler, and only the extracted text goes to the webhook. Why: these libraries are browser-only and large, and the user wants images to stay in the browser.
- Live verdicts are cached in localStorage by message + language inside `runScan`; local-rule fallbacks are never cached. Why: the user's n8n workflow is rate-limited during demos.
