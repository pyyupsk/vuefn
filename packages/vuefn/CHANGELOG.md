# @vuefn/core

## 0.1.1

### Patch Changes

- 6eade06: In `vite dev`, a page that your editor saves empty for a moment keeps its route, so the app does not reload or show a 404.
- faa5ae0: Pages no longer mount twice after hydration. The plugin fixes `Html` from `@tanstack/vue-router` 1.170.42 in your app until TanStack/router#8816 is released.
- bba9bad: `defineRoute({ ... })` without a path now gets its types in a page inside a folder named `pages`, such as `src/pages/docs/pages/intro.vue`.
- e75295e: In `vite dev`, vuefn reads the pages again one change at a time, so a slow refresh can no longer write old routes over new ones.
- b6c98b1: `@vuefn/core` accepts `@tanstack/vue-start` 1.170 as a peer, and new apps start on 1.170.
