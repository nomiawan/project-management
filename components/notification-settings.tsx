"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, CheckCircle2, AlertCircle } from "lucide-react"

interface NotificationSettingsProps {
  userId: string
}

export default function NotificationSettings({ userId }: NotificationSettingsProps) {
  const [email, setEmail] = useState<string>("")
  const [isVerified, setIsVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)
  const [lastCheck, setLastCheck] = useState<Date | null>(null)

  useEffect(() => {
    verifyEmail()
    checkNotifications()
  }, [])

  const verifyEmail = async () => {
    try {
      const response = await fetch("/api/notifications/verify", {
        method: "POST",
      })
      const data = await response.json()
      setEmail(data.email)
      setIsVerified(data.verified)
    } catch (error) {
      console.error("Failed to verify email:", error)
    }
  }

  const checkNotifications = async () => {
    try {
      const response = await fetch("/api/notifications/check")
      const data = await response.json()
      setPendingCount(data.pending)
      setLastCheck(new Date())
    } catch (error) {
      console.error("Failed to check notifications:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendNow = async () => {
    try {
      const response = await fetch("/api/notifications/send", {
        method: "POST",
      })
      const data = await response.json()
      alert(`Sent ${data.sentCount} notification(s). Check console for details.`)
      checkNotifications()
    } catch (error) {
      console.error("Failed to send notifications:", error)
      alert("Failed to send notifications")
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notification Settings
        </CardTitle>
        <CardDescription>Manage your email notifications and reminders</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Email Address</p>
          <div className="flex items-center gap-2 p-3 rounded-md bg-gray-50">
            <span className="text-sm text-gray-600">{email || "Loading..."}</span>
            {isVerified ? (
              <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" />
            ) : (
              <AlertCircle className="h-4 w-4 text-yellow-600 ml-auto" />
            )}
          </div>
          {!isVerified && <p className="text-xs text-yellow-600">Confirm your email to receive notifications</p>}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Pending Notifications</p>
          <div className="flex items-center justify-between p-3 rounded-md bg-blue-50">
            <span className="text-sm text-blue-900">{pendingCount} notification(s) scheduled</span>
            <span className="text-xs text-blue-600">
              {lastCheck && `Last checked: ${lastCheck.toLocaleTimeString()}`}
            </span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={checkNotifications} variant="outline" size="sm" disabled={isLoading}>
            Refresh
          </Button>
          <Button onClick={handleSendNow} size="sm" disabled={isLoading || pendingCount === 0}>
            Send Now
          </Button>
        </div>

        <div className="mt-4 p-3 rounded-md bg-amber-50 border border-amber-200">
          <p className="text-xs text-amber-800">
            <strong>Demo Note:</strong> Emails are logged to the browser console and server logs. To enable real email
            sending with Resend, add your API key to the environment variables and uncomment the Resend code in{" "}
            <code className="bg-amber-100 px-1 rounded">app/api/notifications/send/route.ts</code>.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
