"use client"

import { createClient } from "@/lib/supabase/client"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Check, Circle, AlertCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface Task {
  id: string
  name: string
  status: "todo" | "in-progress" | "done"
  created_at: string
}

interface TaskItemProps {
  task: Task
  onUpdated: () => void
}

export default function TaskItem({ task, onUpdated }: TaskItemProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true)
    const supabase = createClient()
    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", task.id)

    if (!error) {
      onUpdated()
    }
    setIsUpdating(false)
  }

  const handleDelete = async () => {
    setIsUpdating(true)
    const supabase = createClient()
    const { error } = await supabase.from("tasks").delete().eq("id", task.id)

    if (!error) {
      onUpdated()
    }
    setIsUpdating(false)
  }

  const getStatusIcon = () => {
    switch (task.status) {
      case "done":
        return <Check className="h-4 w-4 text-green-600" />
      case "in-progress":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      default:
        return <Circle className="h-4 w-4 text-gray-400" />
    }
  }

  return (
    <div
      className="flex items-center gap-3 rounded-md bg-gray-50 p-3 transition-all duration-200 hover:bg-gray-100"
      style={{ opacity: isUpdating ? 0.6 : 1 }}
    >
      <div>{getStatusIcon()}</div>
      <span className="flex-1 text-sm font-medium text-gray-800">{task.name}</span>
      <Select value={task.status} onValueChange={handleStatusChange} disabled={isUpdating}>
        <SelectTrigger className="w-32" disabled={isUpdating}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="in-progress">In Progress</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>
      <Button
        onClick={handleDelete}
        variant="ghost"
        size="sm"
        disabled={isUpdating}
        className="text-red-500 hover:text-red-700 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}
