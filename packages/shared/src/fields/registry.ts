/**
 * Field Registry — the single source of truth for every form element.
 * Adding a new element only requires a registry entry; the database stores
 * `type` as a string and element-specific options in `form_fields.config`
 * (JSONB), so no migration is ever needed.
 */

export type FieldCategory = "basic" | "payments" | "widgets" | "layout";

/** How the value of this field is projected into `submission_answers`. */
export type AnswerValueKind = "text" | "number" | "boolean" | "date" | "json" | "none";

export interface FieldDefinition {
  type: string;
  label: string;
  category: FieldCategory;
  icon: string; // lucide-react icon name
  valueKind: AnswerValueKind;
  hasOptions?: boolean;
  defaultLabel: string;
  defaultConfig: Record<string, unknown>;
}

export const FIELD_REGISTRY = {
  // ---------------- Basic ----------------
  HEADING: { type: "HEADING", label: "Heading", category: "basic", icon: "Heading", valueKind: "none", defaultLabel: "Heading", defaultConfig: { size: "default", subheading: "" } },
  FULL_NAME: { type: "FULL_NAME", label: "Full Name", category: "basic", icon: "User", valueKind: "json", defaultLabel: "Full Name", defaultConfig: { showMiddle: false, showPrefix: false } },
  EMAIL: { type: "EMAIL", label: "Email", category: "basic", icon: "Mail", valueKind: "text", defaultLabel: "Email", defaultConfig: { confirmEmail: false } },
  ADDRESS: { type: "ADDRESS", label: "Address", category: "basic", icon: "MapPin", valueKind: "json", defaultLabel: "Address", defaultConfig: { showLine2: true, showCountry: true } },
  PHONE: { type: "PHONE", label: "Phone", category: "basic", icon: "Phone", valueKind: "text", defaultLabel: "Phone Number", defaultConfig: { inputMask: "" } },
  DATE: { type: "DATE", label: "Date Picker", category: "basic", icon: "Calendar", valueKind: "date", defaultLabel: "Date", defaultConfig: { format: "MM-DD-YYYY", disablePast: false } },
  APPOINTMENT: { type: "APPOINTMENT", label: "Appointment", category: "basic", icon: "CalendarClock", valueKind: "date", defaultLabel: "Appointment", defaultConfig: { slotMinutes: 30, startHour: 9, endHour: 17 } },
  SIGNATURE: { type: "SIGNATURE", label: "Signature", category: "basic", icon: "PenTool", valueKind: "text", defaultLabel: "Signature", defaultConfig: {} },
  SHORT_TEXT: { type: "SHORT_TEXT", label: "Short Text", category: "basic", icon: "Type", valueKind: "text", defaultLabel: "Type a question", defaultConfig: { maxLength: 0 } },
  LONG_TEXT: { type: "LONG_TEXT", label: "Long Text", category: "basic", icon: "AlignLeft", valueKind: "text", defaultLabel: "Type a question", defaultConfig: { rows: 4, maxLength: 0 } },
  PARAGRAPH: { type: "PARAGRAPH", label: "Paragraph", category: "basic", icon: "Pilcrow", valueKind: "none", defaultLabel: "Paragraph", defaultConfig: { html: "<p>Type your text here.</p>" } },
  DROPDOWN: { type: "DROPDOWN", label: "Dropdown", category: "basic", icon: "ChevronDownSquare", valueKind: "text", hasOptions: true, defaultLabel: "Dropdown", defaultConfig: { options: ["Option 1", "Option 2", "Option 3"] } },
  SINGLE_CHOICE: { type: "SINGLE_CHOICE", label: "Single Choice", category: "basic", icon: "CircleDot", valueKind: "text", hasOptions: true, defaultLabel: "Single Choice", defaultConfig: { options: ["Option 1", "Option 2", "Option 3"], columns: 1, allowOther: false } },
  MULTIPLE_CHOICE: { type: "MULTIPLE_CHOICE", label: "Multiple Choice", category: "basic", icon: "SquareCheck", valueKind: "json", hasOptions: true, defaultLabel: "Multiple Choice", defaultConfig: { options: ["Option 1", "Option 2", "Option 3"], columns: 1, minSelect: 0, maxSelect: 0 } },
  NUMBER: { type: "NUMBER", label: "Number", category: "basic", icon: "Hash", valueKind: "number", defaultLabel: "Number", defaultConfig: { min: null, max: null, step: 1 } },
  IMAGE: { type: "IMAGE", label: "Image", category: "basic", icon: "Image", valueKind: "none", defaultLabel: "Image", defaultConfig: { src: "", alt: "", align: "center" } },
  FILE_UPLOAD: { type: "FILE_UPLOAD", label: "File Upload", category: "basic", icon: "Upload", valueKind: "json", defaultLabel: "File Upload", defaultConfig: { maxFiles: 1, maxSizeMb: 10, allowedExtensions: ["pdf", "doc", "docx", "jpg", "jpeg", "png"] } },
  TIME: { type: "TIME", label: "Time", category: "basic", icon: "Clock", valueKind: "text", defaultLabel: "Time", defaultConfig: { format: "12h" } },
  SPINNER: { type: "SPINNER", label: "Spinner", category: "basic", icon: "ArrowUpDown", valueKind: "number", defaultLabel: "Spinner", defaultConfig: { min: 0, max: 100, step: 1 } },
  SCALE_RATING: { type: "SCALE_RATING", label: "Scale Rating", category: "basic", icon: "Gauge", valueKind: "number", defaultLabel: "Scale Rating", defaultConfig: { from: 1, to: 5, lowLabel: "Worst", highLabel: "Best" } },
  STAR_RATING: { type: "STAR_RATING", label: "Star Rating", category: "basic", icon: "Star", valueKind: "number", defaultLabel: "Star Rating", defaultConfig: { stars: 5 } },
  INPUT_TABLE: { type: "INPUT_TABLE", label: "Input Table", category: "basic", icon: "Table", valueKind: "json", defaultLabel: "Input Table", defaultConfig: { rows: ["Service Quality", "Cleanliness"], columns: ["Not Satisfied", "Somewhat Satisfied", "Satisfied", "Very Satisfied"], inputType: "radio" } },
  CAPTCHA: { type: "CAPTCHA", label: "Captcha", category: "basic", icon: "ShieldCheck", valueKind: "none", defaultLabel: "Please verify that you are human", defaultConfig: { provider: "builtin" } },
  SUBMIT: { type: "SUBMIT", label: "Submit", category: "basic", icon: "Send", valueKind: "none", defaultLabel: "Submit", defaultConfig: { align: "center" } },

  // ---------------- Layout ----------------
  DIVIDER: { type: "DIVIDER", label: "Divider", category: "layout", icon: "Minus", valueKind: "none", defaultLabel: "Divider", defaultConfig: { style: "solid" } },
  PAGE_BREAK: { type: "PAGE_BREAK", label: "Page Break", category: "layout", icon: "FileStack", valueKind: "none", defaultLabel: "Page Break", defaultConfig: { nextLabel: "Next", backLabel: "Back" } },

  // ---------------- Payments ----------------
  PRODUCT_LIST: { type: "PRODUCT_LIST", label: "Product List", category: "payments", icon: "ShoppingCart", valueKind: "json", defaultLabel: "My Products", defaultConfig: { currency: "USD", gateway: "STRIPE", products: [{ id: "p1", name: "Product 1", priceCents: 1000, allowQuantity: true }] } },
  DONATION: { type: "DONATION", label: "Donation", category: "payments", icon: "HeartHandshake", valueKind: "number", defaultLabel: "Donation Amount", defaultConfig: { currency: "USD", gateway: "STRIPE", suggestedAmounts: [10, 25, 50, 100] } },

  // ---------------- Widgets ----------------
  TERMS: { type: "TERMS", label: "Terms & Conditions", category: "widgets", icon: "ScrollText", valueKind: "boolean", defaultLabel: "I agree to the terms and conditions", defaultConfig: { termsUrl: "" } },
  CALCULATION: { type: "CALCULATION", label: "Form Calculation", category: "widgets", icon: "Calculator", valueKind: "number", defaultLabel: "Total", defaultConfig: { expression: "", decimals: 2 } },
  URL: { type: "URL", label: "Website URL", category: "widgets", icon: "Link", valueKind: "text", defaultLabel: "Website", defaultConfig: {} },
  YES_NO: { type: "YES_NO", label: "Yes / No", category: "widgets", icon: "ToggleRight", valueKind: "boolean", defaultLabel: "Yes or No?", defaultConfig: { yesLabel: "Yes", noLabel: "No" } },
  COLOR: { type: "COLOR", label: "Color Picker", category: "widgets", icon: "Palette", valueKind: "text", defaultLabel: "Pick a color", defaultConfig: {} },
} as const satisfies Record<string, FieldDefinition>;

export type FieldType = keyof typeof FIELD_REGISTRY;

export const FIELD_TYPES = Object.keys(FIELD_REGISTRY) as FieldType[];

export function getFieldDefinition(type: string): FieldDefinition | undefined {
  return (FIELD_REGISTRY as Record<string, FieldDefinition>)[type];
}

export function fieldsByCategory(category: FieldCategory): FieldDefinition[] {
  return Object.values(FIELD_REGISTRY as Record<string, FieldDefinition>).filter((f) => f.category === category);
}

/** True when the element collects user input (vs. decorative/layout). */
export function isInputField(type: string): boolean {
  const def = getFieldDefinition(type);
  return !!def && def.valueKind !== "none";
}

/** Generate a stable, human-friendly field key: q{n}_{slug}. */
export function makeFieldKey(index: number, label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
  return `q${index}_${slug || "field"}`;
}
