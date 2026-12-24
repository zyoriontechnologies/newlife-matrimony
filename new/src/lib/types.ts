import type { Gender, MaritalStatus, PlanCode, Region } from "./constants";

export interface ProfileRecord {
  id: string;
  email: string;
  phone: string;
  whatsapp: string;
  password_hash: string;
  full_name: string;
  gender: Gender;
  dob: string;
  marital_status: MaritalStatus;
  region: Region;
  religion: string;
  caste: string;
  subcaste: string;
  education: string;
  occupation: string;
  description: string;
  photo_url: string;
  created_at: string;
  updated_at: string;
}

export interface PublicProfile {
  id: string;
  full_name: string;
  gender: Gender;
  dob: string;
  age: number;
  marital_status: MaritalStatus;
  region: Region;
  religion: string;
  caste: string;
  subcaste: string;
  education: string;
  occupation: string;
  description: string;
  photo_url: string;
  created_at: string;
  is_unlocked: boolean;
  unlock_expires_at: string | null;
  contact?: {
    email: string;
    phone: string;
    whatsapp: string;
  };
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  plan_code: Exclude<PlanCode, "silver">;
  total_credits: number;
  remaining_credits: number;
  amount_inr: number;
  starts_at: string;
  expires_at: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  status: "active" | "exhausted" | "expired";
  created_at: string;
}

export interface ContactUnlockRecord {
  id: string;
  viewer_id: string;
  target_profile_id: string;
  source: "silver_direct" | "plan_credit";
  subscription_id: string | null;
  unlocked_at: string;
  expires_at: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  plan_code: PlanCode;
  target_profile_id: string | null;
  amount_inr: number;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: "created" | "paid" | "failed";
  created_at: string;
}

export interface ProfileFilters {
  region?: string;
  marital_status?: string;
  religion?: string;
  caste?: string;
  subcaste?: string;
  education?: string;
  occupation?: string;
  employment_type?: string;
  mother_tongue?: string;
  location?: string;
  minAge?: number;
  maxAge?: number;
  search?: string;
  sort?: "newest" | "age_asc" | "age_desc";
  page?: number;
  limit?: number;
}
