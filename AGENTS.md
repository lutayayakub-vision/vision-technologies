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

- Ambient cursor parallax uses CSS vars --mx/--my on the page root, while the hero showcase and glass cards use Motion springs with per-layer transforms; why: both avoid per-frame React re-renders, and interactive surfaces need independent depth, tilt and recentering.
- International navigation, service, process, region and currency copy lives in src/lib/site-content.ts; why: visitor-facing strings and currency options can be localized without changing the page components.
- Quote requests use the submitQuote server function, private quote_submissions storage and notifyOwner; why: public visitors can send a request without gaining read access, while the project owner receives each genuine enquiry.
- Product management lives under src/routes/_authenticated/products/manage.tsx with admin checks enforced by has_role in every mutation and storage policy; why: the page guard alone cannot protect the public catalog or owner uploads.
- Product photos stay in private storage with no direct visitor read policy; public catalog queries verify publication with the public client before server-only signing of those rows, while managers sign with their authenticated client; why: visitors must not enumerate storage or obtain links for hidden products.
- Product prices are entered as decimal major units, converted with priceToCents and stored as integer cents; why: floating-point storage must not change displayed prices.

- Serialize the per-request TanStack Query cache through the router dehydration hooks; why: server-rendered product image links and client hydration must share the same initial data.
