export type ConditionOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "notContains"
  | "startsWith"
  | "endsWith"
  | "isEmpty"
  | "isFilled"
  | "greaterThan"
  | "lessThan"
  | "before"
  | "after";

export interface ConditionRule {
  fieldKey: string;
  operator: ConditionOperator;
  value?: string | number | boolean | null;
}

export type ConditionActionType =
  | "SHOW"
  | "HIDE"
  | "REQUIRE"
  | "UNREQUIRE"
  | "ENABLE"
  | "DISABLE"
  | "CALCULATE"
  | "SKIP_TO_PAGE"
  | "HIDE_PAGE"
  | "THANK_YOU"
  | "EMAIL_TO";

export interface ConditionAction {
  action: ConditionActionType;
  targetFieldKeys?: string[];
  /** For CALCULATE: arithmetic expression with {fieldKey} placeholders. */
  expression?: string;
  targetPage?: number;
  /** For THANK_YOU: either a redirect URL or a custom message. */
  targetUrl?: string;
  message?: string;
  /** For EMAIL_TO */
  email?: string;
}

export interface Condition {
  id: string;
  type: "SHOW_HIDE" | "REQUIRE" | "ENABLE" | "CALCULATE" | "SKIP_PAGE" | "THANK_YOU" | "EMAIL_ROUTE";
  matchType: "ALL" | "ANY";
  rules: ConditionRule[];
  actions: ConditionAction[];
  priority?: number;
  isEnabled?: boolean;
}

export interface LogicFieldState {
  fieldKey: string;
  isHidden?: boolean;
  isRequired?: boolean;
  isReadonly?: boolean;
}

export type Answers = Record<string, unknown>;

export interface LogicResult {
  hidden: Set<string>;
  required: Set<string>;
  disabled: Set<string>;
  computed: Record<string, number>;
  hiddenPages: Set<number>;
  skipToPage: number | null;
  thankYou: { url?: string; message?: string } | null;
  emailRecipients: string[];
}
