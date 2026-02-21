import { NextResponse } from "next/server";
import { saveWaitlistEntry } from "@/lib/waitlist";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, company } = body ?? {};

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const entry = await saveWaitlistEntry({ email, company });

    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit waitlist request" }, { status: 500 });
  }
}
