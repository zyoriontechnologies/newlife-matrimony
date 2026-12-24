import { logger } from "@/lib/logger";

export type OtpChannel = "email" | "sms";

export interface OtpDispatchResult {
  delivered: boolean;
  providerConfigured: boolean;
  reason?: string;
}

/**
 * External OTP delivery adapter.
 * Supports:
 * 1. 2Factor.in (SMS or Voice Call OTP via TWOFACTOR_API_KEY)
 * 2. Resend (Email OTP via RESEND_API_KEY)
 * 3. Generic REST endpoints (SMS_OTP_ENDPOINT / EMAIL_OTP_ENDPOINT)
 */
export async function dispatchOtp(
  channel: OtpChannel,
  recipient: string,
  code: string
): Promise<OtpDispatchResult> {
  if (channel === "sms") {
    const twoFactorKey = process.env.TWOFACTOR_API_KEY;
    if (twoFactorKey) {
      const mode =
        process.env.TWOFACTOR_CHANNEL === "voice" ? "VOICE" : "SMS";
      const cleanPhone = recipient.replace(/\D/g, "");
      const url = `https://2factor.in/API/V1/${encodeURIComponent(
        twoFactorKey
      )}/${mode}/${encodeURIComponent(cleanPhone)}/${encodeURIComponent(code)}`;

      const res = await fetch(url, { method: "GET" });
      if (!res.ok) {
        logger.error("otp.twofactor_dispatch_failed", {
          module: "otp",
          status: res.status,
        });
        return {
          delivered: false,
          providerConfigured: true,
          reason: "SMS_PROVIDER_ERROR",
        };
      }
      return { delivered: true, providerConfigured: true };
    }

    const endpoint = process.env.SMS_OTP_ENDPOINT;
    const apiKey = process.env.SMS_OTP_API_KEY;
    if (endpoint && apiKey) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ to: recipient, code }),
      });
      if (!res.ok) {
        logger.error("otp.sms_dispatch_failed", {
          module: "otp",
          status: res.status,
        });
        return {
          delivered: false,
          providerConfigured: true,
          reason: "SMS_PROVIDER_ERROR",
        };
      }
      return { delivered: true, providerConfigured: true };
    }
  }

  if (channel === "email") {
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const fromEmail =
        process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: recipient,
          subject: "NewLife Matrimony — Your Verification Code",
          text: `Your NewLife Matrimony verification code is ${code}. It expires in 5 minutes.`,
        }),
      });
      if (!res.ok) {
        logger.error("otp.resend_dispatch_failed", {
          module: "otp",
          status: res.status,
        });
        return {
          delivered: false,
          providerConfigured: true,
          reason: "EMAIL_PROVIDER_ERROR",
        };
      }
      return { delivered: true, providerConfigured: true };
    }

    const endpoint = process.env.EMAIL_OTP_ENDPOINT;
    const apiKey = process.env.EMAIL_OTP_API_KEY;
    if (endpoint && apiKey) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          to: recipient,
          subject: "NewLife Matrimony Verification Code",
          code,
        }),
      });
      if (!res.ok) {
        logger.error("otp.email_dispatch_failed", {
          module: "otp",
          status: res.status,
        });
        return {
          delivered: false,
          providerConfigured: true,
          reason: "EMAIL_PROVIDER_ERROR",
        };
      }
      return { delivered: true, providerConfigured: true };
    }
  }

  if (
    process.env.NODE_ENV !== "production" &&
    process.env.ALLOW_DEV_OTP === "true"
  ) {
    logger.info("otp.dev_only_generated", {
      module: "otp",
      channel,
      recipient,
    });
    return { delivered: true, providerConfigured: false };
  }

  return {
    delivered: false,
    providerConfigured: false,
    reason: "OTP_PROVIDER_NOT_CONFIGURED",
  };
}
