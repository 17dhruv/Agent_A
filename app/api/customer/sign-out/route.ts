import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/sign-in", request.url));
  response.cookies.delete("salon_customer_phone");
  return response;
}
