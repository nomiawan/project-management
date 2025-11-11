"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import ProjectCard from "./project-card"
import ProjectForm from "./project-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface Project {
  id: string
  title: string
  client_name: string
  deadline: string
  created_at: string
}

export default function ProjectsView({ userId }: { userId: string }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [stats, setStats] = useState({ total: 0, completed: 0, upcoming: 0 })

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setIsLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.from("projects").select("*").order("deadline", { ascending: true })

    if (!error && data) {
      setProjects(data)
      const upcomingCount = data.filter((p) => new Date(p.deadline) > new Date()).length
      setStats({
        total: data.length,
        completed: 0, // Could track with another query if needed
        upcoming: upcomingCount,
      })
    }
    setIsLoading(false)
  }

  const handleProjectCreated = () => {
    setShowForm(false)
    fetchProjects()
  }

  const handleProjectDeleted = () => {
    fetchProjects()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading projects...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow-md">
          <p className="text-sm text-gray-600">Total Projects</p>
          <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-md">
          <p className="text-sm text-gray-600">Upcoming</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.upcoming}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-md">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
        </div>
      </div>

      <div className="mb-6 flex gap-4">
        <Button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2" size="lg">
          <Plus className="h-5 w-5" />
          {showForm ? "Cancel" : "New Project"}
        </Button>
      </div>

      {showForm && (
        <div className="mb-6">
          <ProjectForm userId={userId} onSuccess={handleProjectCreated} />
        </div>
      )}

      <div className="grid gap-4">
        {projects.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center">
            <p className="text-gray-500">No projects yet. Create one to get started!</p>
          </div>
        ) : (
          projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onTaskUpdated={fetchProjects}
              onProjectDeleted={handleProjectDeleted}
            />
          ))
        )}
      </div>
    </div>
  )
}
