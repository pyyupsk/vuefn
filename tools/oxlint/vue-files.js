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

export default {
  meta: { name: 'vue-files' },
  rules: {
    'composable-place': composablePlace,
    'component-folder': componentFolder,
  },
};
