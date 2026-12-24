import { logger } from "@/lib/logger";

export type OtpChannel = "email" | "sms";

export interface OtpDispatchResult {
  delivered: boolean;
  providerConfigured: boolean;
  reason?: string;
}

/**
 * External OTP delivery adapter.
 * Reads provider endpoints and credentials exclusively from environment variables.
 * Never fabricates external endpoints or API keys.
 */
export async function dispatchOtp(
  channel: OtpChannel,
  recipient: string,
  code: string
): Promise<OtpDispatchResult> {
  if (channel === "sms") {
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
        logger.error("otp.sms_dispatch_failed", { status: res.status });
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
        logger.error("otp.email_dispatch_failed", { status: res.status });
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
    logger.info("otp.dev_only_generated", { channel, recipient, code });
    return { delivered: true, providerConfigured: false };
  }

  return {
    delivered: false,
    providerConfigured: false,
    reason: "OTP_PROVIDER_NOT_CONFIGURED",
  };
}
