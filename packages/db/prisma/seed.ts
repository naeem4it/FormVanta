/* eslint-disable no-console */
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_PLANS, makeFieldKey, FIELD_REGISTRY, periodKey } from "@formvanta/shared";
import type { FormSnapshot } from "@formvanta/shared";

const prisma = new PrismaClient();

type FieldSeed = { type: keyof typeof FIELD_REGISTRY; label?: string; required?: boolean; config?: Record<string, unknown> };

function buildFields(seeds: FieldSeed[]): FormSnapshot["fields"] {
  let page = 0;
  return seeds.map((s, i) => {
    const def = FIELD_REGISTRY[s.type];
    const label = s.label ?? def.defaultLabel;
    const field = {
      fieldKey: makeFieldKey(i + 1, label),
      type: s.type,
      pageIndex: page,
      sortOrder: i,
      label,
      sublabel: null,
      placeholder: null,
      isRequired: s.required ?? false,
      isHidden: false,
      isReadonly: false,
      config: { ...def.defaultConfig, ...(s.config ?? {}) },
    };
    if (s.type === "PAGE_BREAK") page++;
    return field;
  });
}

const THEMES = [
  { name: "Vanta Default", tokens: { primary: "#5B3DF5", background: "#F7F7FB", surface: "#FFFFFF", text: "#0B1026", fontFamily: "Inter", radius: 10 } },
  { name: "Midnight", tokens: { primary: "#8B7BFF", background: "#0B1026", surface: "#151B3B", text: "#F2F3FA", fontFamily: "Inter", radius: 12 } },
  { name: "Coral Sunrise", tokens: { primary: "#FF6B4A", background: "#FFF7F4", surface: "#FFFFFF", text: "#2A1A14", fontFamily: "Inter", radius: 14 } },
  { name: "Mint Fresh", tokens: { primary: "#12B886", background: "#F2FBF8", surface: "#FFFFFF", text: "#0D2B22", fontFamily: "Inter", radius: 8 } },
  { name: "Corporate Slate", tokens: { primary: "#334155", background: "#F1F5F9", surface: "#FFFFFF", text: "#0F172A", fontFamily: "Inter", radius: 4 } },
];

