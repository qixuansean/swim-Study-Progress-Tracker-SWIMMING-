import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { PermissionError } from "./permissions";

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new PermissionError("未登录");
  }
  return session;
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function handleApiError(e: unknown) {
  if (e instanceof PermissionError) {
    return fail(e.message, 403);
  }
  console.error(e);
  return fail("服务器内部错误", 500);
}