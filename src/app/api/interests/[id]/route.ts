import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { respondToInterest, withdrawInterest } from "@/lib/db-extended";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { status } = await request.json();
  if (status !== "accepted" && status !== "declined") {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await respondToInterest(id, session.userId, status);
  if (!updated) {
    return NextResponse.json({ error: "Interest not found." }, { status: 404 });
  }
  return NextResponse.json({ interest: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const withdrawn = await withdrawInterest(id, session.userId);
  if (!withdrawn) {
    return NextResponse.json(
      { error: "Pending interest not found or cannot be withdrawn." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
