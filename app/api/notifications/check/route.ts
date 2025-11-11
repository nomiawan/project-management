import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: pendingNotifications, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("status", "pending")
      .lte("scheduled_for", new Date().toISOString())

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      pending: pendingNotifications?.length || 0,
      notifications: pendingNotifications,
    })
  } catch (error) {
    console.error("[Notification Check] Error:", error)
    return NextResponse.json({ error: "Failed to check notifications" }, { status: 500 })
  }
}
