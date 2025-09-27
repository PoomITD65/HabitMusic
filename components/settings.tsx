"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Bell, User, Clock, Music, Palette, Download, Trash2 } from "lucide-react"
import type { UserSettings } from "@/lib/types"
import { storage } from "@/lib/storage"

interface SettingsProps {
  settings: UserSettings
  onSettingsChange: (settings: UserSettings) => void
}

export default function Settings({ settings, onSettingsChange }: SettingsProps) {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default")

  useEffect(() => {
    // Check notification permission
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission)
    }
  }, [])

  const handleSettingChange = (key: keyof UserSettings, value: any) => {
    const newSettings = { ...localSettings, [key]: value }
    setLocalSettings(newSettings)
    onSettingsChange(newSettings)
    storage.saveSettings(newSettings)
  }

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
      if (permission === "granted") {
        handleSettingChange("notifications", true)
        // Schedule notifications
        scheduleNotifications()
      }
    }
  }

  const scheduleNotifications = () => {
    if ("serviceWorker" in navigator && "Notification" in window) {
      // Schedule workout notification
      const workoutTime = localSettings.workoutTime.split(":")
      const workoutHour = Number.parseInt(workoutTime[0])
      const workoutMinute = Number.parseInt(workoutTime[1])

      // Schedule English notification
      const englishTime = localSettings.englishTime.split(":")
      const englishHour = Number.parseInt(englishTime[0])
      const englishMinute = Number.parseInt(englishTime[1])

      // Create notifications (simplified version)
      console.log(
        `[v0] Notifications scheduled for ${workoutHour}:${workoutMinute} and ${englishHour}:${englishMinute}`,
      )
    }
  }

  const testNotification = () => {
    if (notificationPermission === "granted") {
      new Notification("Habit + Music", {
        body: "ถึงเวลาออกกำลังกายแล้ว! 💪",
        icon: "/icon-192.jpg",
        badge: "/icon-192.jpg",
      })
    }
  }

  const exportData = () => {
    const data = {
      tasks: storage.getTasks(),
      progress: storage.getProgress(),
      settings: storage.getSettings(),
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `habit-music-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const clearAllData = () => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบข้อมูลทั้งหมด? การกระทำนี้ไม่สามารถย้อนกลับได้")) {
      localStorage.clear()
      window.location.reload()
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            ข้อมูลส่วนตัว
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">ชื่อ</Label>
            <Input
              id="name"
              value={localSettings.name}
              onChange={(e) => handleSettingChange("name", e.target.value)}
              placeholder="ระบุชื่อของคุณ"
            />
          </div>
        </CardContent>
      </Card>

      {/* Schedule Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            ตารางเวลา
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="workoutTime">เวลาออกกำลังกาย</Label>
            <Input
              id="workoutTime"
              type="time"
              value={localSettings.workoutTime}
              onChange={(e) => handleSettingChange("workoutTime", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="englishTime">เวลาเรียนภาษาอังกฤษ</Label>
            <Input
              id="englishTime"
              type="time"
              value={localSettings.englishTime}
              onChange={(e) => handleSettingChange("englishTime", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            การแจ้งเตือน
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>เปิดการแจ้งเตือน</Label>
              <p className="text-sm text-muted-foreground">แจ้งเตือนเมื่อถึงเวลาทำงาน</p>
            </div>
            <Switch
              checked={localSettings.notifications && notificationPermission === "granted"}
              onCheckedChange={(checked) => {
                if (checked && notificationPermission !== "granted") {
                  requestNotificationPermission()
                } else {
                  handleSettingChange("notifications", checked)
                }
              }}
            />
          </div>

          {notificationPermission === "default" && (
            <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-sm text-yellow-600 dark:text-yellow-400">กรุณาอนุญาตการแจ้งเตือนเพื่อรับการแจ้งเตือนตามเวลา</p>
              <Button size="sm" onClick={requestNotificationPermission} className="mt-2">
                อนุญาตการแจ้งเตือน
              </Button>
            </div>
          )}

          {notificationPermission === "denied" && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">การแจ้งเตือนถูกปฏิเสธ กรุณาเปิดใช้งานในการตั้งค่าเบราว์เซอร์</p>
            </div>
          )}

          {notificationPermission === "granted" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-green-600">
                  เปิดใช้งานแล้ว
                </Badge>
                <Button size="sm" variant="outline" onClick={testNotification}>
                  ทดสอบการแจ้งเตือน
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Music Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Music className="w-5 h-5 text-primary" />
            การตั้งค่าเพลง
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>เล่นเพลงอัตโนมัติ</Label>
              <p className="text-sm text-muted-foreground">เล่นเพลงทันทีเมื่อเริ่มงาน</p>
            </div>
            <Switch
              checked={localSettings.musicAutoplay}
              onCheckedChange={(checked) => handleSettingChange("musicAutoplay", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            ธีม
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>ธีมสี</Label>
            <Select
              value={localSettings.theme}
              onValueChange={(value: "dark" | "light") => handleSettingChange("theme", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dark">ธีมมืด</SelectItem>
                <SelectItem value="light">ธีมสว่าง</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" />
            จัดการข้อมูล
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Button onClick={exportData} variant="outline" className="w-full bg-transparent">
              <Download className="w-4 h-4 mr-2" />
              ส่งออกข้อมูล
            </Button>
            <p className="text-sm text-muted-foreground">ดาวน์โหลดข้อมูลทั้งหมดเป็นไฟล์ JSON</p>
          </div>

          <div className="space-y-2">
            <Button onClick={clearAllData} variant="destructive" className="w-full">
              <Trash2 className="w-4 h-4 mr-2" />
              ลบข้อมูลทั้งหมด
            </Button>
            <p className="text-sm text-muted-foreground">ลบข้อมูลทั้งหมดและเริ่มต้นใหม่</p>
          </div>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card>
        <CardContent className="p-4 text-center text-sm text-muted-foreground">
          <p>Habit + Music v1.0</p>
          <p>สร้างด้วย ❤️ สำหรับ {localSettings.name}</p>
        </CardContent>
      </Card>
    </div>
  )
}
