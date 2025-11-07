"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Music,
  List,
  Heart,
  ExternalLink,
} from "lucide-react"
import type { MusicSource } from "@/lib/types"
import { musicPlaylists } from "@/lib/data"

interface MusicPlayerProps {
  currentPlaylist?: string
  isPlaying: boolean
  onPlayPause: () => void
  onNext: () => void
  onPrevious: () => void
  onPlaylistChange: (playlist: string) => void
}

export default function MusicPlayer({
  currentPlaylist,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  onPlaylistChange,
}: MusicPlayerProps) {
  const [currentTrack, setCurrentTrack] = useState<MusicSource | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(75)
  const [isMuted, setIsMuted] = useState(false)
  const [isRepeat, setIsRepeat] = useState(false)
  const [isShuffle, setIsShuffle] = useState(false)
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])

  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const chosen = currentPlaylist && musicPlaylists[currentPlaylist] ? currentPlaylist : (musicPlaylists["local_assets"] ? "local_assets" : undefined)
    if (chosen) {
      const playlist = musicPlaylists[chosen]
      if (playlist?.length > 0 && !currentTrack) {
        setCurrentTrack(playlist[0])
      }
    }
  }, [currentPlaylist, currentTrack])

  // Sync native <audio> for local tracks; fallback timer for remote links
  useEffect(() => {
    const audio = audioRef.current
    const effectivePlaylist = currentPlaylist && musicPlaylists[currentPlaylist] ? currentPlaylist : (musicPlaylists["local_assets"] ? "local_assets" : currentPlaylist)
    const isLocal = currentTrack?.type === "local"

    if (!audio) return

    // Set source and initial settings when track changes
    if (isLocal && currentTrack?.url) {
      try {
        audio.src = encodeURI(currentTrack.url)
      } catch {
        audio.src = currentTrack.url
      }
      audio.preload = "metadata"
      audio.muted = isMuted
      audio.volume = Math.max(0, Math.min(1, (isMuted ? 0 : volume) / 100))
      setCurrentTime(0)
    }

    // Control playback
    if (isLocal) {
      if (isPlaying) audio.play().catch(() => {})
      else audio.pause()
    }

    // Wire events
    const onTime = () => setCurrentTime(Math.floor(audio.currentTime || 0))
    const onMeta = () => setDuration(Math.floor(audio.duration || 0))
    const onEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0
        audio.play().catch(() => {})
      } else {
        handleNext()
      }
    }

    if (isLocal) {
      audio.addEventListener("timeupdate", onTime)
      audio.addEventListener("loadedmetadata", onMeta)
      audio.addEventListener("ended", onEnded)
    }

    // Fallback interval for non-local
    let interval: NodeJS.Timeout | undefined
    if (!isLocal && isPlaying && currentTrack) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const newTime = prev + 1
          const maxDur = (currentTrack as any).duration || 180
          if (newTime >= maxDur) {
            handleNext()
            return 0
          }
          return newTime
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
      if (isLocal) {
        audio.removeEventListener("timeupdate", onTime)
        audio.removeEventListener("loadedmetadata", onMeta)
        audio.removeEventListener("ended", onEnded)
      }
    }
  }, [isPlaying, currentTrack, isMuted, volume, isRepeat, currentPlaylist])

  const handleNext = () => {
    if (!currentPlaylist || !currentTrack) return

    const playlist = musicPlaylists[currentPlaylist]
    const currentIndex = playlist.findIndex((track) => track.id === currentTrack.id)

    let nextIndex
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length)
    } else {
      nextIndex = (currentIndex + 1) % playlist.length
    }

    setCurrentTrack(playlist[nextIndex])
    setCurrentTime(0)
    onNext()
  }

  const handlePrevious = () => {
    if (!currentPlaylist || !currentTrack) return

    const playlist = musicPlaylists[currentPlaylist]
    const currentIndex = playlist.findIndex((track) => track.id === currentTrack.id)

    let prevIndex
    if (currentTime > 3) {
      // If more than 3 seconds played, restart current track
      setCurrentTime(0)
      return
    }

    if (isShuffle) {
      prevIndex = Math.floor(Math.random() * playlist.length)
    } else {
      prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1
    }

    setCurrentTrack(playlist[prevIndex])
    setCurrentTime(0)
    onPrevious()
  }

  const handleSeek = (value: number[]) => {
    const target = value[0]
    const isLocal = currentTrack?.type === "local"
    if (isLocal && audioRef.current) {
      audioRef.current.currentTime = target
    }
    setCurrentTime(target)
  }

  const handleVolumeChange = (value: number[]) => {
    const v = value[0]
    setVolume(v)
    setIsMuted(v === 0)
    if (audioRef.current) {
      audioRef.current.muted = v === 0
      audioRef.current.volume = Math.max(0, Math.min(1, v / 100))
    }
  }

  const toggleMute = () => {
    const next = !isMuted
    setIsMuted(next)
    if (audioRef.current) {
      audioRef.current.muted = next
      if (!next) audioRef.current.volume = Math.max(0, Math.min(1, volume / 100))
    }
  }

  const toggleFavorite = (trackId: string) => {
    setFavorites((prev) => (prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]))
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const openExternalLink = (url: string) => {
    window.open(url, "_blank")
  }

  if (!currentTrack) {
    return (
      <Card className="mb-6">
        <CardContent className="p-6 text-center">
          <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">เลือกเพลงจากงานเพื่อเริ่มเล่น</p>
        </CardContent>
      </Card>
    )
  }

  const trackDuration = currentTrack?.type === "local" ? (duration || 0) : ((currentTrack as any).duration || 180)

  return (
    <div className="space-y-4">
      {/* Main Player */}
      <Card className="music-visualizer">
        <CardContent className="p-6">
          {/* Hidden native audio for local files */}
          <audio ref={audioRef} hidden />
          <div className="space-y-4">
            {/* Track Info */}
            <div className="text-center">
              <h3 className="font-semibold text-white text-lg">{currentTrack.title}</h3>
              <p className="text-white/80">{currentTrack.artist}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">
                  {currentTrack.type}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {currentTrack.category === "workout"
                    ? "ออกกำลังกาย"
                    : currentTrack.category === "english"
                      ? "ภาษาอังกฤษ"
                      : "โฟกัส"}
                </Badge>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <Slider
                value={[currentTime]}
                max={trackDuration}
                step={1}
                onValueChange={handleSeek}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-white/80">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(trackDuration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsShuffle(!isShuffle)}
                className={`text-white hover:bg-white/20 ${isShuffle ? "text-primary" : ""}`}
              >
                <Shuffle className="w-4 h-4" />
              </Button>

              <Button size="sm" variant="ghost" onClick={handlePrevious} className="text-white hover:bg-white/20">
                <SkipBack className="w-5 h-5" />
              </Button>

              <Button
                size="lg"
                variant="ghost"
                onClick={onPlayPause}
                className="text-white hover:bg-white/20 w-12 h-12 rounded-full bg-white/20"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </Button>

              <Button size="sm" variant="ghost" onClick={handleNext} className="text-white hover:bg-white/20">
                <SkipForward className="w-5 h-5" />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsRepeat(!isRepeat)}
                className={`text-white hover:bg-white/20 ${isRepeat ? "text-primary" : ""}`}
              >
                <Repeat className="w-4 h-4" />
              </Button>
            </div>

            {/* Secondary Controls */}
            <div className="flex items-center justify-between">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleFavorite(currentTrack.id)}
                className={`text-white hover:bg-white/20 ${favorites.includes(currentTrack.id) ? "text-red-400" : ""}`}
              >
                <Heart className="w-4 h-4" />
              </Button>

              <div className="flex items-center gap-2 flex-1 max-w-32">
                <Button size="sm" variant="ghost" onClick={toggleMute} className="text-white hover:bg-white/20">
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                <Slider
                  value={[isMuted ? 0 : volume]}
                  max={100}
                  step={1}
                  onValueChange={handleVolumeChange}
                  className="flex-1"
                />
              </div>

              <div className="flex gap-1">
                {currentTrack.type !== "local" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openExternalLink((currentTrack as any).url)}
                    className="text-white hover:bg-white/20"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                )}

                <Dialog open={isPlaylistOpen} onOpenChange={setIsPlaylistOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-white hover:bg-white/20">
                      <List className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Playlist: {currentPlaylist}</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="h-80">
                      <div className="space-y-2">
                        {currentPlaylist &&
                          musicPlaylists[currentPlaylist]?.map((track) => (
                            <div
                              key={track.id}
                              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                                currentTrack.id === track.id ? "bg-primary/20" : "hover:bg-accent"
                              }`}
                              onClick={() => {
                                setCurrentTrack(track)
                                setCurrentTime(0)
                              }}
                            >
                              <div className="flex-1">
                                <div className="font-medium">{track.title}</div>
                                <div className="text-sm text-muted-foreground">{track.artist}</div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Badge variant="outline" className="text-xs">
                                  {track.type}
                                </Badge>
                                {favorites.includes(track.id) && <Heart className="w-4 h-4 text-red-400" />}
                              </div>
                            </div>
                          ))}
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Playlist Selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">เลือก Playlist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(musicPlaylists).map((playlistName) => (
              <Button
                key={playlistName}
                variant={currentPlaylist === playlistName ? "default" : "outline"}
                size="sm"
                onClick={() => onPlaylistChange(playlistName)}
                className="text-xs"
              >
                {playlistName}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
