export class NotificationManager {
  private static instance: NotificationManager
  private scheduledNotifications: Map<string, number> = new Map()

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager()
    }
    return NotificationManager.instance
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) {
      return "denied"
    }
    return await Notification.requestPermission()
  }

  scheduleNotification(id: string, title: string, body: string, time: string): void {
    // Clear existing notification
    this.clearNotification(id)

    const [hours, minutes] = time.split(":").map(Number)
    const now = new Date()
    const scheduledTime = new Date()
    scheduledTime.setHours(hours, minutes, 0, 0)

    // If the time has passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1)
    }

    const timeUntilNotification = scheduledTime.getTime() - now.getTime()

    const timeoutId = window.setTimeout(() => {
      this.showNotification(title, body)
      // Reschedule for next day
      this.scheduleNotification(id, title, body, time)
    }, timeUntilNotification)

    this.scheduledNotifications.set(id, timeoutId)
  }

  clearNotification(id: string): void {
    const timeoutId = this.scheduledNotifications.get(id)
    if (timeoutId) {
      clearTimeout(timeoutId)
      this.scheduledNotifications.delete(id)
    }
  }

  clearAllNotifications(): void {
    this.scheduledNotifications.forEach((timeoutId) => {
      clearTimeout(timeoutId)
    })
    this.scheduledNotifications.clear()
  }

  private showNotification(title: string, body: string): void {
    if (Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/icon-192.jpg",
        badge: "/icon-192.jpg",
        tag: "habit-music",
        requireInteraction: true,
      })
    }
  }

  scheduleHabitNotifications(workoutTime: string, englishTime: string): void {
    this.scheduleNotification("workout", "Habit + Music", "ถึงเวลาออกกำลังกายแล้ว! 💪 มาเริ่มกันเลย", workoutTime)

    this.scheduleNotification(
      "english",
      "Habit + Music",
      "ถึงเวลาเรียนภาษาอังกฤษแล้ว! 📚 Let's learn together!",
      englishTime,
    )
  }
}
