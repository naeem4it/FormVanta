import { describe, expect, it } from "vitest";
import { FIELD_REGISTRY, FIELD_TYPES, fieldsByCategory, isInputField, makeFieldKey } from "../src/fields/registry";
import { checkQuota, DEFAULT_PLANS } from "../src/plans";
import { formatBytes, periodKey, slugify } from "../src/utils";
import { registerSchema } from "../src/schemas/auth";
import { createFormSchema, formFieldSchema } from "../src/schemas/form";
import { signSessionToken, verifySessionToken } from "../src/auth/jwt";

describe("field registry", () => {
  it("has consistent keys and types", () => {
    for (const [key, def] of Object.entries(FIELD_REGISTRY)) expect(def.type).toBe(key);
    expect(FIELD_TYPES.length).toBeGreaterThanOrEqual(30);
    expect(fieldsByCategory("payments").length).toBeGreaterThan(0);
  });

  it("classifies input fields", () => {
    expect(isInputField("EMAIL")).toBe(true);
    expect(isInputField("HEADING")).toBe(false);
    expect(isInputField("NOPE")).toBe(false);
  });

  it("generates field keys", () => {
    expect(makeFieldKey(3, "Your Email Address!")).toBe("q3_your_email_address");
    expect(makeFieldKey(1, "???")).toBe("q1_field");
  });
});

describe("plans & utils", () => {
  it("plans are ordered and starter is free", () => {
    expect(DEFAULT_PLANS[0]!.code).toBe("STARTER");
    expect(DEFAULT_PLANS[0]!.priceMonthlyCents).toBe(0);
  });

  it("checks quota", () => {
    expect(checkQuota(99, 100).allowed).toBe(true);
    expect(checkQuota(100, 100).allowed).toBe(false);
    expect(checkQuota(50, 100).percent).toBe(50);
  });

  it("formats values", () => {
    expect(slugify("Contact Us — Form 2026!")).toBe("contact-us-form-2026");
    expect(periodKey(new Date(Date.UTC(2026, 11, 5)))).toBe("2026-12");
    expect(formatBytes(100 * 1024 * 1024)).toBe("100 MB");
  });
});

describe("schemas", () => {
  it("validates registration", () => {
    expect(registerSchema.safeParse({ name: "Ann", email: "A@B.com", password: "secret123" }).success).toBe(true);
    expect(registerSchema.safeParse({ name: "Ann", email: "bad", password: "short" }).success).toBe(false);
  });

  it("validates form input", () => {
    expect(createFormSchema.parse({ title: "Contact" }).layout).toBe("CLASSIC");
    expect(formFieldSchema.safeParse({ fieldKey: "q1", type: "UNKNOWN", label: "x" }).success).toBe(false);
  });
});

describe("session tokens", () => {
  it("signs and verifies", async () => {
    process.env.AUTH_SECRET = "test-secret-test-secret-test-secret-123";
    const token = await signSessionToken({ sub: "u1", sid: "s1", scope: "client" }, 60);
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("u1");
    expect(await verifySessionToken(token + "x")).toBeNull();
    expect(await verifySessionToken(undefined)).toBeNull();
  });
});
