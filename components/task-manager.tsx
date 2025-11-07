"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, Circle, Plus, Edit, Trash2, Music, Clock } from "lucide-react"
import type { Task } from "@/lib/types"
import { musicPlaylists } from "@/lib/data"

interface TaskManagerProps {
  tasks: Task[]
  currentDay: number
  onTaskToggle: (taskId: string) => void
  onTaskAdd: (task: Omit<Task, "id" | "createdAt">) => void
  onTaskEdit: (taskId: string, updates: Partial<Task>) => void
  onTaskDelete: (taskId: string) => void
  onPlayMusic: (playlist: string) => void
}

export default function TaskManager({
  tasks,
  currentDay,
  onTaskToggle,
  onTaskAdd,
  onTaskEdit,
  onTaskDelete,
  onPlayMusic,
}: TaskManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    category: "custom" as "workout" | "english" | "custom",
    time: "",
    musicPlaylist: "local_assets",
  })

  const todayTasks = tasks.filter((task) => task.day === currentDay)
  const workoutTasks = todayTasks.filter((task) => task.category === "workout")
  const englishTasks = todayTasks.filter((task) => task.category === "english")
  const customTasks = todayTasks.filter((task) => task.category === "custom")

  const isTaskLocked = (task: Task) => {
    if (!task.completed || !task.completedAt) return false
    const startOfWeek = (d: Date) => {
      const date = new Date(d)
      const day = (date.getDay() + 6) % 7 // Monday=0
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - day)
      return date
    }
    const thisWeekStart = startOfWeek(new Date()).getTime()
    const doneWeek = startOfWeek(new Date(task.completedAt)).getTime()
    return Number.isFinite(doneWeek) && doneWeek === thisWeekStart
  }

  const handleAddTask = () => {
    if (!newTask.title.trim()) return

    onTaskAdd({
      ...newTask,
      day: currentDay,
      completed: false,
    })

    setNewTask({
      title: "",
      description: "",
      category: "custom",
      time: "",
      musicPlaylist: "",
    })
    setIsAddDialogOpen(false)
  }

  const handleEditTask = () => {
    if (!editingTask || !editingTask.title.trim()) return

    onTaskEdit(editingTask.id, {
      title: editingTask.title,
      description: editingTask.description,
      time: editingTask.time,
      musicPlaylist: editingTask.musicPlaylist,
    })

    setEditingTask(null)
  }

  const TaskCard = ({ task, categoryColor }: { task: Task; categoryColor: string }) => (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/50 group">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => onTaskToggle(task.id)}
        className="p-0 h-auto"
        disabled={isTaskLocked(task)}
      >
        {task.completed ? (
          <CheckCircle className="w-5 h-5 text-primary" />
        ) : (
          <Circle className="w-5 h-5 text-muted-foreground" />
        )}
      </Button>

      <div className="flex-1">
        <div className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>{task.title}</div>
        {task.description && <div className="text-sm text-muted-foreground">{task.description}</div>}
        <div className="flex gap-2 mt-1">
          {task.time && (
            <Badge variant="outline" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {task.time}
            </Badge>
          )}
          {task.category !== "custom" && (
            <Badge variant="outline" className="text-xs" style={{ borderColor: categoryColor }}>
              {task.category === "workout" ? "ออกกำลังกาย" : "ภาษาอังกฤษ"}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {task.musicPlaylist && (
          <Button size="sm" variant="ghost" onClick={() => onPlayMusic('local_assets')} className="p-2">
            <Music className="w-4 h-4" />
          </Button>
        )}

        <Button size="sm" variant="ghost" onClick={() => setEditingTask(task)} className="p-2">
          <Edit className="w-4 h-4" />
        </Button>

        {task.category === "custom" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onTaskDelete(task.id)}
            className="p-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Workout Tasks */}
      {workoutTasks.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-3 h-3 rounded-full bg-chart-1"></div>
              ออกกำลังกาย
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {workoutTasks.map((task) => (
              <TaskCard key={task.id} task={task} categoryColor="var(--chart-1)" />
            ))}
          </CardContent>
        </Card>
      )}

      {/* English Tasks */}
      {englishTasks.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-3 h-3 rounded-full bg-chart-2"></div>
              ภาษาอังกฤษ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {englishTasks.map((task) => (
              <TaskCard key={task.id} task={task} categoryColor="var(--chart-2)" />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Custom Tasks */}
      {customTasks.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-3 h-3 rounded-full bg-chart-3"></div>
              งานอื่นๆ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {customTasks.map((task) => (
              <TaskCard key={task.id} task={task} categoryColor="var(--chart-3)" />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Add Task Button */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full bg-transparent" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            เพิ่มงานใหม่
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>เพิ่มงานใหม่</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">ชื่องาน</label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="ระบุชื่องาน"
              />
            </div>

            <div>
              <label className="text-sm font-medium">รายละเอียด</label>
              <Textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
              />
            </div>

            <div>
              <label className="text-sm font-medium">หมวดหมู่</label>
              <Select
                value={newTask.category}
                onValueChange={(value: any) => setNewTask({ ...newTask, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="workout">ออกกำลังกาย</SelectItem>
                  <SelectItem value="english">ภาษาอังกฤษ</SelectItem>
                  <SelectItem value="custom">งานอื่นๆ</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">เวลา</label>
              <Input
                type="time"
                value={newTask.time}
                onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium">เพลงประกอบ</label>
              <Select
                value={newTask.musicPlaylist}
                onValueChange={(value) => setNewTask({ ...newTask, musicPlaylist: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกเพลงประกอบ (ไม่บังคับ)" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(musicPlaylists).map((playlist) => (
                    <SelectItem key={playlist} value={playlist}>
                      {playlist}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddTask} className="flex-1">
                เพิ่มงาน
              </Button>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                ยกเลิก
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>แก้ไขงาน</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">ชื่องาน</label>
                <Input
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">รายละเอียด</label>
                <Textarea
                  value={editingTask.description || ""}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">เวลา</label>
                <Input
                  type="time"
                  value={editingTask.time || ""}
                  onChange={(e) => setEditingTask({ ...editingTask, time: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">เพลงประกอบ</label>
                <Select
                  value={editingTask.musicPlaylist || ""}
                  onValueChange={(value) => setEditingTask({ ...editingTask, musicPlaylist: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกเพลงประกอบ (ไม่บังคับ)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(musicPlaylists).map((playlist) => (
                      <SelectItem key={playlist} value={playlist}>
                        {playlist}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleEditTask} className="flex-1">
                  บันทึก
                </Button>
                <Button variant="outline" onClick={() => setEditingTask(null)}>
                  ยกเลิก
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
