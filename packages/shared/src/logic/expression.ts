/**
 * Safe arithmetic expression evaluator (no eval / Function).
 * Grammar:
 *   expr   := term (('+' | '-') term)*
 *   term   := factor (('*' | '/' | '%') factor)*
 *   factor := ('+' | '-') factor | number | '(' expr ')'
 * Field references `{fieldKey}` are substituted before parsing.
 */

export function substituteFields(expression: string, values: Record<string, unknown>): string {
  return expression.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => {
    const n = toNumber(values[key]);
    return String(n);
  });
}

export function toNumber(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "string") {
    const n = parseFloat(v.replace(/[^0-9.\-eE]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  if (Array.isArray(v)) return v.length;
  return 0;
}

export function evaluateExpression(expression: string, values: Record<string, unknown> = {}): number {
  const src = substituteFields(expression, values);
  let pos = 0;

  const peek = () => src[pos];
  const skipWs = () => {
    while (pos < src.length && /\s/.test(src[pos]!)) pos++;
  };

  function parseExpr(): number {
    let left = parseTerm();
    for (;;) {
      skipWs();
      const c = peek();
      if (c === "+") {
        pos++;
        left += parseTerm();
      } else if (c === "-") {
        pos++;
        left -= parseTerm();
      } else return left;
    }
  }

  function parseTerm(): number {
    let left = parseFactor();
    for (;;) {
      skipWs();
      const c = peek();
      if (c === "*") {
        pos++;
        left *= parseFactor();
      } else if (c === "/") {
        pos++;
        const d = parseFactor();
        left = d === 0 ? 0 : left / d;
      } else if (c === "%") {
        pos++;
        const d = parseFactor();
        left = d === 0 ? 0 : left % d;
      } else return left;
    }
  }

  function parseFactor(): number {
    skipWs();
    const c = peek();
    if (c === "+") {
      pos++;
      return parseFactor();
    }
    if (c === "-") {
      pos++;
      return -parseFactor();
    }
    if (c === "(") {
      pos++;
      const v = parseExpr();
      skipWs();
      if (peek() !== ")") throw new Error(`Expected ')' at position ${pos}`);
      pos++;
      return v;
    }
    const m = /^\d*\.?\d+(?:[eE][-+]?\d+)?/.exec(src.slice(pos));
    if (!m) throw new Error(`Unexpected token at position ${pos}: '${c ?? "EOF"}'`);
    pos += m[0].length;
    return parseFloat(m[0]);
  }

  const result = parseExpr();
  skipWs();
  if (pos < src.length) throw new Error(`Unexpected token at position ${pos}: '${src[pos]}'`);
  return result;
}

/** Same as evaluateExpression but never throws (returns 0 on error). */
export function safeEvaluate(expression: string, values: Record<string, unknown> = {}): number {
  try {
    return evaluateExpression(expression, values);
  } catch {
    return 0;
  }
}
