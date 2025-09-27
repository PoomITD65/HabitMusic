"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TrendingUp,
  Target,
  Award,
  Flame,
  BarChart3,
  Clock,
  CheckCircle,
  Activity,
  Calendar,
  Percent,
} from "lucide-react"
import type { Task, Progress as ProgressType } from "@/lib/types"
import { dayNames } from "@/lib/data"
import { storage } from "@/lib/storage"

interface ProgressTrackerProps {
  tasks: Task[]
  currentDay: number
}

interface WeeklyStats {
  day: number
  dayName: string
  completed: number
  total: number
  percentage: number
  workoutCompleted: number
  englishCompleted: number
}

interface MonthlyStats {
  month: string
  year: number
  totalDays: number
  completedDays: number
  percentage: number
  workoutMinutes: number
  englishMinutes: number
  averageDaily: number
}

interface StreakInfo {
  current: number
  longest: number
  lastCompletedDate: string | null
}

export default function ProgressTracker({ tasks, currentDay }: ProgressTrackerProps) {
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats[]>([])
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([])
  const [streakInfo, setStreakInfo] = useState<StreakInfo>({ current: 0, longest: 0, lastCompletedDate: null })
  const [totalStats, setTotalStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    workoutMinutes: 0,
    englishMinutes: 0,
    averageCompletion: 0,
    monthlyCompletion: 0,
    weeklyCompletion: 0,
  })

  useEffect(() => {
    calculateWeeklyStats()
    calculateMonthlyStats()
    calculateStreakInfo()
    calculateTotalStats()
  }, [tasks])

  const calculateWeeklyStats = () => {
    const stats: WeeklyStats[] = []

    for (let day = 1; day <= 7; day++) {
      const dayTasks = tasks.filter((task) => task.day === day)
      const completedTasks = dayTasks.filter((task) => task.completed)
      const workoutCompleted = completedTasks.filter((task) => task.category === "workout").length
      const englishCompleted = completedTasks.filter((task) => task.category === "english").length

      stats.push({
        day,
        dayName: dayNames[day - 1],
        completed: completedTasks.length,
        total: dayTasks.length,
        percentage: dayTasks.length > 0 ? (completedTasks.length / dayTasks.length) * 100 : 0,
        workoutCompleted,
        englishCompleted,
      })
    }

    setWeeklyStats(stats)
  }

  const calculateMonthlyStats = () => {
    const progress = storage.getProgress()
    const monthlyData: Record<string, MonthlyStats> = {}

    progress.forEach((dayProgress) => {
      const date = new Date(dayProgress.date)
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`
      const monthName = date.toLocaleDateString("th-TH", { month: "long", year: "numeric" })

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthName,
          year: date.getFullYear(),
          totalDays: 0,
          completedDays: 0,
          percentage: 0,
          workoutMinutes: 0,
          englishMinutes: 0,
          averageDaily: 0,
        }
      }

      monthlyData[monthKey].totalDays++
      monthlyData[monthKey].workoutMinutes += dayProgress.workoutMinutes || 0
      monthlyData[monthKey].englishMinutes += dayProgress.englishMinutes || 0

      if (dayProgress.completedTasks === dayProgress.totalTasks && dayProgress.totalTasks > 0) {
        monthlyData[monthKey].completedDays++
      }
    })

    Object.values(monthlyData).forEach((month) => {
      month.percentage = month.totalDays > 0 ? (month.completedDays / month.totalDays) * 100 : 0
      month.averageDaily = month.totalDays > 0 ? (month.workoutMinutes + month.englishMinutes) / month.totalDays : 0
    })

    setMonthlyStats(Object.values(monthlyData).sort((a, b) => b.year - a.year))
  }

  const calculateStreakInfo = () => {
    const progress = storage.getProgress()
    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0
    let lastCompletedDate: string | null = null

    const sortedProgress = progress.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    for (let i = 0; i < sortedProgress.length; i++) {
      const dayProgress = sortedProgress[i]
      if (dayProgress.completedTasks > 0 && dayProgress.completedTasks === dayProgress.totalTasks) {
        tempStreak++
        lastCompletedDate = dayProgress.date
        if (i === sortedProgress.length - 1) {
          currentStreak = tempStreak
        }
      } else {
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak
        }
        if (i === sortedProgress.length - 1) {
          currentStreak = 0
        }
        tempStreak = 0
      }
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak
    }

    const todayTasks = tasks.filter((task) => task.day === currentDay)
    const todayCompleted = todayTasks.filter((task) => task.completed).length
    if (todayCompleted === todayTasks.length && todayTasks.length > 0) {
      currentStreak = Math.max(currentStreak, 1)
    }

    setStreakInfo({ current: currentStreak, longest: longestStreak, lastCompletedDate })
  }

  const calculateTotalStats = () => {
    const totalTasks = tasks.length
    const completedTasks = tasks.filter((task) => task.completed).length

    const workoutTasks = tasks.filter((task) => task.category === "workout" && task.completed)
    const englishTasks = tasks.filter((task) => task.category === "english" && task.completed)

    const workoutMinutes = workoutTasks.length * 20
    const englishMinutes = englishTasks.length * 15

    const weeklyCompletion = weeklyStats.reduce((sum, day) => sum + day.percentage, 0) / 7

    const monthlyCompletion =
      monthlyStats.length > 0 ? monthlyStats.reduce((sum, month) => sum + month.percentage, 0) / monthlyStats.length : 0

    setTotalStats({
      totalTasks,
      completedTasks,
      workoutMinutes,
      englishMinutes,
      averageCompletion: weeklyCompletion,
      monthlyCompletion,
      weeklyCompletion,
    })
  }

  const saveProgressToday = () => {
    const today = new Date().toISOString().split("T")[0]
    const todayTasks = tasks.filter((task) => task.day === currentDay)
    const completedToday = todayTasks.filter((task) => task.completed).length

    const progress = storage.getProgress()
    const existingProgress = progress.find((p) => p.date === today)

    const newProgress: ProgressType = {
      date: today,
      completedTasks: completedToday,
      totalTasks: todayTasks.length,
      workoutMinutes: todayTasks.filter((t) => t.category === "workout" && t.completed).length * 20,
      englishMinutes: todayTasks.filter((t) => t.category === "english" && t.completed).length * 15,
      streak: streakInfo.current,
    }

    if (existingProgress) {
      const updatedProgress = progress.map((p) => (p.date === today ? newProgress : p))
      storage.saveProgress(updatedProgress)
    } else {
      storage.saveProgress([...progress, newProgress])
    }
  }

  useEffect(() => {
    saveProgressToday()
  }, [tasks, currentDay])

  const getStreakColor = (streak: number) => {
    if (streak >= 7) return "text-yellow-500"
    if (streak >= 3) return "text-orange-500"
    if (streak >= 1) return "text-green-500"
    return "text-muted-foreground"
  }

  const getCompletionColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500"
    if (percentage >= 75) return "bg-yellow-500"
    if (percentage >= 50) return "bg-orange-500"
    return "bg-red-500"
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
          <TabsTrigger value="weekly">รายสัปดาห์</TabsTrigger>
          <TabsTrigger value="monthly">รายเดือน</TabsTrigger>
          <TabsTrigger value="achievements">ความสำเร็จ</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                ความก้าวหน้าวันนี้
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">งานที่เสร็จแล้ว</span>
                  <span className="font-semibold">
                    {weeklyStats.find((s) => s.day === currentDay)?.completed || 0}/
                    {weeklyStats.find((s) => s.day === currentDay)?.total || 0}
                  </span>
                </div>
                <Progress value={weeklyStats.find((s) => s.day === currentDay)?.percentage || 0} className="h-3" />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-1"></div>
                    <span>ออกกำลังกาย: {weeklyStats.find((s) => s.day === currentDay)?.workoutCompleted || 0}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-2"></div>
                    <span>ภาษาอังกฤษ: {weeklyStats.find((s) => s.day === currentDay)?.englishCompleted || 0}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Flame className={`w-6 h-6 mx-auto mb-2 ${getStreakColor(streakInfo.current)}`} />
                <div className="text-2xl font-bold">{streakInfo.current}</div>
                <div className="text-sm text-muted-foreground">วันติดต่อกัน</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Percent className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">{Math.round(totalStats.weeklyCompletion)}%</div>
                <div className="text-sm text-muted-foreground">เฉลี่ยสัปดาห์</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Calendar className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{Math.round(totalStats.monthlyCompletion)}%</div>
                <div className="text-sm text-muted-foreground">เฉลี่ยรายเดือน</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{monthlyStats.length}</div>
                <div className="text-sm text-muted-foreground">เดือนที่ใช้งาน</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Activity className="w-6 h-6 text-chart-1 mx-auto mb-2" />
                <div className="text-2xl font-bold">{totalStats.workoutMinutes}</div>
                <div className="text-sm text-muted-foreground">นาที ออกกำลังกาย</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="w-6 h-6 text-chart-2 mx-auto mb-2" />
                <div className="text-2xl font-bold">{totalStats.englishMinutes}</div>
                <div className="text-sm text-muted-foreground">นาที ภาษาอังกฤษ</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                สถิติรายวัน
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {weeklyStats.map((stat) => (
                  <div key={stat.day} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{stat.dayName}</span>
                        {stat.day === currentDay && <Badge variant="secondary">วันนี้</Badge>}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {stat.completed}/{stat.total} ({Math.round(stat.percentage)}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={stat.percentage} className="flex-1 h-2" />
                      <div className={`w-3 h-3 rounded-full ${getCompletionColor(stat.percentage)}`}></div>
                    </div>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span>ออกกำลังกาย: {stat.workoutCompleted}</span>
                      <span>ภาษาอังกฤษ: {stat.englishCompleted}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                สถิติรายเดือน
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monthlyStats.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">ยังไม่มีข้อมูลรายเดือน เริ่มใช้งานเพื่อดูสถิติ</div>
                ) : (
                  monthlyStats.map((month, index) => (
                    <div key={index} className="space-y-3 p-4 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <h4 className="font-semibold">{month.month}</h4>
                        <Badge variant="outline">{Math.round(month.percentage)}%</Badge>
                      </div>
                      <Progress value={month.percentage} className="h-2" />
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">วันที่ทำครบ:</span>
                          <span className="font-medium ml-2">
                            {month.completedDays}/{month.totalDays}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">เฉลี่ยต่อวัน:</span>
                          <span className="font-medium ml-2">{Math.round(month.averageDaily)} นาที</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-chart-1"></div>
                          <span>ออกกำลังกาย: {month.workoutMinutes} นาที</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-chart-2"></div>
                          <span>ภาษาอังกฤษ: {month.englishMinutes} นาที</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                ความสำเร็จ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">ความต่อเนื่อง</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        streakInfo.current >= 1 ? "bg-green-500/20 border border-green-500/30" : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${streakInfo.current >= 1 ? "text-green-500" : "text-muted-foreground"}`}
                      />
                      <div>
                        <div className="font-medium">เริ่มต้นที่ดี</div>
                        <div className="text-sm text-muted-foreground">ทำงานครบ 1 วัน</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        streakInfo.current >= 3 ? "bg-orange-500/20 border border-orange-500/30" : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${streakInfo.current >= 3 ? "text-orange-500" : "text-muted-foreground"}`}
                      />
                      <div>
                        <div className="font-medium">สร้างนิสัย</div>
                        <div className="text-sm text-muted-foreground">ทำงานครบ 3 วันติดต่อกัน</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        streakInfo.current >= 7 ? "bg-yellow-500/20 border border-yellow-500/30" : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${streakInfo.current >= 7 ? "text-yellow-500" : "text-muted-foreground"}`}
                      />
                      <div>
                        <div className="font-medium">นักสู้ตัวจริง</div>
                        <div className="text-sm text-muted-foreground">ทำงานครบ 1 สัปดาห์</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        totalStats.monthlyCompletion >= 80
                          ? "bg-purple-500/20 border border-purple-500/30"
                          : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${totalStats.monthlyCompletion >= 80 ? "text-purple-500" : "text-muted-foreground"}`}
                      />
                      <div>
                        <div className="font-medium">ผู้ทุ่มเท</div>
                        <div className="text-sm text-muted-foreground">เฉลี่ยรายเดือน 80% ขึ้นไป</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">การทำงาน</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        totalStats.completedTasks >= 10 ? "bg-blue-500/20 border border-blue-500/30" : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${
                          totalStats.completedTasks >= 10 ? "text-blue-500" : "text-muted-foreground"
                        }`}
                      />
                      <div>
                        <div className="font-medium">ผู้ทำงานขยัน</div>
                        <div className="text-sm text-muted-foreground">ทำงานเสร็จแล้ว 10 งาน</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        totalStats.workoutMinutes >= 100 ? "bg-red-500/20 border border-red-500/30" : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${
                          totalStats.workoutMinutes >= 100 ? "text-red-500" : "text-muted-foreground"
                        }`}
                      />
                      <div>
                        <div className="font-medium">นักกีฬา</div>
                        <div className="text-sm text-muted-foreground">ออกกำลังกายแล้ว 100 นาที</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        totalStats.englishMinutes >= 100
                          ? "bg-purple-500/20 border border-purple-500/30"
                          : "bg-muted/50"
                      }`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${
                          totalStats.englishMinutes >= 100 ? "text-purple-500" : "text-muted-foreground"
                        }`}
                      />
                      <div>
                        <div className="font-medium">นักเรียนขยัน</div>
                        <div className="text-sm text-muted-foreground">เรียนภาษาอังกฤษแล้ว 100 นาที</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-accent/50 rounded-lg">
                  <h4 className="font-semibold text-sm mb-3">สถิติรวม</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">งานทั้งหมด</div>
                      <div className="font-semibold">{totalStats.totalTasks}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">งานที่เสร็จ</div>
                      <div className="font-semibold">{totalStats.completedTasks}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Streak ยาวสุด</div>
                      <div className="font-semibold">{streakInfo.longest} วัน</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">เฉลี่ยรายเดือน</div>
                      <div className="font-semibold">{Math.round(totalStats.monthlyCompletion)}%</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
