import { NextResponse } from "next/server";
import { sidecar } from "@/lib/sidecar";

export const dynamic = "force-dynamic";

export async function GET() {
  const ok = await sidecar.available();
  return NextResponse.json({ ok });
}
