import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySession } from "../../../../utils/sessionCookie";

async function requireVerifiedSession(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySession(token);
  if (!session || session.status !== "verified") {
    return null;
  }
  return session;
}

export async function GET(request) {
  const session = await requireVerifiedSession(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { ok: false, configured: false, error: "GOOGLE_SHEETS_WEBHOOK_URL belum diatur" },
      { status: 503 }
    );
  }

  try {
    const action = request.nextUrl.searchParams.get("action") || "getPending";
    const targetUrl = new URL(webhookUrl);
    targetUrl.searchParams.set("action", action);
    if (process.env.GOOGLE_SHEETS_WEBHOOK_SECRET) {
      targetUrl.searchParams.set("secret", process.env.GOOGLE_SHEETS_WEBHOOK_SECRET);
    }

    const res = await fetch(targetUrl.toString(), { method: "GET" });
    const data = await res.json();
    return NextResponse.json(data, { status: res.ok ? 200 : 502 });
  } catch (error) {
    console.error("Google Sheets GET proxy error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  }
}

export async function POST(request) {
  const session = await requireVerifiedSession(request);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { ok: false, configured: false, error: "GOOGLE_SHEETS_WEBHOOK_URL belum diatur" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const payload = {
      ...body,
      ...(process.env.GOOGLE_SHEETS_WEBHOOK_SECRET
        ? { secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET }
        : {}),
    };

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.ok && data.ok !== false ? 200 : 502 });
  } catch (error) {
    console.error("Google Sheets POST proxy error:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  }
}

