import { NextResponse, connection } from "next/server";
import { isEmailDeliveryConfigured, takeDevResetLink } from "@/lib/auth";

/**
 * Local-development helper: when no email provider is configured, the reset
 * link that would have been emailed is captured in memory and can be fetched
 * here so the forgot/reset password flow is testable without a mailbox.
 * Disabled in production and whenever RESEND_API_KEY is configured.
 */
export async function GET(request) {
  // Cache Components prerenders route handlers unless they opt into request time.
  await connection();

  if (process.env.NODE_ENV === "production" || isEmailDeliveryConfigured()) {
    return NextResponse.json({ enabled: false, url: null }, { status: 404 });
  }

  const email = request.nextUrl.searchParams.get("email") || "";
  const url = takeDevResetLink(email);
  return NextResponse.json({ enabled: true, url });
}
