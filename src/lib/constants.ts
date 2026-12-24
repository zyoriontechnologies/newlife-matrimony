export const GENDERS = ["Male", "Female"] as const;
export type Gender = (typeof GENDERS)[number];

export const MARITAL_STATUSES = [
  "Never married",
  "Divorced",
  "Widowed",
] as const;
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];

export const REGIONS = [
  "Tamil Nadu",
  "Kerala",
  "Karnataka",
  "Andhra Pradesh / Telangana",
  "Pondicherry",
  "North India",
] as const;
export type Region = (typeof REGIONS)[number];

export const RELIGIONS = [
  "Hindu",
  "Christian",
  "Muslim",
  "Sikh",
  "Jain",
  "Buddhist",
  "Other",
] as const;

export const MIN_AGE_BY_GENDER: Record<Gender, number> = {
  Male: 21,
  Female: 18,
};

export const CONTACT_UNLOCK_DAYS = 30;
export const MAX_CUSTOMER_ACCOUNTS = 100;

export type PlanCode = "silver" | "gold" | "diamond" | "platinum";

export interface PlanDefinition {
  code: PlanCode;
  name: string;
  priceInr: number;
  contacts: number;
  planValidityMonths: number | null; // null = pay per profile
  contactVisibilityDays: number;
  tagline: string;
  badge?: string;
  features: string[];
}

export const PLANS: Record<PlanCode, PlanDefinition> = {
  silver: {
    code: "silver",
    name: "Silver",
    priceInr: 20,
    contacts: 1,
    planValidityMonths: null,
    contactVisibilityDays: 30,
    tagline: "Pay per profile — unlock 1 contact",
    features: [
      "1 verified profile contact unlock",
      "Email ID, Phone & WhatsApp number",
      "Visible for 30 days from unlock",
      "No subscription lock-in",
    ],
  },
  gold: {
    code: "gold",
    name: "Gold",
    priceInr: 100,
    contacts: 8,
    planValidityMonths: 2,
    contactVisibilityDays: 30,
    tagline: "Great for active searchers",
    features: [
      "8 contact unlocks included",
      "Plan valid for 2 months",
      "Each contact stays visible for 30 days",
      "₹12.50 per contact unlock",
    ],
  },
  diamond: {
    code: "diamond",
    name: "Diamond",
    priceInr: 200,
    contacts: 15,
    planValidityMonths: 4,
    contactVisibilityDays: 30,
    tagline: "Most popular value pack",
    badge: "Best Value",
    features: [
      "15 contact unlocks included",
      "Plan valid for 4 months",
      "Each contact stays visible for 30 days",
      "₹13.33 per contact unlock",
    ],
  },
  platinum: {
    code: "platinum",
    name: "Platinum",
    priceInr: 500,
    contacts: 50,
    planValidityMonths: 6,
    contactVisibilityDays: 30,
    tagline: "Maximum reach for families",
    features: [
      "50 contact unlocks included",
      "Plan valid for 6 months",
      "Each contact stays visible for 30 days",
      "₹10.00 per contact unlock",
    ],
  },
};

export function calculateAge(dob: string): number {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, "").trim();
}
