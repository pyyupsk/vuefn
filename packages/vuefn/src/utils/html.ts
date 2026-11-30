/** The module of the `Html` component in `@tanstack/vue-router`. */
export const HTML_MODULE = '/@tanstack/vue-router/dist/esm/Html.js';

// shortcut: matches the render of vue-router 1.170.42 only, delete once TanStack/router#8816 ships
const RENDER =
  /const result = \[\];\s*if \(bodyVnode\) result\.push\(bodyVnode\);[\s\S]*?return result\.length === 1 \? result\[0\] : Vue\.h\(Vue\.Fragment, result\);/;

// after hydration, the Teleport for <head> goes inside Body, so the root vnode keeps its type
const FIXED = `if (!hydrated.value || headChildren.length === 0) return bodyVnode;
const head = Vue.h(Vue.Teleport, { to: "head" }, headChildren);
if (!bodyVnode || bodyVnode.type !== Body) return Vue.h(Vue.Fragment, [bodyVnode, head]);
const bodyChildren = bodyVnode.children;
const content = Array.isArray(bodyChildren) ? () => bodyChildren : bodyChildren?.default;
const body = Vue.h(Body, bodyVnode.props, { default: () => [...(content?.() ?? []), head] });
body.dirs = bodyVnode.dirs;
body.ref = bodyVnode.ref;
return body;`;

/**
 * The `Html` module without the remount after hydration (TanStack/router#8815),
 * or null when the module does not have the broken render.
 */
export function fixHtml(code: string): string | null {
  return RENDER.test(code) ? code.replace(RENDER, FIXED) : null;
}
