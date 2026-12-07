@AGENTS.md

## Deployment

**Merging to `main` deploys the live site.** Treat every merge to `main` as a production release:

- Do the work on a feature branch and open a pull request; never push straight to `main`.
- Check the change builds (`pnpm build`) before it is merged.
- Changes to `wrangler.jsonc` (D1/R2 bindings, Durable Objects, crons, limits) and schema or seed changes affect production data and infrastructure as soon as they merge. Call them out in the pull request.
- `*.workers.dev` hostnames send `X-Robots-Tag: noindex` (see `src/middleware.ts`), so only the custom domain is indexed.
- `www.` hostnames get a 301 to the bare domain (`www.kalonafrika.org` -> `kalonafrika.org`, same path and query; also in `src/middleware.ts`). Add both as Worker custom domains.
