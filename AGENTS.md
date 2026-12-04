# Dashboard library

Read [README.md](README.md), [component reference](docs/components.md), and the affected
source and tests before changes. Preserve public exports, CSS classes, tokens, appearance,
and both Solid and CSS-only use. Keep documentation and behavioral tests with contract changes.
Run `make check` locally. Do not run formatters.
Topic docs: [theming](docs/theming.md), [patterns](docs/patterns.md), [demo](docs/demo.md),
[AffectUI catalog](docs/affectui-catalog.md) and [plan](docs/affectui-plan.md), and the
[multi-product plan](docs/multi-product-plan.md).
The [agent evaluation scenarios](docs/agent-evaluation.md) are unexecuted prompts, not results.

The roadmap, [docs/roadmap.md](docs/roadmap.md), holds all current and future work; its Status is the resume point.

## Verification

`make clean` removes the generated directories `dist`. It preserves the installed environment and refuses symlinked outputs.

- `make test-ci` runs `pnpm run check`: type-aware lint, type checks, and Vitest. `make check` runs
  `typecheck`, `test` and `test-browser`, so it builds the package and runs the Chromium
  cases but omits lint (LUD-5). Run both before handing off. Read `.node-version` and
  `package.json` for the runtime and package manager pins.
- `tests/types.ts` checks TSX types. `tests/ui.test.tsx` checks component
  behavior and server rendering. `tests/packed.test.ts` exercises the
  packed JS, declarations, conditional exports, and CSS assets.
- `tests/browser/` checks interaction, focus, geometry, themes, and
  CSS-only editorial usage. Demo coverage exercises the fixture inventory.
- Edit: `pnpm exec playwright test tests/browser/geometry.spec.ts --grep
  'modal confines' --workers=1` checks modal focus and inertness against
  the built `dist`; rebuild after changing source.
- Change: `make test` builds and checks TSX, server rendering and the packed
  consumer. `make test-browser` builds and checks Chromium interactions.
- Package exports and built files: `tests/packed.test.ts`; modal focus and
  dismissal: `tests/browser/geometry.spec.ts`; popover and forms: `tests/browser/affectui.spec.ts`;
  search: `tests/browser/search-dialog.spec.ts`; tables: `tests/ui.test.tsx`
  and `tests/browser/affectui.spec.ts`; token and theme application:
  `tests/browser/theme.spec.ts`, `themes.spec.ts`, and `theme-dark.spec.ts`.
- Coverage is unmeasured: no `make coverage` target or declared Vitest coverage
  provider. Stryker is not installed. Browser tests exercise built artifacts,
  so rebuilding is essential before fault injection.
- Performance workload is unspecified (LUD-6, LUD-7). The browser cases cover behavior
  and layout. In-scope consumers include Stats, Stuff, and bctl.
