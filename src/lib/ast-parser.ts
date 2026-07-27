import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import { ASTMetadata, Language } from '@/types';

export function parseAST(code: string, language: Language): ASTMetadata {
  const metadata: ASTMetadata = {
    functions: [],
    classes: [],
    variables: [],
    imports: [],
    returns: [],
    loops: [],
    exceptions: []
  };

  if (!code.trim()) return metadata;

  if (language === 'javascript') {
    try {
      const ast = parse(code, {
        sourceType: 'module',
        plugins: ['jsx', 'typescript']
      });

      traverse(ast, {
        FunctionDeclaration(path) {
          if (path.node.id?.name) metadata.functions.push(path.node.id.name);
        },
        ArrowFunctionExpression(path) {
          if (path.parent.type === 'VariableDeclarator' && 'name' in path.parent.id) {
            metadata.functions.push(path.parent.id.name as string);
          }
        },
        ClassDeclaration(path) {
          if (path.node.id?.name) metadata.classes.push(path.node.id.name);
        },
        VariableDeclarator(path) {
          if ('name' in path.node.id) metadata.variables.push(path.node.id.name as string);
        },
        ImportDeclaration(path) {
          metadata.imports.push(path.node.source.value);
        },
        ReturnStatement() {
          metadata.returns.push('return_statement');
        },
        ForStatement() { metadata.loops.push('for_loop'); },
        WhileStatement() { metadata.loops.push('while_loop'); },
        TryStatement() { metadata.exceptions.push('try_catch'); }
      });
    } catch {
      // AST parse error fallback for incomplete or malformed code
    }
  } else if (language === 'python') {
    // Structural heuristic extraction for Python
    const lines = code.split('\n');
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('def ')) {
        const name = trimmed.split(' ')[1]?.split('(')[0];
        if (name) metadata.functions.push(name);
      } else if (trimmed.startsWith('class ')) {
        const name = trimmed.split(' ')[1]?.split('(')[0]?.split(':')[0];
        if (name) metadata.classes.push(name);
      } else if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
        metadata.imports.push(trimmed);
      } else if (trimmed.startsWith('for ')) {
        metadata.loops.push('for_loop');
      } else if (trimmed.startsWith('while ')) {
        metadata.loops.push('while_loop');
      } else if (trimmed.startsWith('except') || trimmed.startsWith('try:')) {
        metadata.exceptions.push('try_except');
      }
    });
  }

  return metadata;
}
