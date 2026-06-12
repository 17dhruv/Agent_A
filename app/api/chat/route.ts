import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { agentReply } from "@/lib/agent";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const message = typeof body.message === "string" ? body.message : "";
  const cookieStore = await cookies();
  const phone = cookieStore.get("salon_customer_phone")?.value;

  if (!phone) {
    return NextResponse.json(
      {
        authenticated: false,
        reply: "Please sign in with your mobile number first. After that I can check slots, confirm bookings, and show them in your dashboard."
      },
      { status: 401 }
    );
  }

  try {
    return NextResponse.json({
      authenticated: true,
      reply: await agentReply(phone, message)
    });
  } catch (error) {
    console.error("Assistant error", error);
    return NextResponse.json({
      reply: "I could not complete that request right now. Please try again, or share your details and the salon team can follow up."
    });
  }
}
