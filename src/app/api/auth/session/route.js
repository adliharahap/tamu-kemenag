import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, signSession } from "../../../../../utils/sessionCookie";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function isHttpsRequest(request) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export async function POST(request) {
  try {
    const { idToken } = await request.json();
    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!apiKey || !projectId) {
      return NextResponse.json({ error: "Firebase configuration missing" }, { status: 500 });
    }

    // Verify Firebase ID token with Identity Toolkit REST API
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      return NextResponse.json({ error: "Invalid Firebase ID token" }, { status: 401 });
    }

    const lookupData = await lookupRes.json();
    const uid = lookupData?.users?.[0]?.localId;
    if (!uid) {
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    // Read verification status directly from Firestore using the user's ID token
    let status = "not verified";
    const firestoreRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      }
    );

    if (firestoreRes.ok) {
      const docData = await firestoreRes.json();
      status = docData?.fields?.status?.stringValue || "not verified";
    }

    const token = await signSession({
      uid,
      status,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });

    const response = NextResponse.json({ ok: true, status });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: isHttpsRequest(request),
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttpsRequest(request),
    maxAge: 0,
  });
  return response;
}
