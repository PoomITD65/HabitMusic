"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckSquare, MusicIcon, BarChart3, SettingsIcon } from "lucide-react"
import type { Task, UserSettings } from "@/lib/types"
import { defaultWorkoutTasks, defaultEnglishTasks, dayNames, musicPlaylists } from "@/lib/data"
import { storage } from "@/lib/storage"
import { NotificationManager } from "@/lib/notifications"
import TaskManager from "@/components/task-manager"
import MusicPlayer from "@/components/music-player"
import ProgressTracker from "@/components/progress-tracker"
import Settings from "@/components/settings"

export default function HabitMusicApp() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [settings, setSettings] = useState<UserSettings>()
  const [currentDay, setCurrentDay] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentPlaylist, setCurrentPlaylist] = useState<string>("")

  useEffect(() => {
    const storedTasks = storage.getTasks()
    const storedSettings = storage.getSettings()

    if (storedTasks.length === 0) {
      const initialTasks: Task[] = [
        ...defaultWorkoutTasks.map((task, index) => ({
          ...task,
          id: `workout-${index}`,
          createdAt: new Date(),
        })),
        ...defaultEnglishTasks.map((task, index) => ({
          ...task,
          id: `english-${index}`,
          createdAt: new Date(),
        })),
      ]
      setTasks(initialTasks)
      storage.saveTasks(initialTasks)
    } else {
      // Weekly reset: if a task was completed in a previous calendar week, reset it
      const startOfWeek = (d: Date) => {
        const date = new Date(d)
        const day = (date.getDay() + 6) % 7 // Monday=0
        date.setHours(0, 0, 0, 0)
        date.setDate(date.getDate() - day)
        return date
      }
      const thisWeekStart = startOfWeek(new Date()).getTime()
      let changed = false
      const normalized = storedTasks.map((t) => {
        if (t.completed && t.completedAt) {
          const doneWeek = startOfWeek(new Date(t.completedAt)).getTime()
          if (Number.isFinite(doneWeek) && doneWeek < thisWeekStart) {
            changed = true
            return { ...t, completed: false, completedAt: undefined }
          }
        }
        return t
      })
      setTasks(normalized)
      if (changed) storage.saveTasks(normalized)
    }

    setSettings(storedSettings)
    setCurrentDay(new Date().getDay() || 7)

    const savedMusic = storage.getCurrentMusic()
    if (savedMusic) {
      const playlist = savedMusic.playlist
      const fallback = (playlist && (musicPlaylists as any)[playlist]) ? playlist : 'local_assets'
      setCurrentPlaylist(fallback)
      setIsPlaying(savedMusic.isPlaying)
    }

    if (storedSettings.notifications) {
      const notificationManager = NotificationManager.getInstance()
      notificationManager.scheduleHabitNotifications(storedSettings.workoutTime, storedSettings.englishTime)
    }
  }, [])

  const toggleTask = (taskId: string) => {
    const startOfWeek = (d: Date) => {
      const date = new Date(d)
      const day = (date.getDay() + 6) % 7 // Monday=0
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - day)
      return date
    }
    const thisWeekStart = startOfWeek(new Date()).getTime()
    const updatedTasks = tasks.map((task) => {
      if (task.id !== taskId) return task
      // Lock if already completed in the same calendar week
      const locked =
        task.completed &&
        task.completedAt &&
        startOfWeek(new Date(task.completedAt)).getTime() === thisWeekStart
      if (locked) return task
      // Toggle; when marking complete, stamp completedAt
      if (!task.completed) {
        return { ...task, completed: true, completedAt: new Date() }
      }
      return { ...task, completed: false, completedAt: undefined }
    })
    setTasks(updatedTasks)
    storage.saveTasks(updatedTasks)
  }

  const addTask = (newTask: Omit<Task, "id" | "createdAt">) => {
    const task: Task = {
      ...newTask,
      id: `custom-${Date.now()}`,
      createdAt: new Date(),
    }
    const updatedTasks = [...tasks, task]
    setTasks(updatedTasks)
    storage.saveTasks(updatedTasks)
  }

  const editTask = (taskId: string, updates: Partial<Task>) => {
    const updatedTasks = tasks.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
    setTasks(updatedTasks)
    storage.saveTasks(updatedTasks)
  }

  const deleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId)
    setTasks(updatedTasks)
    storage.saveTasks(updatedTasks)
  }

  const playMusic = (playlist: string) => {
    setCurrentPlaylist(playlist)
    setIsPlaying(true)
    storage.saveCurrentMusic({ playlist, isPlaying: true })
  }

  const togglePlayback = () => {
    const newIsPlaying = !isPlaying
    setIsPlaying(newIsPlaying)
    storage.saveCurrentMusic({ playlist: currentPlaylist, isPlaying: newIsPlaying })
  }

  const handleNext = () => {
    // Music player handles the logic
  }

  const handlePrevious = () => {
    // Music player handles the logic
  }

  const handlePlaylistChange = (playlist: string) => {
    setCurrentPlaylist(playlist)
    setIsPlaying(true)
    storage.saveCurrentMusic({ playlist, isPlaying: true })
  }

  const handleSettingsChange = (newSettings: UserSettings) => {
    setSettings(newSettings)

    const notificationManager = NotificationManager.getInstance()
    if (newSettings.notifications) {
      notificationManager.scheduleHabitNotifications(newSettings.workoutTime, newSettings.englishTime)
    } else {
      notificationManager.clearAllNotifications()
    }
  }

  if (!settings) return <div className="flex items-center justify-center min-h-screen">กำลังโหลด...</div>

  return (
    <div className="min-h-screen bg-background text-foreground p-4 max-w-md mx-auto">
      <header className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-balance">สวัสดี {settings.name}</h1>
            <p className="text-muted-foreground">วันนี้เป็นอย่างไรบ้าง?</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Today</div>
            <div className="font-semibold">{dayNames[currentDay - 1]}</div>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {dayNames.map((day, index) => (
            <Button
              key={index}
              variant={currentDay === index + 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentDay(index + 1)}
              className="min-w-fit"
            >
              {day}
            </Button>
          ))}
        </div>
      </header>

      <Tabs defaultValue="tasks" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tasks" className="flex items-center gap-1">
            <CheckSquare className="w-4 h-4" />
            <span className="hidden sm:inline">งาน</span>
          </TabsTrigger>
          <TabsTrigger value="music" className="flex items-center gap-1">
            <MusicIcon className="w-4 h-4" />
            <span className="hidden sm:inline">เพลง</span>
          </TabsTrigger>
          <TabsTrigger value="progress" className="flex items-center gap-1">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">สถิติ</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-1">
            <SettingsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">ตั้งค่า</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-6">
          <TaskManager
            tasks={tasks}
            currentDay={currentDay}
            onTaskToggle={toggleTask}
            onTaskAdd={addTask}
            onTaskEdit={editTask}
            onTaskDelete={deleteTask}
            onPlayMusic={playMusic}
          />
        </TabsContent>

        <TabsContent value="music" className="mt-6">
          <MusicPlayer
            currentPlaylist={currentPlaylist}
            isPlaying={isPlaying}
            onPlayPause={togglePlayback}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onPlaylistChange={handlePlaylistChange}
          />
        </TabsContent>

        <TabsContent value="progress" className="mt-6">
          <ProgressTracker tasks={tasks} currentDay={currentDay} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Settings settings={settings} onSettingsChange={handleSettingsChange} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
