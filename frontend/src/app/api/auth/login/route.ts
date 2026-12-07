import { NextRequest, NextResponse } from "next/server";

import type { LoginRequest, TokenResponse } from "../../../../client/types.gen";

function isLoginRequest(value: unknown): value is LoginRequest {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return typeof body.username === "string" && typeof body.password === "string";
}

function isTokenResponse(value: unknown): value is TokenResponse {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return typeof body.access_token === "string" && body.token_type === "bearer";
}

export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_API_URL;
  if (!backendUrl) {
    return NextResponse.json({ detail: "BACKEND_API_URL is not configured" }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON body" }, { status: 400 });
  }
  if (!isLoginRequest(body)) {
    return NextResponse.json({ detail: "username and password are required" }, { status: 422 });
  }

  const backendResponse = await fetch(`${backendUrl.replace(/\/$/, "")}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const result: unknown = await backendResponse.json();
  if (!backendResponse.ok) return NextResponse.json(result, { status: backendResponse.status });
  if (!isTokenResponse(result)) {
    return NextResponse.json({ detail: "Invalid backend token response" }, { status: 502 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set("access_token", result.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
  return response;
}
