import type { ESTree } from '@oxlint/plugins';
import { defineRule } from '@oxlint/plugins';

import {
  annotationTypeName,
  collectComponents,
  isRouteFile,
  isTestFile,
} from '../shared/react-components.ts';

type ExportStyle = 'default' | 'named';

type Options = {
  readonly exportStyle?: ExportStyle;
  readonly libraryPathPrefixes?: readonly string[];
};

const APP_EXPORT_STYLE: ExportStyle = 'default';
const LIBRARY_EXPORT_STYLE: ExportStyle = 'named';

type PropsContext = {
  readonly aliases: readonly string[];
  readonly interfaces: readonly string[];
};

function typeArgumentsOf(
  node: ESTree.Node | undefined,
): readonly ESTree.Node[] {
  if (node === undefined || node.type !== 'TSTypeReference') return [];
  const reference = node as unknown as {
    typeArguments?: { params?: ESTree.Node[] };
    typeParameters?: { params?: ESTree.Node[] };
  };
  return (
    reference.typeArguments?.params ?? reference.typeParameters?.params ?? []
  );
}

function programTypeDeclarations(program: ESTree.Program): PropsContext {
  const aliases: string[] = [];
  const interfaces: string[] = [];

  for (const statement of program.body) {
    if (statement.type === 'TSTypeAliasDeclaration')
      aliases.push(statement.id.name);
    if (statement.type === 'TSInterfaceDeclaration')
      interfaces.push(statement.id.name);
  }

  return { aliases, interfaces };
}

function defaultExportName(program: ESTree.Program): string | null {
  for (const statement of program.body) {
    if (statement.type !== 'ExportDefaultDeclaration') continue;
    const declaration = statement.declaration;

    if (declaration.type === 'Identifier') return declaration.name;
    if (declaration.type === 'FunctionDeclaration')
      return declaration.id?.name ?? null;
  }

  return null;
}

function hasDefaultExport(program: ESTree.Program): boolean {
  return program.body.some(
    (statement) => statement.type === 'ExportDefaultDeclaration',
  );
}

/** Enforce the canonical React component declaration shape. */
export const componentDefinitionFormatRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Components must be declared as `const Name: React.FC<Props> = (props) => {}` with a local `type Props`, and exported by the workspace convention.',
    },
    messages: {
      arrowReactFc:
        'Declare this component as `const {{name}}: React.FC<Props> = (props) => {}`. Function declarations and wrapper calls are not allowed.',
      missingReactFcAnnotation:
        '`{{name}}` must be annotated with `React.FC` so its component contract is explicit.',
      missingPropsTypeArgument:
        '`{{name}}` receives props, so annotate it as `React.FC<Props>` and declare `type Props` in this file.',
      missingPropsAlias:
        '`{{name}}` annotates props with `{{missing}}`, but this file declares no such type. Declare the contract as `type {{missing}} = { ... }`.',
      propsMustBeTypeAlias:
        'Declare props as a type alias: `type Props = { ... }`. Interfaces are not allowed for component props.',
      missingDefaultExport:
        '`{{name}}` must be exported as `export default {{name}};` in application packages.',
      forbiddenDefaultExport:
        'Packages export components by name. Remove the default export and use named exports instead.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          exportStyle: { enum: ['default', 'named'] },
          libraryPathPrefixes: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{ exportStyle: 'default', libraryPathPrefixes: [] }],
  },
  createOnce(context) {
    return {
      Program(program) {
        if (isTestFile(context.filename) || isRouteFile(context.filename))
          return;

        const options = (context.options?.[0] ?? {}) as Options;
        const filename = context.filename.replaceAll('\\', '/');
        const isLibraryFile = (options.libraryPathPrefixes ?? []).some(
          (prefix) => filename.includes(prefix),
        );
        const exportStyle = isLibraryFile
          ? LIBRARY_EXPORT_STYLE
          : (options.exportStyle ?? APP_EXPORT_STYLE);

        const components = collectComponents(program, context.sourceCode);
        if (components.length === 0) return;

        if (exportStyle === 'named' && hasDefaultExport(program)) {
          context.report({
            node: program,
            messageId: 'forbiddenDefaultExport',
          });
        }

        const propTypes = programTypeDeclarations(program);
        const exportedName = defaultExportName(program);

        for (const component of components) {
          if (component.form !== 'arrowVariable') {
            context.report({
              node: component.node,
              messageId: 'arrowReactFc',
              data: { name: component.name },
            });
            continue;
          }

          const annotation = component.declarator.id.typeAnnotation;
          const annotationName = annotationTypeName(annotation);
          const isReactFc = /^React\.FC$/u.test(annotationName ?? '');

          if (!isReactFc) {
            context.report({
              node: component.node,
              messageId: 'missingReactFcAnnotation',
              data: { name: component.name },
            });
            continue;
          }

          const init = component.declarator.init;
          const paramCount =
            init !== null && init.type === 'ArrowFunctionExpression'
              ? init.params.length
              : init !== null && init.type === 'FunctionExpression'
                ? init.params.length
                : 0;
          const typeArguments = typeArgumentsOf(annotation?.typeAnnotation);

          if (typeArguments.length === 0) {
            if (paramCount > 0) {
              context.report({
                node: component.node,
                messageId: 'missingPropsTypeArgument',
                data: { name: component.name },
              });
            }
          } else {
            const propsType = typeArguments[0];
            const propsName =
              propsType?.type === 'TSTypeReference' &&
              propsType.typeName.type === 'Identifier'
                ? propsType.typeName.name
                : null;

            if (propsName !== null) {
              if (!propTypes.aliases.includes(propsName)) {
                context.report({
                  node: component.node,
                  messageId: propTypes.interfaces.includes(propsName)
                    ? 'propsMustBeTypeAlias'
                    : 'missingPropsAlias',
                  data: { name: component.name, missing: propsName },
                });
                continue;
              }
            }
          }

          if (exportStyle === 'default' && exportedName !== component.name) {
            context.report({
              node: component.node,
              messageId: 'missingDefaultExport',
              data: { name: component.name },
            });
          }
        }
      },
    };
  },
});
