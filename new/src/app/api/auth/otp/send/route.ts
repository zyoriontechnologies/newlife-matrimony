import { NextResponse } from "next/server";
import { findProfileByIdentifier } from "@/lib/db";
import { createOtpToken } from "@/lib/db-extended";
import { dispatchOtp, type OtpChannel } from "@/lib/providers/otp";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`otp_send:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many OTP requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const { identifier } = await request.json();
    if (!identifier || typeof identifier !== "string") {
      return NextResponse.json(
        { error: "Email address or phone number is required." },
        { status: 400 }
      );
    }

    const profile = await findProfileByIdentifier(identifier);
    if (!profile) {
      // Prevent account enumeration: return generic success message
      return NextResponse.json({
        ok: true,
        message:
          "If an account exists for this Email or Phone, a verification code has been sent.",
      });
    }

    const channel: OtpChannel = identifier.includes("@") ? "email" : "sms";
    const { code, expiresAt, cooldownRemainingSec } = await createOtpToken(
      identifier,
      channel
    );

    if (cooldownRemainingSec > 0) {
      return NextResponse.json(
        {
          error: `Please wait ${cooldownRemainingSec} seconds before requesting another OTP.`,
        },
        { status: 429, headers: { "Retry-After": String(cooldownRemainingSec) } }
      );
    }

    const dispatch = await dispatchOtp(channel, identifier.trim(), code);
    if (!dispatch.delivered) {
      return NextResponse.json(
        {
          error:
            "OTP delivery service is not configured yet. Please use password login or configure OTP provider credentials.",
          code: dispatch.reason,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      channel,
      expiresAt,
      message: `Verification code sent via ${channel.toUpperCase()}.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process OTP request." },
      { status: 500 }
    );
  }
}
