import { EventEmitter } from 'node:events';
import { resolve } from 'node:path';

import type { Plugin, ViteDevServer } from 'vite';
import { expect, it, vi } from 'vitest';

import { vuefn } from '#vite';

const calls: (() => void)[] = [];

vi.mock('#lib/generate', () => ({
  generateRoutes: () =>
    new Promise((done) => calls.push(() => done({ routes: new Map(), warnings: [] }))),
}));

it('runs one route refresh at a time in dev', async () => {
  vi.useFakeTimers();
  const [plugin] = [vuefn()].flat() as Plugin[];
  const root = resolve('/app');
  const { config, configureServer } = plugin ?? {};

  if (typeof config !== 'function' || typeof configureServer !== 'function') {
    throw new Error('vuefn has no config or configureServer hook');
  }

  const ready = config.call({} as never, { root }, { command: 'serve', mode: 'development' });
  calls.shift()?.();
  await ready;

  const watcher = new EventEmitter();
  const server = { watcher, config: { logger: { error() {} } } };
  await configureServer.call({} as never, server as unknown as ViteDevServer);
  const page = resolve(root, 'src', 'pages', 'index.vue');

  watcher.emit('change', page);
  await vi.advanceTimersByTimeAsync(50);
  watcher.emit('change', page);
  await vi.advanceTimersByTimeAsync(50);
  expect(calls).toHaveLength(1);

  calls.shift()?.();
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toHaveLength(1);
  vi.useRealTimers();
});
