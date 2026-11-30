import { expect, it } from 'vitest';

import { fixHtml } from '#utils/html';

const broken = `
			const result = [];
			if (bodyVnode) result.push(bodyVnode);
			if (hydrated.value && headChildren.length > 0) result.push(Vue.h(Vue.Teleport, { to: "head" }, headChildren));
			return result.length === 1 ? result[0] : Vue.h(Vue.Fragment, result);
		};`;

it('keeps Body as the root after hydration, with the head Teleport inside it', () => {
  const fixed = fixHtml(broken) ?? '';

  expect(fixed).not.toContain('const result');
  expect(fixed).toContain('Vue.h(Body, bodyVnode.props');
  expect(fixed).toContain('return bodyVnode;');
});

it('leaves a module without the broken render alone', () => {
  expect(fixHtml(fixHtml(broken) ?? '')).toBeNull();
  expect(fixHtml('export const Html = {};')).toBeNull();
});