const TEMPLATES: { slug: string; title: string; category: string; description: string; tags: string[]; featured?: boolean; fields: FieldSeed[] }[] = [
  {
    slug: "contact-us",
    title: "Contact Us Form",
    category: "Contact",
    description: "A simple contact form to collect name, email and message.",
    tags: ["contact", "lead", "simple"],
    featured: true,
    fields: [{ type: "HEADING", label: "Contact Us" }, { type: "FULL_NAME", required: true }, { type: "EMAIL", required: true }, { type: "PHONE" }, { type: "LONG_TEXT", label: "Your Message", required: true }, { type: "SUBMIT" }],
  },
  {
    slug: "event-registration",
    title: "Event Registration Form",
    category: "Registration",
    description: "Collect attendee details, session choices and dietary needs.",
    tags: ["event", "registration"],
    featured: true,
    fields: [
      { type: "HEADING", label: "Event Registration" },
      { type: "FULL_NAME", required: true },
      { type: "EMAIL", required: true },
      { type: "SINGLE_CHOICE", label: "Ticket Type", required: true, config: { options: ["General", "VIP", "Student"] } },
      { type: "MULTIPLE_CHOICE", label: "Sessions you will attend", config: { options: ["Keynote", "Workshop A", "Workshop B", "Networking"] } },
      { type: "DROPDOWN", label: "Dietary Requirement", config: { options: ["None", "Vegetarian", "Vegan", "Halal", "Gluten-free"] } },
      { type: "SUBMIT", label: "Register" },
    ],
  },
  {
    slug: "customer-feedback",
    title: "Customer Feedback Survey",
    category: "Survey",
    description: "Measure satisfaction with ratings and open feedback.",
    tags: ["feedback", "survey", "nps"],
    featured: true,
    fields: [
      { type: "HEADING", label: "How did we do?" },
      { type: "STAR_RATING", label: "Overall experience", required: true },
      { type: "SCALE_RATING", label: "How likely are you to recommend us?", config: { from: 0, to: 10, lowLabel: "Not likely", highLabel: "Very likely" } },
      { type: "INPUT_TABLE", label: "Rate the following" },
      { type: "LONG_TEXT", label: "What could we improve?" },
      { type: "SUBMIT" },
    ],
  },
  {
    slug: "job-application",
    title: "Job Application Form",
    category: "HR",
    description: "Multi-page job application with resume upload.",
    tags: ["hr", "job", "application", "upload"],
    fields: [
      { type: "HEADING", label: "Job Application" },
      { type: "FULL_NAME", required: true },
      { type: "EMAIL", required: true },
      { type: "PHONE", required: true },
      { type: "PAGE_BREAK" },
      { type: "DROPDOWN", label: "Position applied for", required: true, config: { options: ["Frontend Engineer", "Backend Engineer", "Designer", "Product Manager"] } },
      { type: "DATE", label: "Available start date" },
      { type: "FILE_UPLOAD", label: "Upload your resume", required: true },
      { type: "LONG_TEXT", label: "Cover letter" },
      { type: "SUBMIT", label: "Apply" },
    ],
  },
  {
    slug: "product-order",
    title: "Product Order Form",
    category: "Payment",
    description: "Sell products online with a payment-ready product list.",
    tags: ["order", "payment", "ecommerce"],
    fields: [
      { type: "HEADING", label: "Order Form" },
      { type: "FULL_NAME", required: true },
      { type: "EMAIL", required: true },
      { type: "ADDRESS", label: "Shipping Address", required: true },
      { type: "PRODUCT_LIST", label: "Products" },
      { type: "SUBMIT", label: "Place Order" },
    ],
  },
  {
    slug: "appointment-booking",
    title: "Appointment Booking Form",
    category: "Booking",
    description: "Let clients pick an appointment slot.",
    tags: ["appointment", "booking", "calendar"],
    fields: [{ type: "HEADING", label: "Book an Appointment" }, { type: "FULL_NAME", required: true }, { type: "EMAIL", required: true }, { type: "APPOINTMENT", required: true }, { type: "LONG_TEXT", label: "Notes" }, { type: "SUBMIT", label: "Book" }],
  },
];

