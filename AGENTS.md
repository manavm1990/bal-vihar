# AGENTS.md

This file is the canonical source of AI agent instructions for this repository.
If tool-specific instruction files exist, they should defer to this file.

## Project Overview

**Bal Vihar of St. Louis**: a Turborepo monorepo with a Next.js 16 website and a Sanity Studio CMS for the Center for Indian Cultural Education, a community organization that teaches Indian culture and values to children.

```
apps/website/            Next.js 16 public site (App Router, Turbopack)
apps/studio/             Sanity Studio
packages/schemas/        Shared Sanity schemas and generated types
packages/typescript-config/
```

Stack: Bun, Next.js 16, React 19, strict TypeScript, Tailwind CSS v4, Radix UI, React Hook Form + Valibot, Sanity + `next-sanity`, Biome.

## Commands

Run from the repo root (Turborepo fans out to each workspace). Bun is only for `bun install` / `bun update`; run everything else with `npx turbo`:

- `npx turbo run dev` - website and studio dev servers
- `npx turbo run build` - build all workspaces
- `npx turbo run lint` / `npx turbo run lint:fix` - Biome check / autofix
- `npx turbo run typecheck` - `tsc --noEmit` in every workspace
- `npx turbo run typegen --filter=@bv/studio` - Sanity `schema.json` + `sanity.types.ts` (studio only); commit the output
- `npx turbo run deploy --filter=@bv/studio` - publish the hosted Studio (needed after schema or desk changes; needs `npx sanity login`)

Scope a task with `npx turbo run <task> --filter=@bv/<name>`. Pre-push runs typegen, typecheck, and test — commit regenerated type files when typegen drifts.

## Contribution guardrails

- **Code changes are made by the maintainer.** Other contributors bring requests to the maintainer and edit content in Sanity Studio. Anyone the maintainer invites to change code clones (never forks) and opens a PR; see `CONTRIBUTING.md`.
- **PRs only** into `main`. Direct pushes should be blocked by GitHub branch protection (org/repo setting; not enforceable from this file alone).
- **Default reviewer / CODEOWNERS**: `.github/CODEOWNERS` → `@manavm1990`. Require a CODEOWNERS review on the default branch.
- **Conventional commits** enforced by Husky `commit-msg` + CI (`commitlint`). Format: `type: subject` (optional scope). Prefer a clear subject over a perfect scope; see `CONTRIBUTING.md`.
- **Pre-commit**: `lint-staged` → Biome on staged files only; lint errors in untouched files never block. **Pre-push**: Sanity typegen drift check, then `npx turbo run typecheck test --filter='...[origin/main]'` (changed packages and their dependents only). **CI**: `npx turbo run typecheck`, `test` and `lint`, filtered to changed packages (`--filter="...[<base sha>]"`) on PRs and unfiltered on pushes to `main`. Never add repo-wide checks to hooks; a problem in an untouched package must not block a quick fix.
- **Agent skills** live in `.agents/skills/` and are locked in `skills-lock.json`. `bun install` runs `skills update` (postinstall) so skills stay current; commit any resulting skill/lock changes in the same PR when they appear. Do not add/remove skills unless asked.
- **MCP**: workspace servers are in root `.mcp.json` (portable `mcpServers` format). Do not reintroduce `.vscode/mcp.json`.

## Code Standards

