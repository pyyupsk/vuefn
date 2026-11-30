import path from 'node:path';

function exportedNames(statement) {
  if (statement.type !== 'ExportNamedDeclaration') {
    return [];
  }

  const d = statement.declaration;

  if (d?.type === 'FunctionDeclaration') {
    return [d.id?.name];
  }

  if (d?.type === 'VariableDeclaration') {
    return d.declarations.map((v) => v.id?.name);
  }

  return [];
}

const composablePlace = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Composables live in hooks/useName.ts, one folder for all of them.' },
    schema: [],
    messages: {
      outside: 'Move the composable {{name}} into hooks/{{name}}.ts.',
      filename: 'A file in hooks/ is named useName.ts.',
    },
  },
  create(context) {
    const file = context.filename;
    const inHooks = /[\\/]hooks[\\/][^\\/]+$/.test(file);

    return {
      Program(program) {
        if (inHooks && !/^use[A-Z][A-Za-z]*(\.test)?\.ts$/.test(path.basename(file))) {
          context.report({ node: program, messageId: 'filename' });
        }

        // Pinia names its stores useNameStore and keeps them in stores/.
        if (inHooks || /[\\/]stores[\\/][^\\/]+$/.test(file)) {
          return;
        }

        for (const statement of program.body) {
          for (const name of exportedNames(statement).filter((n) => /^use[A-Z]/.test(n ?? ''))) {
            context.report({ node: statement, messageId: 'outside', data: { name } });
          }
        }
      },
    };
  },
};

const componentFolder = {
  meta: {
    type: 'suggestion',
    docs: { description: 'A .vue file is a page or sits in components/<category>/.' },
    schema: [],
    messages: {
      place: 'Put this file in pages/ or in components/<category>/.',
    },
  },
  create(context) {
    const file = context.filename;

    if (!file.endsWith('.vue') || /[\\/]pages[\\/]/.test(file)) {
      return {};
    }

    if (/[\\/]components[\\/][^\\/]+[\\/][^\\/]+\.vue$/.test(file)) {
      return {};
    }

    return {
      Program(program) {
        context.report({ node: program, messageId: 'place' });
      },
    };
  },
};

const ORDER = ['constant', 'macro', 'composable', 'state', 'derived value', 'handler', 'effect'];
const MACROS = new Set([
  'defineProps',
  'defineEmits',
  'defineModel',
  'defineSlots',
  'withDefaults',
]);
const STATE = new Set([
  'ref',
  'reactive',
  'shallowRef',
  'shallowReactive',
  'customRef',
  'toRef',
  'toRefs',
  'useTemplateRef',
]);
const EFFECTS = new Set(['watch', 'watchEffect', 'watchPostEffect', 'watchSyncEffect']);
// in the order Vue runs them: vuejs.org/api/composition-api-lifecycle.html
const LIFECYCLE = [
  'onServerPrefetch',
  'onBeforeMount',
  'onMounted',
  'onBeforeUpdate',
  'onUpdated',
  'onActivated',
  'onDeactivated',
  'onBeforeUnmount',
  'onUnmounted',
  'onErrorCaptured',
  'onRenderTracked',
  'onRenderTriggered',
];

const CASTS = new Set(['TSAsExpression', 'TSNonNullExpression', 'TSSatisfiesExpression']);
const unwrap = (node) => (CASTS.has(node?.type) ? unwrap(node.expression) : node);
const isFunction = (node) =>
  node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression';

function calleeName(node) {
  const call = unwrap(node);

  if (call?.type === 'AwaitExpression') {
    return calleeName(call.argument);
  }

  return call?.type === 'CallExpression'
    ? (call.callee.name ?? call.callee.property?.name ?? '')
    : '';
}

function rankOfCall(name) {
  if (MACROS.has(name)) {
    return 1;
  }

  if (STATE.has(name)) {
    return 3;
  }

  if (name === 'computed') {
    return 4;
  }

  if (EFFECTS.has(name) || LIFECYCLE.includes(name)) {
    return 6;
  }

  return /^use[A-Z]/.test(name) ? 2 : null;
}

function rankOf(statement) {
  const node =
    statement.type === 'ExportNamedDeclaration' && statement.declaration
      ? statement.declaration
      : statement;

  if (node.type === 'FunctionDeclaration') {
    return 5;
  }

  if (node.type === 'VariableDeclaration') {
    const init = node.declarations[0]?.init;

    if (isFunction(unwrap(init))) {
      return 5;
    }

    // a const that is not a ranked call starts as a constant; reading a ranked name makes it derived
    return rankOfCall(calleeName(init)) ?? (node.kind === 'const' ? 0 : 3);
  }

  if (node.type === 'ExpressionStatement') {
    return rankOfCall(calleeName(node.expression));
  }

  return null;
}

function namesIn(pattern, out = []) {
  if (pattern?.type === 'Identifier') {
    out.push(pattern.name);
  } else if (pattern?.type === 'ArrayPattern') {
    pattern.elements.forEach((e) => namesIn(e, out));
  } else if (pattern?.type === 'ObjectPattern') {
    pattern.properties.forEach((p) =>
      namesIn(p.type === 'RestElement' ? p.argument : p.value, out),
    );
  } else if (pattern?.type === 'RestElement') {
    namesIn(pattern.argument, out);
  } else if (pattern?.type === 'AssignmentPattern') {
    namesIn(pattern.left, out);
  }

  return out;
}