async function main() {
  console.log("Seeding FormVanta…");

  // ---------- Plans ----------
  for (const p of DEFAULT_PLANS) {
    await prisma.plan.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p, maxStorageBytes: BigInt(p.maxStorageBytes), features: p.features },
    });
  }
  const starter = await prisma.plan.findUniqueOrThrow({ where: { code: "STARTER" } });
  const gold = await prisma.plan.findUniqueOrThrow({ where: { code: "GOLD" } });

  // ---------- System themes ----------
  const existingThemes = await prisma.formTheme.count({ where: { workspaceId: null } });
  if (existingThemes === 0) {
    await prisma.formTheme.createMany({ data: THEMES.map((t) => ({ name: t.name, tokens: t.tokens, isPublic: true })) });
  }
  const defaultTheme = await prisma.formTheme.findFirstOrThrow({ where: { workspaceId: null, name: "Vanta Default" } });

  // ---------- Templates ----------
  for (const t of TEMPLATES) {
    const snapshot: FormSnapshot = { title: t.title, description: t.description, layout: "CLASSIC", fields: buildFields(t.fields), conditions: [], settings: {}, themeTokens: {} };
    await prisma.formTemplate.upsert({
      where: { slug: t.slug },
      update: {},
      create: { slug: t.slug, title: t.title, category: t.category, description: t.description, tags: t.tags, isFeatured: t.featured ?? false, schemaSnapshot: snapshot as unknown as Prisma.InputJsonValue },
    });
  }

  // ---------- Users ----------
  async function ensureUser(email: string, name: string, password: string, platformRole: "USER" | "SUPER_ADMIN", plan: { id: string }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return existing;
    const passwordHash = await bcrypt.hash(password, 12);
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, name, passwordHash, platformRole, emailVerifiedAt: new Date() } });
      const ws = await tx.workspace.create({
        data: {
          name: `${name.split(" ")[0]}'s Workspace`,
          slug: `${email.split("@")[0]!.replace(/[^a-z0-9]/gi, "").toLowerCase()}-ws`,
          type: "PERSONAL",
          members: { create: { userId: user.id, role: "OWNER" } },
          subscription: { create: { planId: plan.id } },
          usageCounters: { create: { periodKey: periodKey() } },
        },
      });
      await tx.auditLog.create({ data: { workspaceId: ws.id, actorId: user.id, action: "user.registered", entityType: "user", entityId: user.id } });
      return user;
    });
  }

  await ensureUser("admin@formvanta.com", "Platform Admin", "Admin@12345!", "SUPER_ADMIN", gold);
  const demo = await ensureUser("demo@formvanta.com", "Demo Creator", "Demo@12345!", "USER", starter);

  // ---------- Demo form with submissions ----------
  const demoMember = await prisma.workspaceMember.findFirstOrThrow({ where: { userId: demo.id } });
  const hasForms = await prisma.form.count({ where: { workspaceId: demoMember.workspaceId } });
  if (hasForms === 0) {
    const tpl = TEMPLATES[0]!;
    const fields = buildFields(tpl.fields);
    const folder = await prisma.folder.create({ data: { workspaceId: demoMember.workspaceId, name: "Marketing", color: "#FF6B4A" } });
    const form = await prisma.form.create({
      data: {
        workspaceId: demoMember.workspaceId,
        folderId: folder.id,
        createdById: demo.id,
        title: "Website Contact Form",
        slug: "demo-contact",
        status: "PUBLISHED",
        themeId: defaultTheme.id,
        settings: { thankYou: { type: "MESSAGE", message: "Thanks! We'll get back to you within 24 hours." } },
        fields: { create: fields.map((f) => ({ ...f, config: f.config as Prisma.InputJsonValue })) },
      },
    });
    const snapshot: FormSnapshot = { title: form.title, description: null, layout: "CLASSIC", fields, conditions: [], settings: {}, themeTokens: defaultTheme.tokens as Record<string, unknown> };
    const version = await prisma.formVersion.create({ data: { formId: form.id, versionNumber: 1, schemaSnapshot: snapshot as unknown as Prisma.InputJsonValue, publishedById: demo.id } });
    await prisma.form.update({ where: { id: form.id }, data: { publishedVersionId: version.id } });

    const people = [
      ["Ayesha Khan", "ayesha@example.com", "Interested in the Gold plan for our clinic."],
      ["John Carter", "john@example.com", "Can I embed forms on Webflow?"],
      ["Maria Lopez", "maria@example.com", "Please share pricing for nonprofits."],
    ] as const;
    const nameKey = fields.find((f) => f.type === "FULL_NAME")!.fieldKey;
    const emailKey = fields.find((f) => f.type === "EMAIL")!.fieldKey;
    const msgKey = fields.find((f) => f.type === "LONG_TEXT")!.fieldKey;
    for (const [i, [name, email, message]] of people.entries()) {
      const [first, last] = name.split(" ");
      const answers = { [nameKey]: { first, last }, [emailKey]: email, [msgKey]: message };
      await prisma.submission.create({
        data: {
          workspaceId: demoMember.workspaceId,
          formId: form.id,
          formVersionId: version.id,
          answers,
          submittedAt: new Date(Date.now() - i * 86_400_000),
          metadata: { source: "seed" },
          answerRows: {
            create: [
              { formId: form.id, fieldKey: nameKey, fieldType: "FULL_NAME", valueText: name, valueJson: { first, last } },
              { formId: form.id, fieldKey: emailKey, fieldType: "EMAIL", valueText: email },
              { formId: form.id, fieldKey: msgKey, fieldType: "LONG_TEXT", valueText: message },
            ],
          },
        },
      });
    }
    await prisma.form.update({ where: { id: form.id }, data: { submissionCount: people.length, viewCount: 42, lastSubmissionAt: new Date() } });
    await prisma.usageCounter.update({
      where: { workspaceId_periodKey: { workspaceId: demoMember.workspaceId, periodKey: periodKey() } },
      data: { submissionsCount: people.length, viewsCount: 42 },
    });
  }

  console.log("Seed complete ✔");
  console.log("  Super admin : admin@formvanta.com / Admin@12345!");
  console.log("  Demo creator: demo@formvanta.com  / Demo@12345!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
