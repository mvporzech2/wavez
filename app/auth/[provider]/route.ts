import { NextResponse, type NextRequest } from "next/server";
import { appUrl, isProvider, providerConfigured, startFlow } from "@/lib/oauth";
import { limited } from "@/lib/rate-limit";
import { clientIp } from "@/lib/ip";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  const params = req.nextUrl.searchParams;
  const invite = params.get("invite");
  const fail = (code: string) =>
    NextResponse.redirect(new URL(invite ? `/invite/${encodeURIComponent(invite)}?error=${code}` : `/login?error=${code}`, appUrl()));

  if (!isProvider(provider)) return fail("provider");
  if (!providerConfigured(provider)) return fail("config");

  const ip = await clientIp();
  if (limited(`oauth:${ip}`, 30, 15 * 60 * 1000)) return fail("rate");

  const url = await startFlow(provider, {
    invite,
    next: params.get("next"),
    link: params.get("link") === "1",
  });
  return NextResponse.redirect(url);
}
