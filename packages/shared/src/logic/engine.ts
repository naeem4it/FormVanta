import { safeEvaluate, toNumber } from "./expression";
import type { Answers, Condition, ConditionRule, LogicFieldState, LogicResult } from "./types";

function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.values(v as object).every(isEmptyValue);
  return false;
}

function asComparableString(v: unknown): string {
  if (v === undefined || v === null) return "";
  if (Array.isArray(v)) return v.map(String).join(", ");
  if (typeof v === "object") return Object.values(v as object).map(String).join(" ");
  return String(v);
}

export function evaluateRule(rule: ConditionRule, answers: Answers): boolean {
  const actual = answers[rule.fieldKey];
  const expected = rule.value;
  const a = asComparableString(actual).toLowerCase();
  const e = asComparableString(expected).toLowerCase();

  switch (rule.operator) {
    case "isEmpty":
      return isEmptyValue(actual);
    case "isFilled":
      return !isEmptyValue(actual);
    case "equals":
      if (Array.isArray(actual)) return actual.map((x) => String(x).toLowerCase()).includes(e);
      return a === e;
    case "notEquals":
      if (Array.isArray(actual)) return !actual.map((x) => String(x).toLowerCase()).includes(e);
      return a !== e;
    case "contains":
      return a.includes(e);
    case "notContains":
      return !a.includes(e);
    case "startsWith":
      return a.startsWith(e);
    case "endsWith":
      return a.endsWith(e);
    case "greaterThan":
      return !isEmptyValue(actual) && toNumber(actual) > toNumber(expected);
    case "lessThan":
      return !isEmptyValue(actual) && toNumber(actual) < toNumber(expected);
    case "before":
    case "after": {
      const ta = Date.parse(asComparableString(actual));
      const te = Date.parse(asComparableString(expected));
      if (Number.isNaN(ta) || Number.isNaN(te)) return false;
      return rule.operator === "before" ? ta < te : ta > te;
    }
    default:
      return false;
  }
}

export function evaluateCondition(condition: Condition, answers: Answers): boolean {
  if (condition.rules.length === 0) return false;
  return condition.matchType === "ANY"
    ? condition.rules.some((r) => evaluateRule(r, answers))
    : condition.rules.every((r) => evaluateRule(r, answers));
}

/**
 * Evaluate all conditions against the current answers.
 * The same function runs in the browser (live form behaviour) and on the
 * server (authoritative validation), guaranteeing identical results.
 *
 * Calculations run first (up to 5 passes) so later rules can reference
 * computed values.
 */
export function runLogic(fields: LogicFieldState[], conditions: Condition[], answers: Answers): LogicResult {
  const result: LogicResult = {
    hidden: new Set(fields.filter((f) => f.isHidden).map((f) => f.fieldKey)),
    required: new Set(fields.filter((f) => f.isRequired).map((f) => f.fieldKey)),
    disabled: new Set(fields.filter((f) => f.isReadonly).map((f) => f.fieldKey)),
    computed: {},
    hiddenPages: new Set(),
    skipToPage: null,
    thankYou: null,
    emailRecipients: [],
  };

  const active = conditions
    .filter((c) => c.isEnabled !== false)
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

  // 1) Calculations (iterate to resolve chained calculations)
  const working: Answers = { ...answers };
  const calcConditions = active.filter((c) => c.actions.some((a) => a.action === "CALCULATE"));
  for (let pass = 0; pass < 5; pass++) {
    let changed = false;
    for (const c of calcConditions) {
      const matches = c.rules.length === 0 || evaluateCondition(c, working);
      if (!matches) continue;
      for (const action of c.actions) {
        if (action.action !== "CALCULATE" || !action.expression) continue;
        const value = safeEvaluate(action.expression, working);
        for (const key of action.targetFieldKeys ?? []) {
          if (working[key] !== value) {
            working[key] = value;
            result.computed[key] = value;
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }

  // 2) Everything else
  for (const c of active) {
    if (c.actions.every((a) => a.action === "CALCULATE")) continue;
    if (!evaluateCondition(c, working)) continue;
    for (const action of c.actions) {
      const targets = action.targetFieldKeys ?? [];
      switch (action.action) {
        case "SHOW":
          targets.forEach((k) => result.hidden.delete(k));
          break;
        case "HIDE":
          targets.forEach((k) => result.hidden.add(k));
          break;
        case "REQUIRE":
          targets.forEach((k) => result.required.add(k));
          break;
        case "UNREQUIRE":
          targets.forEach((k) => result.required.delete(k));
          break;
        case "ENABLE":
          targets.forEach((k) => result.disabled.delete(k));
          break;
        case "DISABLE":
          targets.forEach((k) => result.disabled.add(k));
          break;
        case "SKIP_TO_PAGE":
          if (typeof action.targetPage === "number" && result.skipToPage === null) result.skipToPage = action.targetPage;
          break;
        case "HIDE_PAGE":
          if (typeof action.targetPage === "number") result.hiddenPages.add(action.targetPage);
          break;
        case "THANK_YOU":
          if (!result.thankYou) result.thankYou = { url: action.targetUrl, message: action.message };
          break;
        case "EMAIL_TO":
          if (action.email) result.emailRecipients.push(action.email);
          break;
      }
    }
  }

  // Hidden fields are never required.
  result.hidden.forEach((k) => result.required.delete(k));
  return result;
}

/**
 * Initial hidden state for SHOW conditions: Jotform semantics — when a field
 * is the target of a "SHOW" rule it starts hidden until the rule matches.
 */
export function fieldsWithShowRules(conditions: Condition[]): Set<string> {
  const keys = new Set<string>();
  for (const c of conditions) {
    if (c.isEnabled === false) continue;
    for (const a of c.actions) if (a.action === "SHOW") (a.targetFieldKeys ?? []).forEach((k) => keys.add(k));
  }
  return keys;
}
