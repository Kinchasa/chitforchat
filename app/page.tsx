"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageSquare, Clipboard, Search, Plus, Mic, ChevronLeft, Headphones } from "lucide-react"
import { useTheme } from "next-themes"
import Image from "next/image"
import { CollaborativePromptBuilder } from "@/components/collaborative-prompt-builder"
import { VoiceChatPanel } from "@/components/voice-chat-panel"
import { ClippingBoard } from "@/components/clipping-board"
import { PublicChatsDiscovery } from "@/components/public-chats-discovery"
import { UserProfile } from "@/components/user-profile"
import { NewRoomModal } from "@/components/new-room-modal"

export default function ChitForChatApp() {
  const [activeTab, setActiveTab] = useState("chitchat")
  const [showPublicChats, setShowPublicChats] = useState(false)
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [isVoiceChatCollapsed, setIsVoiceChatCollapsed] = useState(false)
  const [isBoardExpanded, setIsBoardExpanded] = useState(false)
  const [boardActiveView, setBoardActiveView] = useState<"board" | "canvas">("board")
  const [chatRoomTitle, setChatRoomTitle] = useState("")
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [tempTitle, setTempTitle] = useState("")
  const { theme, setTheme } = useTheme()
  const [showNewRoomModal, setShowNewRoomModal] = useState(false)

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleShowPublicChats = () => {
    setShowPublicChats(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleShowUserProfile = () => {
    setShowUserProfile(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleClosePublicChats = () => {
    setShowPublicChats(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleCloseUserProfile = () => {
    setShowUserProfile(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleStartEditing = () => {
    setTempTitle(chatRoomTitle)
    setIsEditingTitle(true)
  }

  const handleFinishEditing = () => {
    setChatRoomTitle(tempTitle.trim())
    setIsEditingTitle(false)
  }

  const handleCancelEditing = () => {
    setTempTitle("")
    setIsEditingTitle(false)
  }

  const handleBoardExpand = () => {
    setIsBoardExpanded(!isBoardExpanded)
    // Always collapse voice chat when expanding board
    if (!isBoardExpanded) {
      setIsVoiceChatCollapsed(true)
    }
  }

  const handleShowNewRoomModal = () => {
    setShowNewRoomModal(true)
  }

  const handleCloseNewRoomModal = () => {
    setShowNewRoomModal(false)
  }

  const handleRoomCreated = (roomTitle: string) => {
    setChatRoomTitle(roomTitle)
  }

  const getDisplayWidth = () => {
    if (isEditingTitle) {
      return "min-w-[200px]"
    }
    if (!chatRoomTitle) {
      return "min-w-[160px]"
    }
    const baseWidth = Math.max(120, chatRoomTitle.length * 8)
    return `min-w-[${baseWidth}px]`
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-border bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/chitforchat-logo.png" alt="ChitForChat" width={60} height={60} className="rounded-lg" />
            <div>
              <h1 className="font-fredoka font-semibold text-xl text-foreground">ChitForChat</h1>
              <p className="font-serif text-sm text-muted-foreground">AI is Better, Together</p>
            </div>
          </div>

          <div className="flex-1 flex justify-center">
            <div className="flex items-center gap-2">
              <div className={`bg-primary/10 border border-primary/20 rounded-full px-4 py-1 ${getDisplayWidth()}`}>
                {isEditingTitle ? (
                  <input
                    type="text"
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onBlur={handleFinishEditing}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleFinishEditing()
                      } else if (e.key === "Escape") {
                        handleCancelEditing()
                      }
                    }}
                    className="bg-transparent border-none text-center font-sans font-semibold text-sm text-foreground focus:outline-none w-full"
                    autoFocus
                  />
                ) : (
                  <h2
                    className="font-sans font-medium text-xs cursor-pointer hover:text-primary transition-colors tracking-tight text-center"
                    onClick={handleStartEditing}
                    title="Click to edit (editable by vote)"
                  >
                    {chatRoomTitle || <span className="text-muted-foreground/60">Enter group name or topic..</span>}
                  </h2>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={handleShowPublicChats}>
              <Search className="h-4 w-4 mr-1" />
              Open Rooms
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-2"
              size="sm"
              onClick={handleShowNewRoomModal}
            >
              <Plus className="h-4 w-4 mr-1" />
              New Room
            </Button>
            <Button variant="ghost" size="icon" onClick={handleShowUserProfile} className="ml-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-sm text-primary-foreground font-semibold">JD</span>
              </div>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex mt-[88px] overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Navigation Tabs */}
          <div className="border-b border-border bg-card px-6 flex-shrink-0">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-fit grid-cols-2 bg-muted">
                <TabsTrigger value="chitchat" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  <span className="font-sans">Chat</span>
                </TabsTrigger>
                <TabsTrigger value="formatter" className="flex items-center gap-2">
                  <Clipboard className="h-4 w-4" />
                  <span className="font-sans">Board</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-2 overflow-hidden">
            <Tabs value={activeTab} className="h-full">
              <TabsContent value="chitchat" className="h-full overflow-hidden">
                <CollaborativePromptBuilder />
              </TabsContent>

              <TabsContent value="formatter" className="h-full overflow-hidden">
                <ClippingBoard
                  isVoiceChatCollapsed={isVoiceChatCollapsed}
                  onToggleVoiceChat={handleBoardExpand}
                  activeView={boardActiveView}
                  onActiveViewChange={setBoardActiveView}
                  isBoardExpanded={isBoardExpanded}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {!isVoiceChatCollapsed ? (
          <VoiceChatPanel isCollapsed={false} onToggleCollapse={() => setIsVoiceChatCollapsed(true)} />
        ) : (
          <div className="w-16 border-l border-border bg-card flex flex-col items-center py-4 gap-4 overflow-y-auto">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsVoiceChatCollapsed(false)}
              className="h-8 w-8 transition-transform duration-200 hover:scale-110"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex flex-col items-center gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8" title="Toggle Audio">
                <Headphones className="h-4 w-4 text-muted-foreground" />
              </Button>

              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <Mic className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                <span className="text-xs text-white font-bold">A</span>
              </div>
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                <span className="text-xs text-white font-bold">J</span>
              </div>
              <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                <span className="text-xs text-white font-bold">S</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {showPublicChats && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg w-[90vw] h-[80vh] max-w-4xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-sans font-semibold text-lg">Public Chat Rooms</h2>
              <Button variant="ghost" size="sm" onClick={handleClosePublicChats}>
                ✕
              </Button>
            </div>
            <div className="p-4 h-[calc(80vh-80px)] overflow-auto">
              <PublicChatsDiscovery />
            </div>
          </div>
        </div>
      )}

      {showUserProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg w-[90vw] h-[80vh] max-w-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-sans font-semibold text-lg">User Profile</h2>
              <Button variant="ghost" size="sm" onClick={handleCloseUserProfile}>
                ✕
              </Button>
            </div>
            <div className="p-4 h-[calc(80vh-80px)] overflow-auto">
              <UserProfile />
            </div>
          </div>
        </div>
      )}

      <NewRoomModal open={showNewRoomModal} onOpenChange={setShowNewRoomModal} onRoomCreated={handleRoomCreated} />
    </div>
  )
}
