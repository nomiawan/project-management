import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// Verify email by fetching user's registered email
export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    return NextResponse.json({
      email: user.email,
      userId: user.id,
      verified: !!user.email_confirmed_at,
    })
  } catch (error) {
    console.error("[Email Verify] Error:", error)
    return NextResponse.json({ error: "Failed to verify email" }, { status: 500 })
  }
}
