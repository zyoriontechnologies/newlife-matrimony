import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import {
  GENDERS,
  MARITAL_STATUSES,
  MIN_AGE_BY_GENDER,
  REGIONS,
  calculateAge,
  type Gender,
  type MaritalStatus,
  type Region,
} from "@/lib/constants";
import { createProfile } from "@/lib/db";
import { recordAuditLog } from "@/lib/db-extended";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      email,
      phone,
      whatsapp,
      password,
      full_name,
      gender,
      dob,
      marital_status,
      region,
      religion,
      caste,
      subcaste,
      education,
      occupation,
      description,
      photo_url,
      height,
      mother_tongue,
      income,
      location,
      employment_type,
      family_details,
      partner_preferences,
      photos,
      consentAccepted,
    } = body;

    if (
      !email ||
      !phone ||
      !password ||
      !full_name ||
      !gender ||
      !dob ||
      !marital_status ||
      !region ||
      !religion ||
      !caste ||
      !education ||
      !occupation
    ) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!GENDERS.includes(gender as Gender)) {
      return NextResponse.json({ error: "Invalid gender." }, { status: 400 });
    }
    if (!MARITAL_STATUSES.includes(marital_status as MaritalStatus)) {
      return NextResponse.json(
        { error: "Invalid marital status." },
        { status: 400 }
      );
    }
    if (!REGIONS.includes(region as Region)) {
      return NextResponse.json({ error: "Invalid region." }, { status: 400 });
    }

    const age = calculateAge(dob);
    const minAge = MIN_AGE_BY_GENDER[gender as Gender];
    if (age < minAge) {
      return NextResponse.json(
        {
          error: `Minimum age requirement is ${minAge} years for ${gender} profiles.`,
        },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const password_hash = await hashPassword(String(password));
    const profile = await createProfile({
      email: String(email).trim(),
      phone: String(phone).trim(),
      whatsapp: String(whatsapp || phone).trim(),
      password_hash,
      full_name: String(full_name).trim(),
      gender,
      dob: String(dob),
      marital_status,
      region,
      religion: String(religion).trim(),
      caste: String(caste).trim(),
      subcaste: String(subcaste || "").trim(),
      education: String(education).trim(),
      occupation: String(occupation).trim(),
      description: String(description || "").trim(),
      photo_url: String(photo_url || "").trim(),
    });

    if (consentAccepted) {
      await recordAuditLog({
        actorRole: "customer",
        actorId: profile.id,
        action: "dpdp_consent_accepted",
        entityType: "profile",
        entityId: profile.id,
        metadata: { version: "2026-dpdp-v1" },
      });
    }

    const token = await signSessionToken({
      userId: profile.id,
      gender: profile.gender,
    });

    const res = NextResponse.json(
      {
        user: {
          id: profile.id,
          full_name: profile.full_name,
          gender: profile.gender,
          email: profile.email,
        },
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Registration failed.";
    const status = message.includes("CUSTOMER_CAPACITY_REACHED") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
