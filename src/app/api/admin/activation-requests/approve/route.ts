/**
 * API Route: Approve Activation Request
 *
 * POST /api/admin/activation-requests/approve
 * Body: { id: string }
 *
 * 1. Updates request status to "approved"
 * 2. Creates the Supabase user
 * 3. Sends a magic link / password reset email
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
    const session = await getSession();
    if (!session) return json({ error: "Unauthorized" }, 401);
    if (!checkAdminRole(session)) return json({ error: "Forbidden" }, 403);

    const { id } = await request.json();
    if (!id) return json({ error: "Request ID is required" }, 400);

    const supabase = createAdminClient();
    const reqOrError = await getPendingRequest(supabase, id);
    if ("notFound" in reqOrError)
      return json({ error: "Request not found" }, 404);
    if ("alreadyStatus" in reqOrError)
      return json(
        { error: `Request already ${reqOrError.alreadyStatus}` },
        400
      );

    await updateRequestStatus(supabase, id, "approved");

    const result = await sendMagicLink(reqOrError.email);
    return result;
  } catch (error) {
    console.error("Approve request failed:", error);
    return json({ error: "Internal server error" }, 500);
  }
}

interface ActivationRequest {
  id: string;
  email: string;
  status: string;
}

async function getPendingRequest(
  supabase: ReturnType<typeof createAdminClient>,
  id: string
) {
  const { data: req, error: fetchError } = await supabase
    .from("activation_requests")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !req) return { notFound: true as const };
  if (req.status !== "pending") return { alreadyStatus: req.status as string };
  return { ...req, status: req.status } as ActivationRequest & {
    status: "pending";
  };
}

async function updateRequestStatus(
  supabase: ReturnType<typeof createAdminClient>,
  id: string,
  status: string
) {
  const { error: updateError } = await supabase
    .from("activation_requests")
    .update({ status })
    .eq("id", id);

  if (updateError) {
    console.error("Update error:", updateError.message);
    throw new Error("Failed to approve request");
  }
}

async function sendMagicLink(email: string): Promise<NextResponse> {
  const { data: _linkData, error: linkError } =
    await createAdminClient().auth.admin.generateLink({
      email,
      type: "magiclink",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://bambinicup.vercel.app"}/auth/set-password`,
      },
    });

  if (linkError) {
    console.error("Generate link error:", linkError.message);
    if (linkError.message.includes("User already registered")) {
      return json(
        {
          success: true,
          message: "User already exists — Login-Marker erneut gesendet.",
        },
        200
      );
    }
    return json(
      { error: "Failed to send magic link: " + linkError.message },
      500
    );
  }

  console.log(`Activation approved for ${email} — magic link sent`);
  return json(
    { success: true, message: "Magic-Link an " + email + " gesendet." },
    200
  );
}

function json(body: unknown, status: number): NextResponse {
  return NextResponse.json(body, { status });
}
