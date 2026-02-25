"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Mic,
  MicOff,
  Headphones,
  Settings,
  Volume2,
  VolumeX,
  Phone,
  PhoneOff,
  UserPlus,
  MoreVertical,
  Wifi,
  WifiOff,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Participant {
  id: string
  name: string
  avatar: string
  speaking: boolean
  muted: boolean
  deafened: boolean
  connected: boolean
  connectionQuality: "excellent" | "good" | "poor"
  volume: number
}

interface VoiceChatPanelProps {
  isCollapsed?: boolean
  onToggleCollapse?: () => void
}

export function VoiceChatPanel({ isCollapsed, onToggleCollapse }: VoiceChatPanelProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [isDeafened, setIsDeafened] = useState(false)
  const [isConnected, setIsConnected] = useState(true)
  const [masterVolume, setMasterVolume] = useState([75])
  const [micVolume, setMicVolume] = useState([80])

  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: "alex",
      name: "Alex",
      avatar: "/diverse-group.png",
      speaking: true,
      muted: false,
      deafened: false,
      connected: true,
      connectionQuality: "excellent",
      volume: 85,
    },
    {
      id: "sam",
      name: "Sam",
      avatar: "/diverse-group.png",
      speaking: false,
      muted: false,
      deafened: false,
      connected: true,
      connectionQuality: "good",
      volume: 70,
    },
    {
      id: "jordan",
      name: "Jordan",
      avatar: "/diverse-group.png",
      speaking: false,
      muted: true,
      deafened: false,
      connected: true,
      connectionQuality: "poor",
      volume: 90,
    },
    {
      id: "casey",
      name: "Casey",
      avatar: "/diverse-group.png",
      speaking: false,
      muted: false,
      deafened: false,
      connected: false,
      connectionQuality: "poor",
      volume: 60,
    },
  ])

  // Simulate voice activity
  useEffect(() => {
    const interval = setInterval(() => {
      setParticipants((prev) =>
        prev.map((p) => ({
          ...p,
          speaking: Math.random() > 0.8 && p.connected && !p.muted,
        })),
      )
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const handleToggleMute = () => {
    setIsMuted(!isMuted)
    if (isDeafened) setIsDeafened(false) // Undeafen when unmuting
  }

  const handleToggleDeafen = () => {
    setIsDeafened(!isDeafened)
    if (!isDeafened) setIsMuted(true) // Mute when deafening
  }

  const handleDisconnect = () => {
    setIsConnected(!isConnected)
  }

  const getConnectionIcon = (quality: string) => {
    switch (quality) {
      case "excellent":
        return <Wifi className="h-3 w-3 text-green-500/80" />
      case "good":
        return <Wifi className="h-3 w-3 text-yellow-500" />
      case "poor":
        return <Wifi className="h-3 w-3 text-red-500" />
      default:
        return <WifiOff className="h-3 w-3 text-muted-foreground" />
    }
  }

  const connectedParticipants = participants.filter((p) => p.connected)
  const speakingCount = connectedParticipants.filter((p) => p.speaking).length

  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteInput, setInviteInput] = useState("")
  const [inviteList, setInviteList] = useState<string[]>([])

  const handleAddInvite = () => {
    if (inviteInput.trim() && !inviteList.includes(inviteInput.trim())) {
      setInviteList([...inviteList, inviteInput.trim()])
      setInviteInput("")
    }
  }

  const handleRemoveInvite = (invite: string) => {
    setInviteList(inviteList.filter((i) => i !== invite))
  }

  const handleSendInvites = () => {
    // Handle sending invites logic here
    console.log("Sending invites to:", inviteList)
    setInviteList([])
    setShowInviteModal(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddInvite()
    }
  }

  if (isCollapsed) {
    return (
      <div className="w-12 border-l border-border bg-sidebar flex flex-col h-full items-center py-4">
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="mb-4 transition-transform duration-200 hover:scale-110"
          >
            <ChevronLeft className="h-4 w-4 transition-transform duration-200" />
          </Button>
        )}

        <div className="flex flex-col gap-2 mb-4">
          <Button
            variant={isDeafened ? "destructive" : "ghost"}
            size="sm"
            onClick={handleToggleDeafen}
            className="h-8 w-8 p-0 group hover:bg-green-500"
            disabled={!isConnected}
          >
            {isDeafened ? (
              <VolumeX className="h-4 w-4 group-hover:text-white" />
            ) : (
              <Headphones className="h-4 w-4 group-hover:text-white" />
            )}
          </Button>

          <Button
            variant={isMuted ? "destructive" : "ghost"}
            size="sm"
            onClick={handleToggleMute}
            className="h-8 w-8 p-0 group hover:bg-green-500"
            disabled={!isConnected}
          >
            {isMuted ? (
              <MicOff className="h-4 w-4 group-hover:text-white" />
            ) : (
              <Mic className="h-4 w-4 group-hover:text-white" />
            )}
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {connectedParticipants.slice(0, 4).map((participant) => (
            <Avatar key={participant.id} className="h-8 w-8">
              <AvatarImage src={participant.avatar || "/placeholder.svg"} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {participant.name[0]}
              </AvatarFallback>
            </Avatar>
          ))}
          {connectedParticipants.length > 4 && (
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
              <span className="text-xs font-medium">+{connectedParticipants.length - 4}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="w-80 border-l border-border bg-sidebar flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-sans font-semibold text-sidebar-foreground">Voice Chat</h3>
              <Badge variant="secondary" className="bg-secondary/20 text-secondary text-xs">
                {connectedParticipants.length} online
              </Badge>
            </div>
            <div className="flex items-center">
              {onToggleCollapse && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggleCollapse}
                  className="p-1 transition-transform duration-200 hover:scale-110"
                >
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-200" />
                </Button>
              )}
            </div>
          </div>

          {/* Connection Status */}
          {isConnected ? (
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 bg-green-400 rounded-full" />
              <span className="font-serif text-xs text-sidebar-foreground">Connected</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 bg-red-500 rounded-full" />
              <span className="font-serif text-xs text-muted-foreground">Disconnected</span>
            </div>
          )}

          {/* Audio Controls */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                variant={isDeafened ? "destructive" : "outline"}
                size="sm"
                onClick={handleToggleDeafen}
                className="flex-1 group"
                disabled={!isConnected}
              >
                {isDeafened ? (
                  <VolumeX className="h-4 w-4 mr-2 group-hover:text-white" />
                ) : (
                  <Headphones className="h-4 w-4 mr-2 group-hover:text-white" />
                )}
                {isDeafened ? "Deaf" : "Audio"}
              </Button>

              <Button
                variant={isMuted ? "destructive" : "default"}
                size="sm"
                onClick={handleToggleMute}
                className="flex-1 group"
                disabled={!isConnected}
              >
                {isMuted ? (
                  <MicOff className="h-4 w-4 mr-2 group-hover:text-white" />
                ) : (
                  <Mic className="h-4 w-4 mr-2 group-hover:text-white" />
                )}
                {isMuted ? "Muted" : "Mic"}
              </Button>
            </div>

            <Button
              variant={isConnected ? "destructive" : "default"}
              size="sm"
              onClick={handleDisconnect}
              className="w-full"
            >
              {isConnected ? <PhoneOff className="h-4 w-4 mr-2" /> : <Phone className="h-4 w-4 mr-2" />}
              {isConnected ? "Disconnect" : "Connect"}
            </Button>
          </div>
        </div>

        {/* Volume Controls */}
        {isConnected && (
          <div className="p-4 border-b border-sidebar-border space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif text-xs text-sidebar-foreground">Master Volume</span>
                <span className="font-mono text-xs text-muted-foreground">{masterVolume[0]}%</span>
              </div>
              <Slider value={masterVolume} onValueChange={setMasterVolume} max={100} step={1} className="w-full" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif text-xs text-sidebar-foreground">Mic Sensitivity</span>
                <span className="font-mono text-xs text-muted-foreground">{micVolume[0]}%</span>
              </div>
              <Slider value={micVolume} onValueChange={setMicVolume} max={100} step={1} className="w-full" />
            </div>
          </div>
        )}

        {/* Participants List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <div className="space-y-3">
              {participants.map((participant) => (
                <div key={participant.id} className="group">
                  <Card
                    className={cn(
                      "p-3 transition-all",
                      participant.speaking && "ring-1 ring-green-400/30 bg-green-50/50 dark:bg-green-950/20",
                      !participant.connected && "opacity-50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                            {participant.name[0]}
                          </AvatarFallback>
                        </Avatar>

                        {/* Speaking indicator */}
                        {participant.speaking && participant.connected && (
                          <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500/80 rounded-full flex items-center justify-center">
                            <div className="h-2 w-2 bg-white rounded-full animate-pulse" />
                          </div>
                        )}

                        {/* Muted indicator */}
                        {participant.muted && (
                          <div className="absolute -top-1 -right-1 h-4 w-4 bg-destructive rounded-full flex items-center justify-center">
                            <MicOff className="h-2 w-2 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "font-sans text-sm font-medium truncate",
                              participant.connected ? "text-sidebar-foreground" : "text-muted-foreground",
                            )}
                          >
                            {participant.name}
                          </span>
                          {getConnectionIcon(participant.connected ? participant.connectionQuality : "poor")}
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          {participant.connected ? (
                            <>
                              {participant.speaking && (
                                <Badge variant="secondary" className="text-xs px-1 py-0">
                                  Speaking
                                </Badge>
                              )}
                              {participant.muted && (
                                <Badge variant="outline" className="text-xs px-1 py-0">
                                  Muted
                                </Badge>
                              )}
                              {participant.deafened && (
                                <Badge variant="destructive" className="text-xs px-1 py-0">
                                  Deafened
                                </Badge>
                              )}
                            </>
                          ) : (
                            <Badge variant="outline" className="text-xs px-1 py-0">
                              Disconnected
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Participant volume control */}
                      {participant.connected && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Volume2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full bg-transparent"
            onClick={() => setShowInviteModal(true)}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Invite People
          </Button>

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="flex-1">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" className="flex-1">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite People to Voice Chat</DialogTitle>
            <DialogDescription>
              Enter usernames or email addresses to invite people to this voice chat.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-input">Username or Email</Label>
              <div className="flex gap-2">
                <Input
                  id="invite-input"
                  placeholder="Enter username or email..."
                  value={inviteInput}
                  onChange={(e) => setInviteInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button onClick={handleAddInvite} size="sm" disabled={!inviteInput.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {inviteList.length > 0 && (
              <div className="space-y-2">
                <Label>People to invite:</Label>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {inviteList.map((invite, index) => (
                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                      <span className="text-sm">{invite}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveInvite(invite)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendInvites} disabled={inviteList.length === 0}>
              Send Invites ({inviteList.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
