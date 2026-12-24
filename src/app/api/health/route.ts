import { NextResponse } from "next/server";
import { getCustomerCapacityStats, isSupabaseConfigured } from "@/lib/db";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const capacity = await getCustomerCapacityStats();
    return NextResponse.json(
      {
        ok: true,
        status: "healthy",
        timestamp: new Date().toISOString(),
        database: {
          connected: true,
          mode: isSupabaseConfigured() ? "supabase" : "local_store",
          customerCapacity: capacity,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    logger.error("health.check_failed", {
      module: "health",
      error: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      {
        ok: false,
        status: "degraded",
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
