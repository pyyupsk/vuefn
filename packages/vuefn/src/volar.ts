import { readFileSync } from 'node:fs';

import { PAGES_DIR, routeFilePath, routeFileFor } from '#utils/route-file';

type CodePart = string | readonly [string, string?, number?, unknown?];

type EmbeddedCode = { id: string; content: CodePart[] };

type LanguagePlugin = (context: unknown) => {
  version: number;
  name: string;
  resolveEmbeddedCode(fileName: string, ir: unknown, file: EmbeddedCode): void;
};

/** The call that has no path yet: `defineRoute(` followed by the options or by nothing. */
const CALL = /defineRoute\s*\(\s*(?=[{)])/g;

/**
 * Volar plugin that types `defineRoute({ ... })` without the path argument.
 * Before the type check it inserts the path of the generated route file, so vue-tsc never sees the call without it.
 *
 * @returns The Vue language plugin, listed as `@vuefn/core/volar` in `vueCompilerOptions.plugins`.
 * @example
 * { "vueCompilerOptions": { "plugins": ["@vuefn/core/volar"] } }
 */
const vuefn: LanguagePlugin = () => ({
  version: 2.2,
  name: 'vuefn',
  resolveEmbeddedCode(fileName, _ir, file) {
    // script_ts is the compiled script that vue-tsc checks, not script_raw
    if (
      file.id !== 'script_ts' ||
      !file.content.some((part) => partOf(part).includes('defineRoute'))
    ) {
      return;
    }

    const path = routePathOf(fileName);

    if (!path) {
      return;
    }

    file.content = withPath(file.content, path);
  },
});

function partOf(part: CodePart): string {
  return typeof part === 'string' ? part : part[0];
}

function routePathOf(fileName: string): string | null {
  const file = fileName.replaceAll('\\', '/');
  const marker = `/${PAGES_DIR}/`;

  // a page can sit in a folder that is also named pages, so try each one from the outside in
  for (let at = file.indexOf(marker); at >= 0; at = file.indexOf(marker, at + 1)) {
    // the route file does not exist until the first vite dev or build
    try {
      return routeFilePath(readFileSync(routeFileFor(file.slice(0, at), file), 'utf8'));
    } catch {
      continue;
    }
  }

  return null;
}

function withPath(content: CodePart[], path: string): CodePart[] {
  const inserted = `${JSON.stringify(path)}, `;
  const result: CodePart[] = [];

  for (const part of content) {
    if (typeof part === 'string' || !part[0].includes('defineRoute')) {
      result.push(part);
      continue;
    }

    const [text, source, offset, data] = part;

    if (source === undefined || offset === undefined) {
      result.push([text.replaceAll(CALL, () => inserted), source, offset, data]);
      continue;
    }

    let seen = 0;

    for (const match of text.matchAll(CALL)) {
      const at = (match.index ?? 0) + match[0].length;
      result.push([text.slice(seen, at), source, offset + seen, data], inserted);
      seen = at;
    }

    result.push([text.slice(seen), source, offset + seen, data]);
  }

  return result;
}

export default vuefn;
