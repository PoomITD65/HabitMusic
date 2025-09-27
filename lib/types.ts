export interface Task {
  id: string
  title: string
  detail: string // Changed from description to detail as per spec
  category: "workout" | "english"
  durationMin: number // Duration in minutes for timer
  sets?: number // For workout tasks
  repsRange?: string // For workout tasks like "10-12" or "20/side"
  restSec?: number // Rest time between sets (60-90s default)
  playlistId: string // Reference to MusicSource playlist
  defaultTime: string // Default notification time "HH:mm"
  canEditCore: boolean // Always false for fixed routines
  completed: boolean
  day: number // 1-7 for days of week
  createdAt: Date
  completedAt?: Date
}

export interface DayPlan {
  id: string
  weekday: number // 1=Mon, 2=Tue, ..., 7=Sun
  title: string
  tasks: Task[]
}

export interface MusicSource {
  id: string
  type: "youtube" | "spotify" | "local"
  uri: string // Changed from url to uri
  title: string
}

export interface Progress {
  date: string // "yyyy-MM-dd" format
  taskId: string
  startedAt?: Date
  finishedAt?: Date
  notes?: string
}

export interface UserSettings {
  name: string
  workoutTime: string
  englishTime: string
  notifications: boolean
  musicAutoplay: boolean
  theme: "dark" | "light"
}
