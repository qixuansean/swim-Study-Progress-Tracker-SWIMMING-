export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/parent/:path*", "/teacher/:path*", "/admin/:path*"]
};