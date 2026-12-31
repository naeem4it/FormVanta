/**
 * FormVanta brand system.
 *
 * Concept: "Vantage point for your data" — a confident deep-ink base, an
 * electric violet primary that signals creativity/no-code, and a warm coral
 * "signal" accent used sparingly for calls-to-action and highlights.
 */
export const BRAND = {
  name: "FormVanta",
  tagline: "Forms that move your work forward.",
  colors: {
    ink: "#0B1026", // headings, dark surfaces
    inkSoft: "#2A3150",
    primary: "#5B3DF5", // Vanta Violet
    primaryDark: "#4327D9",
    primarySoft: "#EEEAFE",
    accent: "#FF6B4A", // Signal Coral
    accentSoft: "#FFEDE8",
    mint: "#12B886", // success
    amber: "#F59F00", // warning
    rose: "#E03131", // danger
    surface: "#F7F7FB",
    border: "#E4E5EE",
    muted: "#6B7090",
  },
} as const;

export type BrandColor = keyof typeof BRAND.colors;
