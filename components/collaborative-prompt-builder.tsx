"use client"

import type React from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import {
  Send,
  Brain,
  GripVertical,
  Clock,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  GitBranch,
  X,
  Copy,
  Timer,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  author: {
    name: string
    avatar: string
    color: string
  }
  content: string
  timestamp: Date
  isPromptContribution: boolean
  readyToSend: boolean
}

interface PromptSegment {
  id: string
  content: string
  author: {
    name: string
    avatar: string
    color: string
  }
  order: number
  yupVotes: string[] // user IDs who voted yup
  nopeVotes: string[] // user IDs who voted nope
}

interface ThreadItem {
  id: string
  type: "prompt" | "response" | "message"
  content: string
  timestamp: Date
  author?: {
    name: string
    avatar: string
    color: string
  }
}

export function CollaborativePromptBuilder() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      author: { name: "Alex", avatar: "/diverse-group.png", color: "bg-primary" },
      content: "Let's build a prompt for generating creative marketing copy",
      timestamp: new Date(Date.now() - 300000),
      isPromptContribution: true,
      readyToSend: true,
    },
    {
      id: "2",
      author: { name: "Sam", avatar: "/diverse-group.png", color: "bg-secondary" },
      content: "Great idea! Should we focus on a specific industry?",
      timestamp: new Date(Date.now() - 240000),
      isPromptContribution: false,
      readyToSend: false,
    },
    {
      id: "3",
      author: { name: "Jordan", avatar: "/diverse-group.png", color: "bg-accent" },
      content: "How about tech startups? Include tone: professional but approachable",
      timestamp: new Date(Date.now() - 180000),
      isPromptContribution: true,
      readyToSend: false,
    },
  ])

  const [promptQueue, setPromptQueue] = useState<PromptSegment[]>([
    {
      id: "p1",
      content: "Generate creative marketing copy for tech startups",
      author: { name: "Alex", avatar: "/diverse-group.png", color: "bg-primary" },
      order: 1,
      yupVotes: ["alex"],
      nopeVotes: [],
    },
    {
      id: "p2",
      content: "Tone: professional but approachable, innovative",
      author: { name: "Jordan", avatar: "/diverse-group.png", color: "bg-accent" },
      order: 2,
      yupVotes: ["jordan"],
      nopeVotes: ["sam"],
    },
  ])

  const [threadItems, setThreadItems] = useState<ThreadItem[]>([])

  const [newMessage, setNewMessage] = useState("")
  const [isPromptContribution, setIsPromptContribution] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showForkOption, setShowForkOption] = useState(false)
  const [showForkModal, setShowForkModal] = useState(false)
  const [isForkingInProgress, setIsForkingInProgress] = useState(false)
  const [forkComplete, setForkComplete] = useState(false)
  const [keepHistory, setKeepHistory] = useState(true)
  const [waitTime, setWaitTime] = useState("1 minute")
  const [customWaitTime, setCustomWaitTime] = useState("")
  const [selectedText, setSelectedText] = useState("")
  const [clipPosition, setClipPosition] = useState({ x: 0, y: 0 })
  const [showClipButton, setShowClipButton] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [selectedModel, setSelectedModel] = useState("chatgpt-4o")
  const [timerMinutes, setTimerMinutes] = useState([5])
  const [timerActive, setTimerActive] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [showTimerDropdown, setShowTimerDropdown] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const timerDropdownRef = useRef<HTMLDivElement>(null)

  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverItem, setDragOverItem] = useState<string | null>(null)
  const [dragOverPosition, setDragOverPosition] = useState<"top" | "bottom" | null>(null)
  const [touchStartY, setTouchStartY] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const [showForkOptionsModal, setShowForkOptionsModal] = useState(false)
  const [forkReason, setForkReason] = useState("")
  const [forkDirection, setForkDirection] = useState("")
  const [showJoinFork, setShowJoinFork] = useState(false)

  const currentUser = { id: "current", name: "You", avatar: "/diverse-group.png", color: "bg-primary" }
  const totalUsers = 3
  const sendThreshold = Math.ceil(totalUsers * 0.6) // 60% threshold

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    const handleTextSelection = () => {
      const selection = window.getSelection()
      if (selection && selection.toString().trim().length > 0) {
        const range = selection.getRangeAt(0)
        const container = range.commonAncestorContainer
        const promptQueueElement = document.querySelector("[data-prompt-queue-output]")

        // Check if the selection is within the prompt queue AI output area
        let isInPromptQueue = false
        let currentElement = container.nodeType === Node.TEXT_NODE ? container.parentElement : (container as Element)

        while (currentElement && currentElement !== document.body) {
          if (currentElement.hasAttribute && currentElement.hasAttribute("data-prompt-queue-output")) {
            isInPromptQueue = true
            break
          }
          currentElement = currentElement.parentElement
        }

        if (isInPromptQueue) {
          const rect = range.getBoundingClientRect()
          setSelectedText(selection.toString())
          setClipPosition({ x: rect.right + 10, y: rect.top })
          setShowClipButton(true)
        } else {
          setShowClipButton(false)
          setSelectedText("")
        }
      } else {
        setShowClipButton(false)
        setSelectedText("")
      }
    }

    document.addEventListener("mouseup", handleTextSelection)
    document.addEventListener("keyup", handleTextSelection)

    return () => {
      document.removeEventListener("mouseup", handleTextSelection)
      document.removeEventListener("keyup", handleTextSelection)
    }
  }, [])

  useEffect(() => {
    if (timerActive && timeRemaining >= 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => prev - 1)
      }, 1000)
    } else if (timerActive && timeRemaining < 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => prev - 1)
      }, 1000)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [timerActive, timeRemaining])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (timerDropdownRef.current && !timerDropdownRef.current.contains(event.target as Node)) {
        setShowTimerDropdown(false)
      }
    }

    if (showTimerDropdown) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showTimerDropdown])

  const handleSendMessage = () => {
    if (!newMessage.trim()) return

    console.log("[v0] handleSendMessage called with isPromptContribution:", isPromptContribution)

    const message: ChatMessage = {
      id: Date.now().toString(),
      author: currentUser,
      content: newMessage,
      timestamp: new Date(),
      isPromptContribution,
      readyToSend: false,
    }

    if (showForkOption && isPromptContribution) {
      // Add prompt contribution as a thread item after the Fork Conversation button
      const threadMessage: ThreadItem = {
        id: `message-${Date.now()}`,
        type: "message",
        content: newMessage,
        timestamp: new Date(),
        author: currentUser,
      }
      setThreadItems((prev) => [...prev, threadMessage])
    } else if (showForkOption && !isPromptContribution) {
      // Add regular message as a thread item after the Fork Conversation button
      const threadMessage: ThreadItem = {
        id: `message-${Date.now()}`,
        type: "message",
        content: newMessage,
        timestamp: new Date(),
        author: currentUser,
      }
      setThreadItems((prev) => [...prev, threadMessage])
    } else {
      setMessages((prev) => [...prev, message])
    }

    if (isPromptContribution) {
      console.log("[v0] Adding to prompt queue")
      const segment: PromptSegment = {
        id: Date.now().toString(),
        content: newMessage,
        author: currentUser,
        order: promptQueue.length + threadItems.length + 1,
        yupVotes: [],
        nopeVotes: [],
      }
      setPromptQueue((prev) => [...prev, segment])
    } else {
      console.log("[v0] NOT adding to prompt queue")
    }

    setNewMessage("")
    setIsPromptContribution(false)
  }

  const handleVoteYup = (segmentId: string) => {
    setPromptQueue((prev) =>
      prev.map((segment) => {
        if (segment.id === segmentId) {
          const hasYupVoted = segment.yupVotes.includes(currentUser.id)
          const hasNopeVoted = segment.nopeVotes.includes(currentUser.id)

          return {
            ...segment,
            yupVotes: hasYupVoted
              ? segment.yupVotes.filter((id) => id !== currentUser.id)
              : [...segment.yupVotes.filter((id) => id !== currentUser.id), currentUser.id],
            nopeVotes: hasYupVoted ? segment.nopeVotes : segment.nopeVotes.filter((id) => id !== currentUser.id),
          }
        }
        return segment
      }),
    )
  }

  const handleVoteNope = (segmentId: string) => {
    setPromptQueue((prev) =>
      prev.map((segment) => {
        if (segment.id === segmentId) {
          const hasYupVoted = segment.yupVotes.includes(currentUser.id)
          const hasNopeVoted = segment.nopeVotes.includes(currentUser.id)

          return {
            ...segment,
            yupVotes: hasNopeVoted ? segment.yupVotes : segment.yupVotes.filter((id) => id !== currentUser.id),
            nopeVotes: hasNopeVoted
              ? segment.nopeVotes.filter((id) => id !== currentUser.id)
              : [...segment.nopeVotes.filter((id) => id !== currentUser.id), currentUser.id],
          }
        }
        return segment
      }),
    )
  }

  const handleDeleteSegment = (segmentId: string) => {
    setPromptQueue((prev) => prev.filter((segment) => segment.id !== segmentId))
  }

  const handleGenerateAI = async () => {
    const readySegments = promptQueue.filter((segment) => segment.yupVotes.length >= sendThreshold)
    if (readySegments.length === 0) return

    setIsGenerating(true)
    const combinedPrompt = readySegments
      .sort((a, b) => a.order - b.order)
      .map((s) => s.content)
      .join(". ")

    const promptItem: ThreadItem = {
      id: `prompt-${Date.now()}`,
      type: "prompt",
      content: combinedPrompt,
      timestamp: new Date(),
    }
    setThreadItems((prev) => [...prev, promptItem])

    // Remove only the segments that were sent
    setPromptQueue((prev) => prev.filter((segment) => segment.yupVotes.length < sendThreshold))

    setTimeout(() => {
      const responseItem: ThreadItem = {
        id: `response-${Date.now()}`,
        type: "response",
        content: `Here's creative marketing copy for tech startups:

"Revolutionize Your Industry with Innovation That Matters"

At [Startup Name], we don't just build technology – we craft solutions that transform how businesses connect with their customers. Our cutting-edge platform combines intuitive design with powerful functionality, delivering results that speak for themselves.

Ready to disrupt the status quo? Join the innovators who are already reshaping tomorrow, today.`,
        timestamp: new Date(),
      }
      setThreadItems((prev) => [...prev, responseItem])
      setIsGenerating(false)
      setShowForkOption(true)

      setTimeout(() => {
        threadRef.current?.scrollTo({
          top: threadRef.current.scrollHeight,
          behavior: "smooth",
        })
      }, 100)
    }, 2000)
  }

  const handleForkConversation = () => {
    setShowForkOptionsModal(true)
  }

  const handleConfirmFork = () => {
    setShowForkOptionsModal(false)
    setShowForkModal(true)
    setIsForkingInProgress(true)
    setForkComplete(false)

    // Show progress for 2 seconds
    setTimeout(() => {
      setIsForkingInProgress(false)
      setForkComplete(true)

      // Show success for 1 second, then complete the fork
      setTimeout(() => {
        completeFork()
      }, 1000)
    }, 2000)
  }

  const completeFork = () => {
    if (keepHistory) {
      // Keep prompt queue history but clear chat messages
      setMessages([])
    } else {
      // Clear all history
      setMessages([])
      setPromptQueue([])
      setThreadItems([])
      setShowForkOption(false)
    }

    // Show Join Fork button for other users
    setShowJoinFork(true)

    // Reset modal states and form data
    setShowForkModal(false)
    setIsForkingInProgress(false)
    setForkComplete(false)
    setKeepHistory(true) // Reset to default checked state
    setForkReason("")
    setForkDirection("")
  }

  const handleClipText = () => {
    navigator.clipboard.writeText(selectedText)
    setShowClipButton(false)
    window.getSelection()?.removeAllRanges()
  }

  const handleStartTimer = (minutes: number) => {
    setTimerMinutes([minutes])
    setTimeRemaining(minutes * 60)
    setTimerActive(true)
    setShowTimerDropdown(false)
    // Scroll to top when timer starts
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleStopTimer = () => {
    setTimerActive(false)
    setTimeRemaining(0)
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const formatTime = (seconds: number) => {
    const isNegative = seconds < 0
    const absSeconds = Math.abs(seconds)
    const mins = Math.floor(absSeconds / 60)
    const secs = absSeconds % 60
    return `${isNegative ? "-" : ""}${mins}:${secs.toString().padStart(2, "0")}`
  }

  const canGenerate = promptQueue.some((segment) => segment.yupVotes.length >= sendThreshold)

  const handleTextareaResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }

  useEffect(() => {
    handleTextareaResize()
  }, [newMessage])

  const handleDragStart = (e: React.DragEvent, segmentId: string) => {
    console.log("[v0] Drag start:", segmentId)
    setDraggedItem(segmentId)
    e.dataTransfer.effectAllowed = "move"

    const draggedElement = e.currentTarget.closest(".prompt-card") as HTMLElement
    if (draggedElement) {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const rect = draggedElement.getBoundingClientRect()

      canvas.width = rect.width
      canvas.height = rect.height

      // Set drag image with offset
      e.dataTransfer.setDragImage(canvas, rect.width / 2, rect.height / 2)
    }
  }

  const handleTouchStart = (e: React.TouchEvent, segmentId: string) => {
    const touch = e.touches[0]
    setTouchStartY(touch.clientY)
    setDraggedItem(segmentId)
    setIsDragging(false)

    // Prevent scrolling during potential drag
    e.preventDefault()
  }

  const handleTouchMove = (e: React.TouchEvent, segmentId: string) => {
    if (!touchStartY || !draggedItem) return

    const touch = e.touches[0]
    const deltaY = Math.abs(touch.clientY - touchStartY)

    // Start dragging if moved more than 10px
    if (deltaY > 10 && !isDragging) {
      setIsDragging(true)
    }

    if (isDragging) {
      // Prevent scrolling during drag
      e.preventDefault()

      // Find element under touch point
      const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY)
      const cardBelow = elementBelow?.closest(".prompt-card")

      if (cardBelow && cardBelow !== e.currentTarget.closest(".prompt-card")) {
        const targetId = cardBelow.getAttribute("data-segment-id")
        if (targetId && targetId !== segmentId) {
          const rect = cardBelow.getBoundingClientRect()
          const midpoint = rect.top + rect.height / 2
          const position = touch.clientY < midpoint ? "top" : "bottom"

          setDragOverItem(targetId)
          setDragOverPosition(position)
        }
      } else {
        setDragOverItem(null)
        setDragOverPosition(null)
      }
    }
  }

  const handleTouchEnd = (e: React.TouchEvent, segmentId: string) => {
    if (isDragging && dragOverItem && draggedItem) {
      // Perform the drop operation
      handleDropLogic(draggedItem, dragOverItem)
    }

    // Reset touch drag state
    setTouchStartY(null)
    setIsDragging(false)
    setDraggedItem(null)
    setDragOverItem(null)
    setDragOverPosition(null)
  }

  const handleDropLogic = (draggedId: string, targetId: string) => {
    if (!draggedId || draggedId === targetId) return

    setPromptQueue((prev) => {
      const draggedIndex = prev.findIndex((item) => item.id === draggedId)
      const targetIndex = prev.findIndex((item) => item.id === targetId)

      if (draggedIndex === -1 || targetIndex === -1) return prev

      const newQueue = [...prev]
      const [draggedSegment] = newQueue.splice(draggedIndex, 1)

      let insertIndex = targetIndex
      if (dragOverPosition === "bottom") {
        insertIndex = draggedIndex < targetIndex ? targetIndex : targetIndex + 1
      } else {
        insertIndex = draggedIndex < targetIndex ? targetIndex - 1 : targetIndex
      }

      newQueue.splice(Math.max(0, insertIndex), 0, draggedSegment)

      // Update order numbers
      return newQueue.map((segment, index) => ({
        ...segment,
        order: index + 1,
      }))
    })
  }

  const handleDragOver = (e: React.DragEvent, segmentId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"

    if (draggedItem === segmentId) return

    const rect = e.currentTarget.getBoundingClientRect()
    const midpoint = rect.top + rect.height / 2
    const position = e.clientY < midpoint ? "top" : "bottom"

    setDragOverItem(segmentId)
    setDragOverPosition(position)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      setDragOverItem(null)
      setDragOverPosition(null)
    }
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    console.log("[v0] Drop:", draggedItem, "onto", targetId)

    if (!draggedItem) return

    handleDropLogic(draggedItem, targetId)

    setDraggedItem(null)
    setDragOverItem(null)
    setDragOverPosition(null)
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverItem(null)
    setDragOverPosition(null)
  }

  return (
    <div className="h-full flex gap-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 pt-0 pb-3 border-b border-border flex-shrink-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-sans font-semibold text-lg">Chit Chat</h3>
              <div className="relative flex items-center gap-2">
                {timerActive && (
                  <span className={cn("text-sm font-mono", timeRemaining < 0 ? "text-red-500" : "text-foreground")}>
                    {formatTime(timeRemaining)}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTimerDropdown(!showTimerDropdown)}
                  className="h-8 w-8 p-0"
                  title="Chat Time Goal"
                >
                  <Timer className="h-4 w-4" />
                </Button>

                {showTimerDropdown && (
                  <div
                    ref={timerDropdownRef}
                    className="absolute right-0 top-10 bg-popover border border-border rounded-md shadow-lg p-2 z-50 min-w-[200px]"
                  >
                    <div className="space-y-2">
                      <p className="font-sans text-sm font-medium text-muted-foreground">Chat Time Goal</p>
                      <div className="grid grid-cols-2 gap-1">
                        {[3, 5, 10, 20].map((minutes) => (
                          <Button
                            key={minutes}
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartTimer(minutes)}
                            className="h-8 text-xs"
                          >
                            {minutes}m
                          </Button>
                        ))}
                      </div>
                      {timerActive && (
                        <div className="pt-2 border-t">
                          <div className="flex items-center justify-center">
                            <Button variant="ghost" size="sm" onClick={handleStopTimer} className="h-6 px-2 text-xs">
                              Stop Timer
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <p className="font-serif text-sm text-muted-foreground mb-0">Discuss and contribute to the shared prompt</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="flex gap-3">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarImage src={message.author.avatar || "/placeholder.svg"} />
                  <AvatarFallback className={cn(message.author.color, "text-white text-xs")}>
                    {message.author.name[0]}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-sans font-medium text-sm">{message.author.name}</span>
                    <span className="font-serif text-xs text-muted-foreground">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                    {message.isPromptContribution && (
                      <Badge
                        variant="secondary"
                        className="text-xs bg-green-100/50 text-green-600/80 border-green-200/50 dark:bg-green-900/10 dark:text-green-400/70 dark:border-green-800/30"
                      >
                        Prompt
                      </Badge>
                    )}
                  </div>

                  <div
                    className={cn(
                      "p-3 rounded-lg font-serif text-sm",
                      message.isPromptContribution
                        ? "ring-1 ring-green-400/30 bg-green-50/50 dark:bg-green-950/10"
                        : "bg-muted",
                    )}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-border flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <Checkbox
                id="prompt-contribution"
                checked={isPromptContribution}
                onCheckedChange={setIsPromptContribution}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary border-2 border-primary/60"
              />
              <label
                htmlFor="prompt-contribution"
                className="font-sans text-sm font-bold text-foreground cursor-pointer"
              >
                Add to Prompt Queue
              </label>
              <span className="font-serif text-xs text-muted-foreground/70">Shift + ↵</span>
            </div>

            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                placeholder="Chat and prompt here.."
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value)
                  handleTextareaResize()
                }}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && e.shiftKey) {
                    e.preventDefault()
                    console.log("[v0] Shift+Enter pressed, setting isPromptContribution to true")
                    setIsPromptContribution(true)
                    const message: ChatMessage = {
                      id: Date.now().toString(),
                      author: currentUser,
                      content: newMessage,
                      timestamp: new Date(),
                      isPromptContribution: true,
                      readyToSend: false,
                    }

                    setMessages((prev) => [...prev, message])

                    const segment: PromptSegment = {
                      id: Date.now().toString(),
                      content: newMessage,
                      author: currentUser,
                      order: promptQueue.length + threadItems.length + 1,
                      yupVotes: [],
                      nopeVotes: [],
                    }
                    setPromptQueue((prev) => [...prev, segment])

                    setNewMessage("")
                    setIsPromptContribution(false)
                  } else if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                }}
                className="font-serif resize-none min-h-[40px] max-h-[120px] overflow-y-auto"
                rows={1}
              />
              <Button
                onClick={() => {
                  handleSendMessage()
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
                size="icon"
                className="self-end"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 pt-1 pb-3 border-b border-border flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-sans font-semibold text-lg">Prompt Queue</h3>
                <p className="font-serif text-sm text-muted-foreground">{sendThreshold} "yup-votes" needed to send</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    handleGenerateAI()
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  disabled={!canGenerate || isGenerating}
                  className={cn(
                    "bg-primary hover:bg-primary/90",
                    !canGenerate && !isGenerating && "opacity-50 cursor-not-allowed",
                  )}
                >
                  {isGenerating ? <Clock className="h-4 w-4 mr-1 animate-spin" /> : null}
                  {isGenerating ? "Generating..." : "Send"}
                </Button>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="w-16 h-10 border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 group">
                    <Brain className="h-4 w-4 group-hover:text-white" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chatgpt-5">ChatGPT-5</SelectItem>
                    <SelectItem value="chatgpt-4o">ChatGPT 4o</SelectItem>
                    <SelectItem value="claude-3">Claude 3</SelectItem>
                    <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={threadRef}>
            {promptQueue.map((segment, index) => (
              <div key={segment.id} className="group relative">
                {dragOverItem === segment.id && dragOverPosition === "top" && (
                  <div className="absolute -top-1 left-0 right-0 h-0.5 bg-blue-500 rounded-full z-20" />
                )}

                <Card
                  className={cn(
                    "prompt-card p-3 transition-all duration-200 relative",
                    segment.yupVotes.length >= sendThreshold &&
                      "ring-1 ring-green-400/30 bg-green-50/50 dark:bg-green-950/10",
                    draggedItem === segment.id && "opacity-30 scale-95",
                    dragOverItem === segment.id && draggedItem !== segment.id && "transform translate-y-1 shadow-md",
                  )}
                  data-segment-id={segment.id}
                  onDragOver={(e) => handleDragOver(e, segment.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, segment.id)}
                  onTouchStart={(e) => handleTouchStart(e, segment.id)}
                  onTouchMove={(e) => handleTouchMove(e, segment.id)}
                  onTouchEnd={(e) => handleTouchEnd(e, segment.id)}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className="flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing p-1 -m-1 hover:bg-muted/50 rounded touch-none"
                      draggable
                      onDragStart={(e) => handleDragStart(e, segment.id)}
                      onDragEnd={handleDragEnd}
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <Badge variant="outline" className="text-xs px-1 pointer-events-none">
                        {segment.order}
                      </Badge>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={segment.author.avatar || "/placeholder.svg"} />
                          <AvatarFallback className={cn(segment.author.color, "text-white text-xs")}>
                            {segment.author.name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-sans text-xs font-medium">{segment.author.name}</span>
                      </div>

                      <p className="font-serif text-sm mb-3">{segment.content}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleVoteYup(segment.id)}
                            className={cn(
                              "h-7 px-2 text-xs",
                              segment.yupVotes.includes(currentUser.id) &&
                                "bg-green-100/70 text-green-600 dark:bg-green-900/20 dark:text-green-300",
                            )}
                          >
                            <ThumbsUp
                              className={cn(
                                "h-3 w-3 mr-1",
                                segment.yupVotes.includes(currentUser.id) ? "fill-current" : "",
                              )}
                            />
                            Yup
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleVoteNope(segment.id)}
                            className={cn(
                              "h-7 px-2 text-xs",
                              segment.nopeVotes.includes(currentUser.id) &&
                                "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                            )}
                          >
                            <ThumbsDown
                              className={cn(
                                "h-3 w-3 mr-1",
                                segment.nopeVotes.includes(currentUser.id) ? "fill-current" : "",
                              )}
                            />
                            Nope
                          </Button>

                          {segment.nopeVotes.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSegment(segment.id)}
                              className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge
                            variant={segment.yupVotes.length >= sendThreshold ? "default" : "secondary"}
                            className={cn(
                              "text-xs",
                              segment.yupVotes.length >= sendThreshold
                                ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800"
                                : "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
                            )}
                          >
                            {segment.yupVotes.length}/{sendThreshold}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {dragOverItem === segment.id && dragOverPosition === "bottom" && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-blue-500 rounded-full z-20" />
                )}
              </div>
            ))}
            {promptQueue.length > 0 && threadItems.length > 0 && <div className="border-b border-border my-4" />}
            {threadItems.map((item, index) => (
              <div key={item.id} className="space-y-2">
                {item.type === "prompt" ? (
                  <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg">
                    <div className="font-serif text-sm">{item.content}</div>
                  </div>
                ) : item.type === "message" ? (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={item.author?.avatar || "/diverse-group.png"} />
                      <AvatarFallback className={cn(item.author?.color || "bg-primary", "text-white text-xs")}>
                        {item.author?.name[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-sans font-medium text-sm">{item.author?.name}</span>
                        <span className="font-serif text-xs text-muted-foreground">
                          {item.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg font-serif text-sm bg-muted">{item.content}</div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="font-serif text-xs text-muted-foreground">
                        {item.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="font-serif text-sm text-foreground bg-muted/50 p-3 rounded-lg whitespace-pre-line">
                      {item.content}
                    </div>

                    {showForkOption && item.id === threadItems[threadItems.length - 1]?.id && (
                      <div className="space-y-3 pt-2">
                        <div className="text-center">
                          <p className="font-serif text-xs text-muted-foreground italic">
                            Keep following the thread in chat or fork
                          </p>
                        </div>
                        <div className="flex justify-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleForkConversation}
                            className="h-8 px-3 text-xs bg-transparent"
                          >
                            <GitBranch className="h-3 w-3 mr-1" />
                            Fork Conversation
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showClipButton && (
        <div
          className="fixed z-50 bg-primary text-primary-foreground px-2 py-1 rounded shadow-lg cursor-pointer hover:bg-primary/90 transition-colors"
          style={{ left: clipPosition.x, top: clipPosition.y }}
          onClick={handleClipText}
        >
          <Copy className="h-3 w-3 mr-1 inline" />
          Clip
        </div>
      )}

      {showForkOptionsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans font-semibold text-lg">Fork Conversation</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowForkOptionsModal(false)} className="h-8 w-8 p-0">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-3">
              Are you sure you want to create a new conversation branch from this point? You may lose some folks.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <Label htmlFor="fork-reason" className="text-sm font-medium">
                  Reason
                </Label>
                <Input
                  id="fork-reason"
                  placeholder="Why are you creating this fork?"
                  value={forkReason}
                  onChange={(e) => setForkReason(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="fork-direction" className="text-sm font-medium">
                  New Direction
                </Label>
                <Textarea
                  id="fork-direction"
                  placeholder="Describe the new direction for this conversation..."
                  value={forkDirection}
                  onChange={(e) => setForkDirection(e.target.value)}
                  className="mt-1 min-h-[80px]"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="keep-chat-history"
                  checked={keepHistory}
                  onCheckedChange={(checked) => setKeepHistory(checked as boolean)}
                />
                <Label htmlFor="keep-chat-history" className="text-sm">
                  Keep Chat History
                </Label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowForkOptionsModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleConfirmFork} className="flex-1">
                <GitBranch className="h-4 w-4 mr-2" />
                Confirm Fork
              </Button>
            </div>
          </Card>
        </div>
      )}

      {showForkModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 p-6">
            {isForkingInProgress ? (
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
                <h3 className="font-sans font-semibold text-lg mb-2">Forking Chat</h3>
                <p className="text-sm text-muted-foreground">Follow your destiny, embrace serendipity 😊</p>
              </div>
            ) : forkComplete ? (
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="rounded-full h-8 w-8 bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <h3 className="font-sans font-semibold text-lg mb-2">Fork Complete!</h3>
                <p className="text-sm text-muted-foreground">Your new conversation branch is ready</p>
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </div>
  )
}
