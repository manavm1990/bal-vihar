# AGENTS.md (apps/studio)

Extends the root `AGENTS.md`; everything there still applies.

## Styling

- Style Studio UI with `@sanity/ui` components and their theme props first (`Card`, `Heading`, `Text`, `Stack`; `tone`, `scheme`, `border`, `radius`, `padding`). They follow the Studio theme and light/dark mode for free.
- Never hand-write light/dark overrides (`[data-scheme="dark"] &`, hard-coded `#fff`). Let `Card` (`scheme`, `tone`) supply colours.
- Use `styled-components` only for what Sanity UI cannot express: brand colours from `theme.ts`, animations, hover effects. Extend Sanity UI components (`styled(Card)`) over raw elements where one fits.
- Keep styled components in the same file, below the React components, alphabetical. No `.css` files: they are global in the Studio and cannot read `BRAND`.
- Dynamic style values use transient props (`$delay`), not `shouldForwardProp`.
- Every animation includes the shared `prefers-reduced-motion` reset.
