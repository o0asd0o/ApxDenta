import type { ESTree, SourceCode } from '@oxlint/plugins';

const JSX_KINDS = new Set(['JSXElement', 'JSXFragment']);

const COMPONENT_WRAPPER_NAMES = new Set(['memo', 'forwardRef']);

export type ComponentDeclaration =
  | {
      readonly form: 'functionDeclaration';
      readonly name: string;
      readonly node: ESTree.FunctionDeclaration;
    }
  | {
      readonly form: 'arrowVariable';
      readonly name: string;
      readonly node: ESTree.VariableDeclaration;
      readonly declarator: ESTree.VariableDeclarator;
    }
  | {
      readonly form: 'wrappedVariable';
      readonly name: string;
      readonly node: ESTree.VariableDeclaration;
      readonly declarator: ESTree.VariableDeclarator;
    };

export function isPascalCase(name: string): boolean {
  return /^[A-Z][A-Za-z0-9]*$/u.test(name);
}

function childKeysOf(
  node: ESTree.Node,
  visitorKeys: SourceCode['visitorKeys'],
): readonly string[] {
  const keys = visitorKeys[node.type];
  if (keys !== undefined) return keys;

  return Object.keys(node).filter(
    (key) =>
      key !== 'parent' && key !== 'loc' && key !== 'range' && key !== 'type',
  );
}

function containsJsx(node: ESTree.Node, sourceCode: SourceCode): boolean {
  const pending: ESTree.Node[] = [node];

  while (pending.length > 0) {
    const current = pending.pop();
    if (current === undefined) break;
    if (JSX_KINDS.has(current.type)) return true;

    for (const key of childKeysOf(current, sourceCode.visitorKeys)) {
      const value = (current as unknown as Record<string, unknown>)[key];
      const children = Array.isArray(value) ? value : [value];

      for (const child of children) {
        if (child !== null && typeof child === 'object' && 'type' in child) {
          pending.push(child as ESTree.Node);
        }
      }
    }
  }

  return false;
}

export function annotationTypeName(
  annotation: ESTree.TSTypeAnnotation | undefined,
): string | null {
  const typeNode = annotation?.typeAnnotation;
  if (typeNode === undefined) return null;
  if (typeNode.type === 'TSTypeReference') {
    const typeName = typeNode.typeName;
    if (typeName.type === 'Identifier') return typeName.name;
    if (typeName.type === 'TSQualifiedName')
      return `${typeName.left.name}.${typeName.right.name}`;
  }
  if (typeNode.type === 'TSUnionType') {
    return typeNode.types
      .map((member) =>
        member.type === 'TSTypeReference' &&
        member.typeName.type === 'Identifier'
          ? member.typeName.name
          : null,
      )
      .filter((name): name is string => name !== null)
      .join(' | ');
  }
  return null;
}

export function isComponentAnnotationName(name: string | null): boolean {
  if (name === null) return false;
  return name
    .split(' | ')
    .some((part) => /^(React\.)?(FC|FunctionComponent|VFC)$/u.test(part));
}

function isComponentFunction(
  node:
    | ESTree.FunctionDeclaration
    | ESTree.ArrowFunctionExpression
    | ESTree.FunctionExpression,
  sourceCode: SourceCode,
): boolean {
  if (isComponentAnnotationName(annotationTypeName(node.returnType)))
    return true;

  const body = node.body;
  if (body === null) return false;

  return containsJsx(body, sourceCode);
}

function isComponentWrapperCall(
  init: ESTree.Expression | null | undefined,
  sourceCode: SourceCode,
): boolean {
  if (init == null || init.type !== 'CallExpression') return false;

  const callee = init.callee;
  const calleeName =
    callee.type === 'Identifier'
      ? callee.name
      : callee.type === 'MemberExpression' &&
          callee.property.type === 'Identifier'
        ? callee.property.name
        : null;
  if (calleeName === null || !COMPONENT_WRAPPER_NAMES.has(calleeName))
    return false;

  return init.arguments.some(
    (argument) =>
      argument.type !== 'SpreadElement' && containsJsx(argument, sourceCode),
  );
}

export function collectComponents(
  program: ESTree.Program,
  sourceCode: SourceCode,
): readonly ComponentDeclaration[] {
  const components: ComponentDeclaration[] = [];

  for (const statement of program.body) {
    const unwrapped = unwrapDeclaration(statement);

    if (unwrapped !== null && unwrapped.type === 'FunctionDeclaration') {
      const name = unwrapped.id?.name;
      if (name === undefined || !isPascalCase(name)) continue;
      if (!isComponentFunction(unwrapped, sourceCode)) continue;
      components.push({
        form: 'functionDeclaration',
        name,
        node: unwrapped,
      });
      continue;
    }

    const declaration = unwrapped;
    if (declaration === null || declaration.type !== 'VariableDeclaration')
      continue;

    for (const declarator of declaration.declarations) {
      if (declarator.id.type !== 'Identifier') continue;

      const name = declarator.id.name;
      if (!isPascalCase(name)) continue;

      const init = declarator.init;
      if (init == null) continue;

      const isArrowOrFunction =
        (init.type === 'ArrowFunctionExpression' ||
          init.type === 'FunctionExpression') &&
        isComponentFunction(init, sourceCode);
      if (isArrowOrFunction) {
        components.push({
          form: 'arrowVariable',
          name,
          node: declaration,
          declarator,
        });
        continue;
      }

      if (isComponentWrapperCall(init, sourceCode)) {
        components.push({
          form: 'wrappedVariable',
          name,
          node: declaration,
          declarator,
        });
      }
    }
  }

  return components;
}

function unwrapDeclaration(statement: ESTree.Node): ESTree.Node | null {
  if (statement.type === 'ExportNamedDeclaration') return statement.declaration;
  if (statement.type === 'ExportDefaultDeclaration') {
    const declaration = statement.declaration;

    if (declaration.type === 'FunctionDeclaration') return declaration;
  }

  return statement;
}

export function isTestFile(filename: string): boolean {
  return /(^|[/\\])(__tests__|__mocks__)[/\\]|\.(test|spec)\.[cm]?[jt]sx?$/u.test(
    filename,
  );
}

export function isRouteFile(filename: string): boolean {
  return /[/\\]routes[/\\]/u.test(filename);
}
