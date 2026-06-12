import { NextResponse } from "next/server";
import { normalizeCustomerPhone } from "@/lib/phone";
import { upsertCustomer } from "@/lib/salon-repository";

const cookieName = "salon_customer_phone";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const phone = normalizeCustomerPhone(typeof body.phone === "string" ? body.phone : "");
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!phone) {
    return NextResponse.json({ ok: false, error: "Enter a valid mobile number." }, { status: 400 });
  }

  await upsertCustomer(phone, name || undefined);
  const response = NextResponse.json({ ok: true, phone });
  response.cookies.set(cookieName, phone, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(cookieName);
  return response;
}
