"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import TaskItem from "./task-item"
import TaskForm from "./task-form"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, Bell, Trash2 } from "lucide-react"

interface Task {
  id: string
  name: string
  status: "todo" | "in-progress" | "done"
  created_at: string
}

interface Project {
  id: string
  title: string
  client_name: string
  deadline: string
  created_at: string
}

interface ProjectCardProps {
  project: Project
  onTaskUpdated: () => void
  onProjectDeleted?: () => void
}

export default function ProjectCard({ project, onTaskUpdated, onProjectDeleted }: ProjectCardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [isDeletingProject, setIsDeletingProject] = useState(false)
  const [notificationScheduled, setNotificationScheduled] = useState(false)

  useEffect(() => {
    if (isExpanded) {
      fetchTasks()
    }
  }, [isExpanded])

  const fetchTasks = async () => {
    setIsLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("project_id", project.id)
      .order("created_at", { ascending: true })

    if (!error && data) {
      setTasks(data)
    }
    setIsLoading(false)
  }

  const handleTaskCreated = () => {
    setShowTaskForm(false)
    fetchTasks()
  }

  const handleTaskUpdated = () => {
    fetchTasks()
    onTaskUpdated()
  }

  const handleDeleteProject = async () => {
    if (!confirm(`Delete project "${project.title}"?`)) return

    setIsDeletingProject(true)
    const supabase = createClient()
    const { error } = await supabase.from("projects").delete().eq("id", project.id)

    if (!error) {
      onProjectDeleted?.()
    }
    setIsDeletingProject(false)
  }

  const handleNotify = async () => {
    const supabase = createClient()
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) return

    // Calculate 3 days before deadline
    const deadline = new Date(project.deadline)
    const notifyDate = new Date(deadline.getTime() - 3 * 24 * 60 * 60 * 1000)

    const { error } = await supabase.from("notifications").insert({
      project_id: project.id,
      user_id: userData.user.id,
      scheduled_for: notifyDate.toISOString(),
      status: "pending",
    })

    if (!error) {
      setNotificationScheduled(true)
      alert(`Notification scheduled for ${notifyDate.toLocaleDateString()} at ${notifyDate.toLocaleTimeString()}`)
      setTimeout(() => setNotificationScheduled(false), 3000)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const daysUntilDeadline = Math.ceil((new Date(project.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  const deadlineColor =
    daysUntilDeadline <= 3 ? "text-red-600" : daysUntilDeadline <= 7 ? "text-yellow-600" : "text-green-600"

  const completedTasks = tasks.filter((t) => t.status === "done").length
  const taskProgress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0

  return (
    <div className="rounded-lg bg-white shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div
        className="flex cursor-pointer items-center justify-between bg-gradient-to-r from-blue-500 to-indigo-600 p-4 text-white hover:from-blue-600 hover:to-indigo-700 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3 flex-1">
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 flex-shrink-0" />
          ) : (
            <ChevronDown className="h-5 w-5 flex-shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold truncate">{project.title}</h2>
            <p className="text-sm text-blue-100">{project.client_name}</p>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className={`text-sm font-medium ${deadlineColor}`}>{daysUntilDeadline} days</p>
          <p className="text-xs text-blue-100">{formatDate(project.deadline)}</p>
        </div>
      </div>

      <div className="h-1 bg-gray-200">
        <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${taskProgress}%` }} />
      </div>

      {isExpanded && (
        <div className="border-t p-4">
          {isLoading ? (
            <p className="text-gray-500">Loading tasks...</p>
          ) : (
            <>
              <div className="mb-4 space-y-2">
                {tasks.length === 0 ? (
                  <p className="text-sm text-gray-500">No tasks yet</p>
                ) : (
                  tasks.map((task) => <TaskItem key={task.id} task={task} onUpdated={handleTaskUpdated} />)
                )}
              </div>

              {showTaskForm && (
                <TaskForm
                  projectId={project.id}
                  onSuccess={handleTaskCreated}
                  onCancel={() => setShowTaskForm(false)}
                />
              )}

              <div className="flex flex-wrap gap-2">
                {!showTaskForm && (
                  <Button onClick={() => setShowTaskForm(true)} variant="outline" size="sm">
                    Add Task
                  </Button>
                )}
                <Button
                  onClick={handleNotify}
                  variant="outline"
                  size="sm"
                  className={`flex items-center gap-2 ${notificationScheduled ? "bg-green-100 border-green-500" : ""}`}
                  disabled={notificationScheduled}
                >
                  <Bell className="h-4 w-4" />
                  {notificationScheduled ? "Scheduled" : "Notify Me"}
                </Button>
                <Button
                  onClick={handleDeleteProject}
                  variant="ghost"
                  size="sm"
                  disabled={isDeletingProject}
                  className="text-red-500 hover:text-red-700 ml-auto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
