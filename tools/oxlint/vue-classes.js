// Tailwind class rules for Vue templates. Oxlint hands plugins the <script> only, so each rule
// parses the template itself and names the template line in its message.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const RAW_COLOR = new RegExp(
  `^(bg|text|border(-[xytrbl])?|fill|stroke|from|via|to|ring|outline|decoration|divide|accent|caret|shadow|placeholder)-((${PALETTE})-\\d+|black|white)(/\\d+)?$`,
);

const cache = new Map();

// The parts of the template that hold classes or styles, each with its template line.
function templateOf(filename) {
  const source = readFileSync(filename, 'utf8');
  const hit = cache.get(filename);

  if (hit?.source === source) {
    return hit.parts;
  }

  // vue sits next to the app, not at the repo root
  const { parse, babelParse, walk } = createRequire(filename)('vue/compiler-sfc');
  const ast = parse(source).descriptor.template?.ast;
  const parts = { classes: [], dynamic: [], styles: [] };

  const literals = (expression, line) => {
    walk(babelParse(`(${expression})`, { plugins: ['typescript'] }), {
      enter(node) {
        if (node.type === 'StringLiteral') {
          parts.classes.push({ text: node.value, line });
        }

        if (node.type === 'TemplateLiteral') {
          node.quasis.forEach((q) => parts.classes.push({ text: q.value.cooked, line }));

          if (node.expressions.length > 0) {
            parts.dynamic.push({ line });
          }
        }
      },
    });
  };

  const visit = (node) => {
    for (const prop of node.props ?? []) {
      const line = prop.loc.start.line;

      if (prop.type === 6 && prop.name === 'class' && prop.value) {
        parts.classes.push({ text: prop.value.content, line });
      } else if (prop.type === 6 && prop.name === 'style') {
        parts.styles.push({ line });
      } else if (prop.type === 7 && prop.name === 'bind' && prop.arg?.content === 'class') {
        literals(prop.exp.content, line);
      } else if (prop.type === 7 && prop.name === 'bind' && prop.arg?.content === 'style') {
        const object = babelParse(`(${prop.exp.content})`, { plugins: ['typescript'] }).program
          .body[0]?.expression;
        const customOnly =
          object?.type === 'ObjectExpression' &&
          object.properties.every((p) => String(p.key?.value ?? p.key?.name).startsWith('--'));

        if (!customOnly) {
          parts.styles.push({ line });
        }
      }
    }

    (node.children ?? []).forEach(visit);
  };

  if (ast) {
    visit(ast);
  }

  cache.set(filename, { source, parts });

  return parts;
}

// `lg:hover:bg-x` → `bg-x`; colons inside [...] belong to the value.
function utilityOf(token) {
  let depth = 0;
  let start = 0;

  for (let index = 0; index < token.length; index++) {
    const char = token[index];

    if (char === '[' || char === '(') {
      depth++;
    } else if (char === ']' || char === ')') {
      depth--;
    } else if (char === ':' && depth === 0) {
      start = index + 1;
    }
  }

  return token.slice(start).replace(/^!|!$/g, '').replace(/^-/, '');
}

function tokens(parts) {
  return parts.classes.flatMap(({ text, line }) =>
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((token) => ({ token, utility: utilityOf(token), line })),
  );
}

function rule(description, message, find) {
  return {
    meta: { type: 'suggestion', docs: { description }, schema: [], messages: { bad: message } },
    create(context) {
      if (!context.filename.endsWith('.vue')) {
        return {};
      }

      return {
        Program(program) {
          for (const { line, token } of find(templateOf(context.filename))) {
            context.report({
              node: program,
              messageId: 'bad',
              data: { where: `<template> line ${line}`, token: token ?? '' },
            });
          }
        },
      };
    },
  };
}

export default {
  meta: { name: 'vue-classes' },
  rules: {
    'no-arbitrary-values': rule(
      'Use the scale or a @theme token, not an arbitrary value.',
      '{{where}}: "{{token}}" is an arbitrary value; use the scale or add a token to @theme.',
      (parts) => tokens(parts).filter(({ utility }) => utility.includes('[')),
    ),
    'no-raw-colors': rule(
      'Use theme color tokens, not the Tailwind palette.',
      '{{where}}: "{{token}}" is a raw color; use a token from @theme.',
      (parts) => tokens(parts).filter(({ utility }) => RAW_COLOR.test(utility)),
    ),
    'no-inline-styles': rule(
      'No style attribute; only CSS custom properties may be bound.',
      '{{where}}: move this style into classes; bind only CSS custom properties (--name).',
      (parts) => parts.styles,
    ),
    'require-static-classes': rule(
      'Write whole class names.',
      '{{where}}: a template literal builds this class; pick between whole class strings.',
      (parts) => parts.dynamic,
    ),
  },
};
