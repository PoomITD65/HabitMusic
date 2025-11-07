import type { Task, Progress, UserSettings } from "./types"

const STORAGE_KEYS = {
  TASKS: "habit-music-tasks",
  PROGRESS: "habit-music-progress",
  SETTINGS: "habit-music-settings",
  CURRENT_MUSIC: "habit-music-current-music",
}

export const storage = {
  // Tasks
  getTasks: (): Task[] => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(STORAGE_KEYS.TASKS)
    const parsed: any[] = stored ? JSON.parse(stored) : []
    // Revive Date fields
    return parsed.map((t) => ({
      ...t,
      createdAt: t.createdAt ? new Date(t.createdAt) : undefined,
      completedAt: t.completedAt ? new Date(t.completedAt) : undefined,
    }))
  },

  saveTasks: (tasks: Task[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks))
  },

  // Progress
  getProgress: (): Progress[] => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(STORAGE_KEYS.PROGRESS)
    return stored ? JSON.parse(stored) : []
  },

  saveProgress: (progress: Progress[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress))
  },

  // Settings
  getSettings: (): UserSettings => {
    if (typeof window === "undefined")
      return {
        name: "ภูมิ",
        workoutTime: "07:00",
        englishTime: "20:00",
        notifications: true,
        musicAutoplay: true,
        theme: "dark",
      }
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return stored
      ? JSON.parse(stored)
      : {
          name: "ภูมิ",
          workoutTime: "07:00",
          englishTime: "20:00",
          notifications: true,
          musicAutoplay: true,
          theme: "dark",
        }
  },

  saveSettings: (settings: UserSettings) => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
  },

  // Current Music
  getCurrentMusic: () => {
    if (typeof window === "undefined") return null
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_MUSIC)
    return stored ? JSON.parse(stored) : null
  },

  saveCurrentMusic: (music: any) => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.CURRENT_MUSIC, JSON.stringify(music))
  },
}