function declared(statement) {
  const node = statement.declaration ?? statement;

  if (node.type === 'FunctionDeclaration') {
    return [node.id?.name];
  }

  return node.type === 'VariableDeclaration' ? node.declarations.flatMap((d) => namesIn(d.id)) : [];
}

// Names a statement reads; `a.b` and `{ b: 1 }` do not read `b`.
function referenced(node, out = new Set()) {
  if (!node || typeof node.type !== 'string') {
    return out;
  }

  if (node.type === 'Identifier') {
    out.add(node.name);
  }

  for (const key of Object.keys(node)) {
    const skip =
      key === 'parent' ||
      (key === 'property' && node.type === 'MemberExpression' && !node.computed) ||
      (key === 'key' && node.type === 'Property' && !node.computed);
    const value = skip ? null : node[key];

    if (Array.isArray(value)) {
      value.forEach((v) => referenced(v, out));
    } else if (value && typeof value.type === 'string') {
      referenced(value, out);
    }
  }

  return out;
}

// An await at this level, not inside a nested function.
function awaits(node) {
  if (!node || typeof node.type !== 'string' || isFunction(node)) {
    return false;
  }

  if (node.type === 'AwaitExpression' || node.type === 'FunctionDeclaration') {
    return node.type === 'AwaitExpression';
  }

  return Object.keys(node).some((key) => {
    const value = key === 'parent' ? null : node[key];

    return Array.isArray(value) ? value.some(awaits) : awaits(value);
  });
}

function composableBody(node) {
  const fn = node.declaration ?? node;

  if (fn.type === 'FunctionDeclaration' && /^use[A-Z]/.test(fn.id?.name ?? '')) {
    return fn.body.body;
  }

  return null;
}

const scriptOrder = {
  meta: {
    type: 'suggestion',
    fixable: 'whitespace',
    docs: {
      description:
        'Order a Vue script and each composable: constants, macros, composables, state, derived values, handlers, effects, with a blank line between groups.',
    },
    schema: [],
    messages: {
      order:
        'Move this {{kind}} above the {{after}}. Order: constants, macros, composables, state, derived values, handlers, effects.',
      group: 'Put a blank line before this {{kind}}: it starts a new group.',
      lifecycle: 'Move {{name}} above {{after}}: hooks follow the order Vue runs them.',
      await: 'Register {{name}} before the first await; a composable loses its component after it.',
    },
  },
  create(context) {
    const file = context.filename;
    const text = context.sourceCode.text;
    const blankBetween = (a, b) => /\n[ \t]*\n/.test(text.slice(a.range[1], b.range[0]));

    const check = (statements, composable) => {
      const rankByName = new Map();
      let highest = -1;
      let previous = null;
      let lastHook = -1;
      let awaited = false;

      for (const statement of statements) {
        const own = rankOf(statement);
        const callee =
          statement.type === 'ExpressionStatement' ? calleeName(statement.expression) : '';
        const hook = LIFECYCLE.indexOf(callee);

        if (composable && awaited && (hook >= 0 || EFFECTS.has(callee))) {
          context.report({ node: statement, messageId: 'await', data: { name: callee } });
        }

        if (hook >= 0 && hook < lastHook) {
          context.report({
            node: statement,
            messageId: 'lifecycle',
            data: { name: callee, after: LIFECYCLE[lastHook] },
          });
        }

        lastHook = Math.max(lastHook, hook);
        awaited ||= awaits(statement);

        if (own === null) {
          previous = null;
          continue;
        }

        // A statement that needs a later kind of value may sit after it.
        const needs = [...referenced(statement)].map((n) => rankByName.get(n) ?? -1);
        const rank = own === 0 && Math.max(...needs) >= 1 ? 4 : Math.max(own, ...needs);

        if (rank < highest) {
          context.report({
            node: statement,
            messageId: 'order',
            data: { kind: ORDER[own], after: ORDER[highest] },
          });
        } else if (previous && rank !== previous.rank && !blankBetween(previous.node, statement)) {
          const before = previous.node;

          context.report({
            node: statement,
            messageId: 'group',
            data: { kind: ORDER[rank] },
            fix: (fixer) => {
              const eol = text.indexOf('\n', before.range[1]);

              return fixer.insertTextAfterRange([eol, eol], '\n');
            },
          });
        }

        highest = Math.max(highest, rank);
        previous = { node: statement, rank };

        for (const name of declared(statement)) {
          rankByName.set(name, rank);
        }
      }
    };

    return {
      Program(program) {
        if (file.endsWith('.vue')) {
          check(program.body, false);
        }

        for (const statement of program.body) {
          const body = composableBody(statement);

          if (body) {
            check(
              body.filter((s) => s.type !== 'ReturnStatement'),
              true,
            );
          }
        }
      },
    };
  },
};

export default {
  meta: { name: 'vue-files' },
  rules: {
    'composable-place': composablePlace,
    'component-folder': componentFolder,
    'script-order': scriptOrder,
  },
};
