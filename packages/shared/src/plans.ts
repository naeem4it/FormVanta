export type PlanCodeT = "STARTER" | "BRONZE" | "SILVER" | "GOLD" | "ENTERPRISE";

export interface PlanDefinition {
  code: PlanCodeT;
  name: string;
  priceMonthlyCents: number;
  priceYearlyCents: number;
  maxForms: number;
  maxMonthlySubmissions: number;
  maxMonthlyViews: number;
  maxMonthlyPayments: number;
  maxStorageBytes: number;
  maxTeamSeats: number;
  features: {
    removeBranding: boolean;
    customDomain: boolean;
    hipaa: boolean;
    sso: boolean;
    prioritySupport: boolean;
  };
  sortOrder: number;
}

const MB = 1024 * 1024;
const GB = 1024 * MB;

/** Default plan catalogue — seeded into `plans`, editable from Admin. */
export const DEFAULT_PLANS: PlanDefinition[] = [
  {
    code: "STARTER",
    name: "Starter",
    priceMonthlyCents: 0,
    priceYearlyCents: 0,
    maxForms: 5,
    maxMonthlySubmissions: 100,
    maxMonthlyViews: 1_000,
    maxMonthlyPayments: 10,
    maxStorageBytes: 100 * MB,
    maxTeamSeats: 1,
    features: { removeBranding: false, customDomain: false, hipaa: false, sso: false, prioritySupport: false },
    sortOrder: 0,
  },
  {
    code: "BRONZE",
    name: "Bronze",
    priceMonthlyCents: 3900,
    priceYearlyCents: 40800,
    maxForms: 25,
    maxMonthlySubmissions: 1_000,
    maxMonthlyViews: 10_000,
    maxMonthlyPayments: 100,
    maxStorageBytes: 1 * GB,
    maxTeamSeats: 1,
    features: { removeBranding: true, customDomain: false, hipaa: false, sso: false, prioritySupport: false },
    sortOrder: 1,
  },
  {
    code: "SILVER",
    name: "Silver",
    priceMonthlyCents: 4900,
    priceYearlyCents: 46800,
    maxForms: 50,
    maxMonthlySubmissions: 2_500,
    maxMonthlyViews: 100_000,
    maxMonthlyPayments: 250,
    maxStorageBytes: 10 * GB,
    maxTeamSeats: 3,
    features: { removeBranding: true, customDomain: true, hipaa: false, sso: false, prioritySupport: false },
    sortOrder: 2,
  },
  {
    code: "GOLD",
    name: "Gold",
    priceMonthlyCents: 12900,
    priceYearlyCents: 118800,
    maxForms: 100,
    maxMonthlySubmissions: 10_000,
    maxMonthlyViews: 1_000_000,
    maxMonthlyPayments: 1_000,
    maxStorageBytes: 100 * GB,
    maxTeamSeats: 10,
    features: { removeBranding: true, customDomain: true, hipaa: true, sso: false, prioritySupport: true },
    sortOrder: 3,
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise",
    priceMonthlyCents: 0,
    priceYearlyCents: 0,
    maxForms: 100_000,
    maxMonthlySubmissions: 1_000_000,
    maxMonthlyViews: 100_000_000,
    maxMonthlyPayments: 100_000,
    maxStorageBytes: 10_000 * GB,
    maxTeamSeats: 10_000,
    features: { removeBranding: true, customDomain: true, hipaa: true, sso: true, prioritySupport: true },
    sortOrder: 4,
  },
];

export interface QuotaCheck {
  allowed: boolean;
  used: number;
  limit: number;
  percent: number;
}

export function checkQuota(used: number, limit: number, increment = 1): QuotaCheck {
  const percent = limit <= 0 ? 100 : Math.min(100, Math.round((used / limit) * 100));
  return { allowed: used + increment <= limit, used, limit, percent };
}
