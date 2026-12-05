/**
 * API Route: /api/guest-token
 *
 * POST /api/guest-token
 * { slug } → { token }
 */

import { NextRequest, NextResponse } from "next/server";
import { GuestTokenService } from "@/lib/services/guest-token-service";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/guest-token
 * Erzeugt oder rotiert einen Gast-Token für ein Turnier.
 */
export async function POST(request: NextRequest) {
  try {
    const { slug } = (await request.json()) as { slug?: string };

    if (!slug) {
      return NextResponse.json(
        { error: "slug ist erforderlich" },
        { status: 400 }
      );
    }

    // Server-Client mit Cookie-Auth — funktioniert mit RLS via Anon Key
    const supabase = await createClient();
    const token = await GuestTokenService.generateToken(slug, supabase);

    return NextResponse.json({
      token: token.token,
      tournamentSlug: token.tournamentSlug,
      url: `/g/${token.token}`,
    });
  } catch (err) {
    console.error("Guest token API error:", err);
    return NextResponse.json(
      { error: "Token konnte nicht generiert werden" },
      { status: 500 }
    );
  }
}
