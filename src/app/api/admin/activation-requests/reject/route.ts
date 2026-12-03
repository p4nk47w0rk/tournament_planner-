/**
 * API Route: Reject Activation Request
 *
 * POST /api/admin/activation-requests/reject
 * Body: { id: string }
 */

import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, getSession } from "@/lib/supabase/server";

function checkAdminRole(session: {
  user?: { user_metadata?: Record<string, string> };
}) {
  const role =
    (session.user?.user_metadata as Record<string, string>)?.role ?? "user";
  return role === "super_admin";
}

export async function POST(request: NextRequest) {
  try {
    return await handleRejectRequest(request);
  } catch (error) {
    console.error("Reject request failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleRejectRequest(request: NextRequest) {
  const session = await getSession();
  if (!session || !checkAdminRole(session)) {
    return NextResponse.json(
      { error: !session ? "Unauthorized" : "Forbidden" },
      { status: !session ? 401 : 403 }
    );
  }

  const { id } = await request.json();
  if (!id)
    return NextResponse.json(
      { error: "Request ID is required" },
      { status: 400 }
    );

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("activation_requests")
    .update({ status: "rejected" })
    .eq("id", id);
  if (error) {
    console.error("Reject error:", error.message);
    return NextResponse.json(
      { error: "Failed to reject request" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
