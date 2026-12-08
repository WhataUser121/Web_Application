import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

// The browser talks only to Next.js. This keeps the backend private and lets
// this boundary inject the HttpOnly access token before forwarding the request.
async function proxy(request: NextRequest, context: RouteContext) {
  const backendUrl = process.env.BACKEND_API_URL;
  if (!backendUrl) {
    return NextResponse.json(
      { detail: "BACKEND_API_URL is not configured" },
      { status: 500 },
    );
  }

  const { path } = await context.params;
  const target = new URL(
    `${path.map((segment) => encodeURIComponent(segment)).join("/")}`,
    `${backendUrl.replace(/\/$/, "")}/`,
  );
  target.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");

  const accessToken = (await cookies()).get("access_token")?.value;
  if (accessToken) {
    headers.set("authorization", `Bearer ${accessToken}`);
  }

  const requestInit: RequestInit & { duplex: "half" } = {
    method: request.method,
    headers,
    body: !["GET", "HEAD"].includes(request.method)
      ? request.body
      : undefined,
    duplex: "half",
    redirect: "manual",
  };
  const response = await fetch(target, requestInit);

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export const GET = proxy;
export const HEAD = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
