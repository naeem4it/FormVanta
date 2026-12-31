import { describe, expect, it } from "vitest";
import { evaluateExpression, safeEvaluate } from "../src/logic/expression";
import { evaluateRule, fieldsWithShowRules, runLogic } from "../src/logic/engine";
import type { Condition } from "../src/logic/types";

describe("expression evaluator", () => {
  it("respects operator precedence and parentheses", () => {
    expect(evaluateExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateExpression("(2 + 3) * 4")).toBe(20);
    expect(evaluateExpression("-5 + 10 / 2")).toBe(0);
    expect(evaluateExpression("10 % 4")).toBe(2);
  });

  it("substitutes field references", () => {
    expect(evaluateExpression("{qty} * {price}", { qty: "3", price: 12.5 })).toBe(37.5);
    expect(evaluateExpression("{missing} + 1", {})).toBe(1);
  });

  it("guards division by zero and rejects code injection", () => {
    expect(evaluateExpression("5 / 0")).toBe(0);
    expect(() => evaluateExpression("alert(1)")).toThrow();
    expect(safeEvaluate("process.exit()")).toBe(0);
  });
});

describe("rule evaluation", () => {
  const answers = { country: "Pakistan", age: "21", tags: ["A", "B"], empty: "", dob: "2000-01-01" };

  it.each([
    [{ fieldKey: "country", operator: "equals", value: "pakistan" }, true],
    [{ fieldKey: "country", operator: "notEquals", value: "USA" }, true],
    [{ fieldKey: "country", operator: "contains", value: "kis" }, true],
    [{ fieldKey: "country", operator: "startsWith", value: "Pak" }, true],
    [{ fieldKey: "country", operator: "endsWith", value: "tan" }, true],
    [{ fieldKey: "age", operator: "greaterThan", value: 18 }, true],
    [{ fieldKey: "age", operator: "lessThan", value: 18 }, false],
    [{ fieldKey: "tags", operator: "equals", value: "b" }, true],
    [{ fieldKey: "empty", operator: "isEmpty" }, true],
    [{ fieldKey: "country", operator: "isFilled" }, true],
    [{ fieldKey: "dob", operator: "before", value: "2010-01-01" }, true],
    [{ fieldKey: "dob", operator: "after", value: "2010-01-01" }, false],
  ] as const)("%o -> %s", (rule, expected) => {
    expect(evaluateRule(rule as never, answers)).toBe(expected);
  });
});

describe("runLogic", () => {
  const fields = [
    { fieldKey: "q1_type" },
    { fieldKey: "q2_company", isHidden: true },
    { fieldKey: "q3_qty" },
    { fieldKey: "q4_price" },
    { fieldKey: "q5_total", isReadonly: true },
    { fieldKey: "q6_grand" },
    { fieldKey: "q7_phone" },
  ];

  const conditions: Condition[] = [
    {
      id: "c1",
      type: "SHOW_HIDE",
      matchType: "ALL",
      rules: [{ fieldKey: "q1_type", operator: "equals", value: "Business" }],
      actions: [{ action: "SHOW", targetFieldKeys: ["q2_company"] }, { action: "REQUIRE", targetFieldKeys: ["q2_company", "q7_phone"] }],
    },
    {
      id: "c2",
      type: "CALCULATE",
      matchType: "ALL",
      rules: [],
      actions: [{ action: "CALCULATE", expression: "{q5_total} * 1.1", targetFieldKeys: ["q6_grand"] }],
    },
    {
      id: "c3",
      type: "CALCULATE",
      matchType: "ALL",
      rules: [],
      actions: [{ action: "CALCULATE", expression: "{q3_qty} * {q4_price}", targetFieldKeys: ["q5_total"] }],
    },
    {
      id: "c4",
      type: "THANK_YOU",
      matchType: "ANY",
      rules: [
        { fieldKey: "q3_qty", operator: "greaterThan", value: 100 },
        { fieldKey: "q1_type", operator: "equals", value: "VIP" },
      ],
      actions: [{ action: "THANK_YOU", targetUrl: "https://example.com/vip" }],
    },
    {
      id: "c5",
      type: "SKIP_PAGE",
      matchType: "ALL",
      rules: [{ fieldKey: "q1_type", operator: "equals", value: "Personal" }],
      actions: [{ action: "SKIP_TO_PAGE", targetPage: 2 }, { action: "HIDE_PAGE", targetPage: 1 }],
    },
    {
      id: "c6",
      type: "EMAIL_ROUTE",
      matchType: "ALL",
      rules: [{ fieldKey: "q1_type", operator: "equals", value: "Business" }],
      actions: [{ action: "EMAIL_TO", email: "sales@formvanta.com" }],
    },
  ];

  it("shows and requires fields when rules match", () => {
    const r = runLogic(fields, conditions, { q1_type: "Business" });
    expect(r.hidden.has("q2_company")).toBe(false);
    expect(r.required.has("q2_company")).toBe(true);
    expect(r.required.has("q7_phone")).toBe(true);
    expect(r.emailRecipients).toEqual(["sales@formvanta.com"]);
  });

  it("keeps defaults when rules do not match", () => {
    const r = runLogic(fields, conditions, { q1_type: "Personal" });
    expect(r.hidden.has("q2_company")).toBe(true);
    expect(r.required.has("q2_company")).toBe(false);
    expect(r.skipToPage).toBe(2);
    expect(r.hiddenPages.has(1)).toBe(true);
    expect(r.disabled.has("q5_total")).toBe(true);
  });

  it("resolves chained calculations regardless of rule order", () => {
    const r = runLogic(fields, conditions, { q3_qty: 4, q4_price: "25" });
    expect(r.computed.q5_total).toBe(100);
    expect(r.computed.q6_grand).toBeCloseTo(110);
  });

  it("applies ANY-match thank-you redirect", () => {
    expect(runLogic(fields, conditions, { q1_type: "VIP" }).thankYou?.url).toBe("https://example.com/vip");
    expect(runLogic(fields, conditions, { q1_type: "x" }).thankYou).toBeNull();
  });

  it("ignores disabled conditions and never requires hidden fields", () => {
    const disabled = conditions.map((c) => ({ ...c, isEnabled: false }));
    const r = runLogic([{ fieldKey: "a", isHidden: true, isRequired: true }], disabled, {});
    expect(r.required.has("a")).toBe(false);
  });

  it("detects SHOW targets", () => {
    expect([...fieldsWithShowRules(conditions)]).toEqual(["q2_company"]);
  });
});