- Strict TypeScript (`noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`); no `any`.
- **Prefer implicit function return types.** Let TypeScript infer them; do not annotate `: ReturnType` on functions unless a public contract truly needs a wider or nominal type that inference cannot express.
- **Prefer `as const` (const assertion)** to tighten object and array types — literal keys, readonly tuples, narrow unions — over writing the widened type by hand or adding an explicit return annotation. `as const` is not a type assertion: it asks the compiler to infer more narrowly from a value it already checked, and needs no justifying comment.
- **No comments, except where they carry weight.** Deliberate names carry intent. Comments are required to justify every `useEffect`, lint/type ignore (`biome-ignore`, `@ts-expect-error`) and type assertion (`as T`, `!`) — constructs that override or force a type the checker did not infer; remove the construct instead when it can't be justified. Framework boilerplate comments (Sanity, Next.js config) and the required TSDoc on UI primitives stay. Otherwise, add a comment only when asked.
- **Clean code baseline.** Follow [Clean Code JavaScript](https://github.com/ryanmcdermott/clean-code-javascript) for naming, functions and error handling; every rule in this file wins where they differ (its comment and class advice does not apply here).
- **Function parameters:** positional for one or two inputs; three or more take one object, destructured in the signature. Inline callbacks and framework-fixed signatures are exempt; destructure component props in the signature.
- **Name utilities for what they do:** `get` reads existing state, `parse` interprets raw input, `derive` computes a value from other values, `find` searches a collection, `format` produces display text, `create` builds from input.
- **Put one-use expressions where they are consumed** (build a payload field inside the object that receives it). Keep a local `const` only when it is reused or names a meaningful step.
- **One owner per business rule.** Share logic when callers follow the same rule and should change together; similar-looking code that serves different contracts stays separate.
- Accessibility rules are enforced; use semantic HTML, labelled form controls and proper heading order.
- Imports are ordered and cycle-checked by Biome.
- Prefer custom hooks over direct hook use in components.
- Tailwind utility classes and existing design tokens only; no inline styles, no custom CSS unless unavoidable. Use the established component library (Radix UI) for UI primitives.
- Mobile-first responsive design. Variants via `class-variance-authority`.
- Forms: Valibot schema, React Hook Form for state, a server action (`'use server'`) for submission, typed inputs (`ContactFormInputs` pattern).

Path aliases (`apps/website`): `@components/*` -> `./app/components/*`, `@lib/*` -> `./app/lib/*`. Workspace packages: `@bv/schemas`, `@bv/typescript-config`.

### Website component file organization (`apps/website`)

- **One exported component per file** when the file is a page or shared module.
- **Exception: UI primitive families** (currently `accordion.tsx`, `card.tsx`, `form/fields.tsx` and `typography.tsx` in `app/components/ui/`) live in one file with named exports, ordered: imports, types, props interfaces, exported components (alphabetical), then private helpers (`cva` variants, helper components, functions; alphabetical).
- **Every exported primitive gets a one-line TSDoc plus an `@example`** showing real usage. Style differences are typed `variant`s (via `cva`), never an `as` prop; each component fixes its HTML element. Spread the element's native props (`ComponentPropsWithoutRef<"h2">`) and merge `className` with `cn()`.
- **File order, top to bottom:** imports; shared types (anything that is not a component's props); constants (`SCREAMING_SNAKE_CASE` for anything someone might edit: copy, lists, options, organization facts, settings, timings, limits, colors, class strings, animation presets, and `defineQuery` GROQ queries per Sanity's TypeGen convention; camelCase for fixed identifiers, values derived from other constants, patterns, paths and test fixtures; exports a framework reads by name, such as an `opengraph-image`'s `alt`, `size` and `contentType`, keep the framework's spelling); **functions Next.js calls by name** (`generateMetadata`, `generateStaticParams` and the like), alphabetical, above every component and its props type; the **exported component first** among components; other colocated components, alphabetical; then **utility functions (anything else that is not a component) below all components**, alphabetical.
- **A component's props type sits directly above that component.** Only non-props types go under the imports.
- **Components and hooks are always `function` declarations**, never arrows, and the one a file exists for is `export default function` (`export default function Page() { return (…); }`, `export default function useContact() { return useActionForm({…}); }`), even when the body is a single `return`. Single-use components are colocated below the exported one, not moved to their own file.
- **Utilities (neither components nor hooks): single-statement functions are implicit-return arrows** (`const isTableLine = (line: string) => …`); multi-statement ones are `function` declarations. `is*` helpers are plain boolean predicates; use a type guard (`x is T`) only when it narrows a union.
- **Name utilities with verbs** (`createParagraph`, `getPolicies`, `isTableLine`, `parseMarkdown`, `normalizeHref`). Nouns and PascalCase are for components, and hooks start with `use`. A function named like a noun reads as a component. Build-from-input helpers are `create*`, read-back helpers are `parse*`; no `to*`/`from*`.
- Colocated helpers are only called at render time, so arrows below the component are safe. **Module-level data built while the module loads** (such as schema field definitions) must define its arrow helpers _above_ that data, since arrows are not hoisted.
- **Sort lists alphabetically** (case-insensitive): barrel `export { … }` blocks and registries such as `schemaTypes`. Generated files (`sanity.types.ts`, `schema.json`) are never hand-edited.
- **Don't repeat the folder (or route) name in the file name.** The parent path already carries that context—name the file for its role (`actions.ts`, `data.ts`, `use-contact.ts`, `index.tsx`), not `contact-form.client.tsx` inside `questions/form-client/`. A form's schema file is `form.client.types.ts`. **Exceptions only when a tool or platform convention requires a pattern** (Bun: `*.test.ts`, form suites use `form.test.ts`; Next.js reserved files like `error.tsx` / `page.tsx` / `layout.tsx`).
- **Client modules** use the `name.client.tsx` suffix (`teaching-faculty.client.tsx`, `search-menu.client.tsx`) so the path reads as client. Import them with that segment included (`@components/event-card.client`, `./search-menu.client`)—TypeScript will not resolve a bare `@components/event-card` to `event-card.client.tsx`. Never name a file bare `client.tsx`: when a client component needs its own folder, the folder carries the name (`form-client/index.tsx`, `mobile-client/index.tsx`) and is imported as `./form-client`. Everything under `app/components/ui/` is client-side UI, so it never takes the suffix: UI primitive families keep plain established names (`button.tsx`, `card.tsx`, or a compound folder like `form/fields.tsx`, `image-gallery/index.tsx`).
- **Hooks never share a file with components.** A component with its own hook becomes a folder: the component is `index.tsx`, the hook is `use-*.ts` beside it, both `export default` (`markdown-content/index.tsx` + `markdown-content/use-markdown-sections.ts`). Import the folder (`./markdown-content`). A client component keeps the name `index.tsx` (with `"use client"`), not `client.tsx` or a `.client` suffix (`directory/index.tsx`). A hook used by more than one component goes in `app/lib/hooks/` (`use-selected-item.ts`); only a hook used by one component gets a folder.
- **Shared/reused UI** gets its own file under `app/components/` (kebab-case). Do not extract a separate file for single-use server presentational pieces.
- Prefer **omitting braces** on single-statement `if` bodies (including multi-line `return (` … `)`).
- Prefer **ternary returns** for simple null/branch UI: `return !src ? null : ( <Image … /> );`

## Usability

The Studio and the website are used by volunteers and parents who are not technical. Design for the person who reads nothing and clicks the obvious thing.

- Every card, link and button lands on exactly what its label names; check the destination, not only that it loads.
- The one action that finishes a task (Publish, Submit, Enroll) is large, labelled in plain words and visible without scrolling or hunting.
- Help text, descriptions and errors are at least body size; never shrink instructions to the smallest muted size.
- Optional fields never look like errors when empty. Pick a safe default (such as a notice that expires after 24 hours) instead of requiring a decision, and say the default in the field's description.
- Say what happens next in plain language ("Your changes are not on the website yet"), not system terms (draft, document, singleton).
- Studio behaviour that Sanity's defaults get wrong for these users is fixed once in `apps/studio/components/` rather than per field.

## Testing

- Test observable behavior through the interface callers use: realistic inputs, important failure paths, and regressions a user or downstream consumer would notice.
- Each test covers a distinct risk; fold redundant assertions into an existing scenario. Keep tests for genuinely different contracts even when the examples look alike.
- Assert call counts or ordering only when they protect behavior (such as no duplicate write); never pin private helpers or incidental details.

## Finishing the Work

Run the relevant checks for what changed, then look for conventions Biome misses: function parameters, alphabetical ordering and assertion comments. When the requested work is done and checks pass, stop and report. Do not start extra review or hardening rounds, or launch reviewer sub-agents, unless asked; if a deeper review looks worthwhile, say so at the end.

## Agent Skills

Skills live in `.agents/skills/`. Read the matching `SKILL.md` (and only the needed `references/` files) before doing work in that domain.

| Skill                             | Use when                                                                                                                                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content-modeling-best-practices` | Schema architecture: references vs objects, reuse vs nesting, taxonomies, omnichannel models, reviewing page-shaped or presentation-driven schemas                                 |
| `frontend-design`                 | New or reshaped visual design, typography, distinctive aesthetic direction                                                                                                         |
| `frontend-ui-engineering`         | Building or changing user-facing UI, layouts, accessibility, component state                                                                                                       |
| `sanity-best-practices`           | Schemas (`defineType` / `defineField`), GROQ / `defineQuery`, TypeGen, Portable Text, images, Studio structure, Visual Editing, Sanity + Next.js integration, Functions/Blueprints |
| `seo-aeo-best-practices`          | Page/metadata SEO, Open Graph, sitemaps, `robots.txt`, JSON-LD, EEAT, AI-answer (AEO) readiness                                                                                    |
| `turborepo`                       | `turbo.json`, pipelines, caching, `--filter` / `--affected`, internal packages, monorepo task wiring                                                                               |
| `vercel-composition-patterns`     | Compound components, boolean-prop cleanup, flexible component APIs, React 19 composition patterns                                                                                  |
| `vercel-react-best-practices`     | React/Next performance: waterfalls, bundle size, server/client data fetching                                                                                                       |
| `vercel-react-view-transitions`   | Native View Transitions: shared elements, route changes, list reorder, enter/exit, Suspense reveals — prefer over Motion for continuity animations                                 |
- Prefer the single most specific skill first; load a second only when the task truly crosses domains.
- Content architecture / field-shape decisions -> `content-modeling-best-practices`; Sanity implementation (defineType, GROQ, Studio, Next) -> `sanity-best-practices`.
- Public page SEO, metadata or structured data -> `seo-aeo-best-practices`.
- Monorepo, build or package work -> `turborepo`.
- UI implementation -> `frontend-ui-engineering`; visual direction -> `frontend-design`; component API shape -> `vercel-composition-patterns`.
- Page/route continuity, shared-element morphs, list reorder, or enter/exit without a motion library -> `vercel-react-view-transitions`.
- Finish non-trivial changes with the built-in `/code-review`.
- Do not add, remove or broaden the skill set unless explicitly asked.
- Never hand-edit files under `.agents/skills/`; `skills update` overwrites them. Put project rules in this file.
- Verify with the project's own tooling (`npx turbo run lint typecheck test --filter=...`); do not install a framework, test runner or type checker just to check work, and say what you could not run.
- For menus, dialogs, tabs, listboxes and comboboxes, follow the WAI-ARIA APG pattern exactly.
- After install or deliberate `npx skills update -y`, if `skills-lock.json` or `.agents/skills/**` change, commit them (do not hand-edit hashes).

## MCP Servers

Configured in root `.mcp.json` (not `.vscode/mcp.json`):

- `next-devtools` - Next.js 16 diagnostics and guidance
- `sanity` - Sanity content and schema
- `vercel` - deployments, build and runtime logs

## Sanity

- Shared schemas/types: `packages/schemas`
- Studio app: `apps/studio`
- Public site consumption: `apps/website`
- **`apps/studio/sanity.cli.ts` is load-bearing** — keep `api.projectId` / `api.dataset`, `deployment.appId`, and `typegen` (`path` → website sources, `schema` → `schema.json`, `generates` → `../website/sanity.types.ts`, `overloadClientMethods: true`) in sync with the real Sanity project and website query locations. Do not “simplify” or relocate typegen without updating pre-push/CI drift paths.

Follow `.agents/skills/sanity-best-practices/SKILL.md` and load only the relevant references (usually `references/schema.md`, `references/groq.md`, and/or `references/nextjs.md`).

1. **Schemas first in the shared package** — define or change document/object types in `packages/schemas`, not duplicated inside the website app.
2. **Studio follows shared schemas** — wire Studio structure/plugins in `apps/studio`; keep desk structure and singletons aligned with schema reality.
3. **Typed GROQ** — prefer `defineQuery` and generated types via TypeGen over untyped string queries and manual interfaces.
4. **References over denormalization** — model relationships with `reference` fields; resolve with GROQ projections. Let Sanity generate ordinary document `_id`s; use explicit IDs mainly for Studio-controlled singletons.
5. **Next.js integration** — fetch on the server by default in `apps/website`. Use the skill’s Next.js guidance for Live Content API, draft/preview, and Visual Editing rather than inventing a parallel data layer.
6. **Portable Text and images** — render PT through shared components; use the Sanity image pipeline / Next image patterns from the skill (`references/image.md`, `references/portable-text.md`).
7. **No production video on Sanity file assets** — use Mux / Media Library / external hosts per the skill’s video rules.
8. **Validate in both apps** — after schema changes, ensure Studio still loads and website queries/types still build (`turbo` filtered tasks as needed).
9. **Sanity is for content the committee may edit** — urgent home page notices, classroom pages, photos, the calendar, the FAQs (questions and answers), the policies, the Impact Award's yearly details (dates, hours, coordinator, links), and lists of names (teachers, volunteers). When in doubt, make a page editable. Only clearly fixed content (official documents, forms, Terms, Privacy) is static in `apps/website/app/lib/constants.ts`, `apps/website/app/lib/static-page-content.ts` or `apps/website/public/`. For Sanity-backed content, the website reads published documents and never substitutes stand-in content in code; an empty result renders an empty state.

## SEO

Load `.agents/skills/seo-aeo-best-practices/SKILL.md` (references: `technical-seo.md`, `structured-data.md`, `eeat-principles.md`, `aeo-considerations.md`). When metadata is CMS-driven, also load `sanity-best-practices` -> `references/seo.md`.

1. Every public route exposes metadata through Next.js App Router patterns (`metadata` / `generateMetadata`), not ad-hoc `<head>` tags.
2. Prefer canonical, absolute URLs consistent with the production domain when emitting OG/canonical/JSON-LD.
3. Structured data must match visible content; do not mark up content that is not on the page.
4. If SEO fields live in Sanity, add/adjust them in `packages/schemas`, edit them in Studio, query them explicitly, and map them into `generateMetadata` / JSON-LD on the website.
5. Keep `sitemap` and `robots` generated from the real route inventory—avoid hand-maintained stale path lists.
6. After SEO changes, check title/description uniqueness, canonical targets, and that JSON-LD parses as valid structured data.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
