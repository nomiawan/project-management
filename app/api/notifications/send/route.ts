import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

// Mock email sending function - simulates Resend API calls
async function simulateSendEmail(email: string, projectTitle: string, daysRemaining: number) {
  // In a real app, you would use Resend SDK here:
  // const { data, error } = await resend.emails.send({
  //   from: "no-reply@example.com",
  //   to: email,
  //   subject: `Reminder: ${projectTitle} deadline in ${daysRemaining} days`,
  //   html: `<p>Your project <strong>${projectTitle}</strong> is due in ${daysRemaining} days.</p>`,
  // });

  console.log(`[Email] Sending to ${email}: "${projectTitle}" reminder (${daysRemaining} days remaining)`)

  return { success: true, messageId: `mock-msg-${Date.now()}` }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data: notifications, error: notifError } = await supabase
      .from("notifications")
      .select(
        `
        *,
        projects:project_id (
          id,
          title,
          client_name,
          deadline
        ),
        users:user_id (
          id,
          email
        )
      `,
      )
      .eq("status", "pending")
      .lte("scheduled_for", new Date().toISOString())

    if (notifError) {
      return NextResponse.json({ error: notifError.message }, { status: 400 })
    }

    const results = []
    for (const notif of notifications || []) {
      const project = (notif as any).projects
      const user = (notif as any).users

      if (!project || !user) continue

      const deadline = new Date(project.deadline)
      const daysRemaining = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

      const emailResult = await simulateSendEmail(user.email, project.title, daysRemaining)

      await supabase
        .from("notifications")
        .update({
          status: emailResult.success ? "sent" : "failed",
        })
        .eq("id", notif.id)

      results.push({
        notificationId: notif.id,
        projectTitle: project.title,
        userEmail: user.email,
        status: emailResult.success ? "sent" : "failed",
      })
    }

    return NextResponse.json({
      success: true,
      sentCount: results.length,
      results,
    })
  } catch (error) {
    console.error("[Email Service] Error:", error)
    return NextResponse.json({ error: "Failed to send notifications" }, { status: 500 })
  }
}
