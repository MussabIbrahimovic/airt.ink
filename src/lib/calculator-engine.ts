export type CalcError =
  | "DIVIDE_BY_ZERO"
  | "INVALID_INPUT"
  | "MISMATCHED_PAREN"
  | "EMPTY_EXPRESSION";

const operators: Record<string, { precedence: number; assoc: "left" | "right" }> = {
  "+": { precedence: 1, assoc: "left" },
  "-": { precedence: 1, assoc: "left" },
  "*": { precedence: 2, assoc: "left" },
  "/": { precedence: 2, assoc: "left" },
  "^": { precedence: 3, assoc: "right" }
};

const functions = new Set(["sin", "cos", "tan", "log", "sqrt"]);

export function percentOfCurrent(value: number): number {
  return value / 100;
}

export function parseAndEvaluate(expression: string): { result?: number; error?: CalcError } {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { error: "EMPTY_EXPRESSION" };
  }

  try {
    const tokens = tokenize(trimmed);
    const rpn = toRpn(tokens);
    const result = evalRpn(rpn);

    if (!Number.isFinite(result) || Number.isNaN(result)) {
      return { error: "INVALID_INPUT" };
    }

    return { result: normalize(result) };
  } catch (error) {
    return { error: (error as CalcError) ?? "INVALID_INPUT" };
  }
}

function tokenize(input: string): string[] {
  const compact = input.replace(/\s+/g, "");
  const tokens: string[] = [];
  let i = 0;

  while (i < compact.length) {
    const ch = compact[i];

    if (/\d|\./.test(ch)) {
      let num = ch;
      i += 1;
      while (i < compact.length && /\d|\./.test(compact[i])) {
        num += compact[i];
        i += 1;
      }
      if ((num.match(/\./g) ?? []).length > 1) {
        throw "INVALID_INPUT";
      }
      tokens.push(num);
      continue;
    }

    if (/[a-z]/i.test(ch)) {
      let fn = ch;
      i += 1;
      while (i < compact.length && /[a-z]/i.test(compact[i])) {
        fn += compact[i];
        i += 1;
      }
      if (!functions.has(fn)) {
        throw "INVALID_INPUT";
      }
      tokens.push(fn);
      continue;
    }

    if (ch === "%") {
      tokens.push("*");
      tokens.push("0.01");
      i += 1;
      continue;
    }

    if (ch in operators || ch === "(" || ch === ")") {
      const prev = tokens[tokens.length - 1];
      if (ch === "-" && (tokens.length === 0 || prev in operators || prev === "(")) {
        tokens.push("0");
      }
      tokens.push(ch);
      i += 1;
      continue;
    }

    throw "INVALID_INPUT";
  }

  return tokens;
}

function toRpn(tokens: string[]): string[] {
  const output: string[] = [];
  const stack: string[] = [];

  for (const token of tokens) {
    if (!Number.isNaN(Number(token))) {
      output.push(token);
      continue;
    }

    if (functions.has(token)) {
      stack.push(token);
      continue;
    }

    if (token in operators) {
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (
          top in operators &&
          ((operators[token].assoc === "left" && operators[token].precedence <= operators[top].precedence) ||
            (operators[token].assoc === "right" && operators[token].precedence < operators[top].precedence))
        ) {
          output.push(stack.pop() as string);
        } else {
          break;
        }
      }
      stack.push(token);
      continue;
    }

    if (token === "(") {
      stack.push(token);
      continue;
    }

    if (token === ")") {
      while (stack.length > 0 && stack[stack.length - 1] !== "(") {
        output.push(stack.pop() as string);
      }

      if (stack.length === 0) {
        throw "MISMATCHED_PAREN";
      }
      stack.pop();

      if (stack.length > 0 && functions.has(stack[stack.length - 1])) {
        output.push(stack.pop() as string);
      }
    }
  }

  while (stack.length > 0) {
    const top = stack.pop() as string;
    if (top === "(" || top === ")") {
      throw "MISMATCHED_PAREN";
    }
    output.push(top);
  }

  return output;
}

function evalRpn(rpn: string[]): number {
  const stack: number[] = [];

  for (const token of rpn) {
    if (!Number.isNaN(Number(token))) {
      stack.push(Number(token));
      continue;
    }

    if (token in operators) {
      const right = stack.pop();
      const left = stack.pop();

      if (left === undefined || right === undefined) {
        throw "INVALID_INPUT";
      }

      switch (token) {
        case "+":
          stack.push(left + right);
          break;
        case "-":
          stack.push(left - right);
          break;
        case "*":
          stack.push(left * right);
          break;
        case "/":
          if (right === 0) {
            throw "DIVIDE_BY_ZERO";
          }
          stack.push(left / right);
          break;
        case "^":
          stack.push(Math.pow(left, right));
          break;
        default:
          throw "INVALID_INPUT";
      }
      continue;
    }

    if (functions.has(token)) {
      const value = stack.pop();
      if (value === undefined) {
        throw "INVALID_INPUT";
      }
      switch (token) {
        case "sin":
          stack.push(Math.sin((value * Math.PI) / 180));
          break;
        case "cos":
          stack.push(Math.cos((value * Math.PI) / 180));
          break;
        case "tan":
          stack.push(Math.tan((value * Math.PI) / 180));
          break;
        case "log":
          if (value <= 0) {
            throw "INVALID_INPUT";
          }
          stack.push(Math.log10(value));
          break;
        case "sqrt":
          if (value < 0) {
            throw "INVALID_INPUT";
          }
          stack.push(Math.sqrt(value));
          break;
        default:
          throw "INVALID_INPUT";
      }
    }
  }

  if (stack.length !== 1) {
    throw "INVALID_INPUT";
  }

  return stack[0];
}

export function normalize(value: number): number {
  const rounded = Math.round(value * 1e12) / 1e12;
  return Number(rounded.toString());
}

export function formatResult(value: number | string): string {
  if (typeof value === "string") return value;
  return Number.isInteger(value) ? `${value}` : value.toString();
}

export function mapErrorMessage(error?: CalcError): string {
  if (!error) return "";
  switch (error) {
    case "DIVIDE_BY_ZERO":
      return "Cannot divide by zero.";
    case "EMPTY_EXPRESSION":
      return "Enter an expression to calculate.";
    case "MISMATCHED_PAREN":
      return "Check your parentheses.";
    default:
      return "Invalid expression.";
  }
}
