import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import ProjectsView from "@/components/projects-view"
import NotificationSettings from "@/components/notification-settings"

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/auth/login")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Accountant Work Manager</h1>
          <p className="mt-2 text-gray-600">Manage client projects and track deliverables</p>
        </div>

        <div className="mb-8 max-w-2xl">
          <NotificationSettings userId={user.id} />
        </div>

        <ProjectsView userId={user.id} />
      </div>
    </main>
  )
}
