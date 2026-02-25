"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Search,
  Filter,
  Users,
  Lock,
  Globe,
  Star,
  MessageSquare,
  Plus,
  MoreVertical,
  UserPlus,
  Shield,
  Eye,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface PublicChat {
  id: string
  title: string
  description: string
  category: string
  participants: number
  maxParticipants: number
  isActive: boolean
  createdAt: Date
  lastActivity: Date
  host: {
    name: string
    avatar: string
    verified: boolean
  }
  permissions: {
    type: "public" | "invite-only" | "request-to-join"
    canViewHistory: boolean
    canInviteOthers: boolean
    moderationLevel: "open" | "moderated" | "strict"
  }
  tags: string[]
  rating: number
  language: string
  isBookmarked: boolean
}

const CATEGORIES = [
  "All",
  "Technology",
  "Business",
  "Creative Writing",
  "Education",
  "Research",
  "Marketing",
  "Design",
  "Programming",
  "General",
]

const LANGUAGES = ["All", "English", "Spanish", "French", "German", "Chinese", "Japanese"]

export function PublicChatsDiscovery() {
  const [chats, setChats] = useState<PublicChat[]>([
    {
      id: "1",
      title: "AI-Powered Marketing Strategies",
      description: "Collaborative brainstorming for innovative marketing campaigns using AI tools and techniques.",
      category: "Marketing",
      participants: 12,
      maxParticipants: 20,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000),
      lastActivity: new Date(Date.now() - 300000),
      host: { name: "Sarah Chen", avatar: "/diverse-group.png", verified: true },
      permissions: {
        type: "public",
        canViewHistory: true,
        canInviteOthers: true,
        moderationLevel: "moderated",
      },
      tags: ["AI", "Marketing", "Strategy", "Brainstorming"],
      rating: 4.8,
      language: "English",
      isBookmarked: false,
    },
    {
      id: "2",
      title: "Tech Startup Pitch Refinement",
      description: "Help refine and improve startup pitches with collaborative feedback and AI assistance.",
      category: "Business",
      participants: 8,
      maxParticipants: 15,
      isActive: true,
      createdAt: new Date(Date.now() - 172800000),
      lastActivity: new Date(Date.now() - 600000),
      host: { name: "Alex Rodriguez", avatar: "/diverse-group.png", verified: false },
      permissions: {
        type: "request-to-join",
        canViewHistory: false,
        canInviteOthers: false,
        moderationLevel: "strict",
      },
      tags: ["Startup", "Pitch", "Business", "Feedback"],
      rating: 4.6,
      language: "English",
      isBookmarked: true,
    },
    {
      id: "3",
      title: "Creative Writing Workshop",
      description: "Collaborative storytelling and creative writing exercises with AI-powered inspiration.",
      category: "Creative Writing",
      participants: 15,
      maxParticipants: 25,
      isActive: false,
      createdAt: new Date(Date.now() - 259200000),
      lastActivity: new Date(Date.now() - 3600000),
      host: { name: "Maya Patel", avatar: "/diverse-group.png", verified: true },
      permissions: {
        type: "invite-only",
        canViewHistory: true,
        canInviteOthers: true,
        moderationLevel: "open",
      },
      tags: ["Writing", "Creative", "Storytelling", "Workshop"],
      rating: 4.9,
      language: "English",
      isBookmarked: false,
    },
    {
      id: "4",
      title: "Code Review & Architecture Discussion",
      description: "Peer code reviews and software architecture discussions with AI-assisted analysis.",
      category: "Programming",
      participants: 6,
      maxParticipants: 12,
      isActive: true,
      createdAt: new Date(Date.now() - 432000000),
      lastActivity: new Date(Date.now() - 900000),
      host: { name: "Jordan Kim", avatar: "/diverse-group.png", verified: true },
      permissions: {
        type: "public",
        canViewHistory: false,
        canInviteOthers: true,
        moderationLevel: "moderated",
      },
      tags: ["Programming", "Code Review", "Architecture", "Development"],
      rating: 4.7,
      language: "English",
      isBookmarked: false,
    },
  ])

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedLanguage, setSelectedLanguage] = useState("All")
  const [sortBy, setSortBy] = useState<"recent" | "popular" | "rating">("recent")
  const [showOnlyActive, setShowOnlyActive] = useState(false)
  const [selectedChat, setSelectedChat] = useState<PublicChat | null>(null)
  const [joinRequestMessage, setJoinRequestMessage] = useState("")

  const filteredChats = chats
    .filter((chat) => {
      const matchesSearch =
        chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory = selectedCategory === "All" || chat.category === selectedCategory
      const matchesLanguage = selectedLanguage === "All" || chat.language === selectedLanguage
      const matchesActive = !showOnlyActive || chat.isActive

      return matchesSearch && matchesCategory && matchesLanguage && matchesActive
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "popular":
          return b.participants - a.participants
        case "rating":
          return b.rating - a.rating
        case "recent":
        default:
          return b.lastActivity.getTime() - a.lastActivity.getTime()
      }
    })

  const handleJoinChat = (chat: PublicChat) => {
    if (chat.permissions.type === "public") {
      // Direct join
      console.log(`Joining public chat: ${chat.title}`)
    } else if (chat.permissions.type === "request-to-join") {
      setSelectedChat(chat)
    } else {
      // Invite-only
      console.log("This chat is invite-only")
    }
  }

  const handleSendJoinRequest = () => {
    if (selectedChat) {
      console.log(`Sending join request to: ${selectedChat.title}`)
      console.log(`Message: ${joinRequestMessage}`)
      setSelectedChat(null)
      setJoinRequestMessage("")
    }
  }

  const handleBookmarkToggle = (chatId: string) => {
    setChats((prev) => prev.map((chat) => (chat.id === chatId ? { ...chat, isBookmarked: !chat.isBookmarked } : chat)))
  }

  const getPermissionIcon = (type: string) => {
    switch (type) {
      case "public":
        return <Globe className="h-4 w-4 text-green-500" />
      case "invite-only":
        return <Lock className="h-4 w-4 text-red-500" />
      case "request-to-join":
        return <Shield className="h-4 w-4 text-yellow-500" />
      default:
        return <Globe className="h-4 w-4" />
    }
  }

  const getPermissionText = (type: string) => {
    switch (type) {
      case "public":
        return "Public"
      case "invite-only":
        return "Invite Only"
      case "request-to-join":
        return "Request to Join"
      default:
        return "Unknown"
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-sans text-2xl font-semibold">Discover What AI can do</h2>
            <p className="font-serif text-sm text-muted-foreground">
              Find and join collaborative AI sessions from the community
            </p>
          </div>

          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Create Public Chat
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search chats, topics, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((language) => (
                <SelectItem key={language} value={language}>
                  {language}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(value) => setSortBy(value as "recent" | "popular" | "rating")}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recent</SelectItem>
              <SelectItem value="popular">Popular</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant={showOnlyActive ? "default" : "outline"}
            size="sm"
            onClick={() => setShowOnlyActive(!showOnlyActive)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Active Only
          </Button>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredChats.map((chat) => (
            <Card key={chat.id} className="p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={chat.host.avatar || "/placeholder.svg"} />
                    <AvatarFallback className="bg-primary text-primary-foreground">{chat.host.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-medium text-sm">{chat.host.name}</span>
                      {chat.host.verified && (
                        <Badge variant="secondary" className="text-xs px-1">
                          Verified
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {getPermissionIcon(chat.permissions.type)}
                      <span>{getPermissionText(chat.permissions.type)}</span>
                    </div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleBookmarkToggle(chat.id)}>
                      <Star className={cn("h-4 w-4 mr-2", chat.isBookmarked && "fill-current")} />
                      {chat.isBookmarked ? "Remove Bookmark" : "Bookmark"}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Friends
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Shield className="h-4 w-4 mr-2" />
                      Report
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="font-sans font-semibold text-lg line-clamp-2">{chat.title}</h3>
                  <p className="font-serif text-sm text-muted-foreground line-clamp-3 mt-1">{chat.description}</p>
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>
                      {chat.participants}/{chat.maxParticipants}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    <span>{chat.isActive ? "Active now" : "Inactive"}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-current text-yellow-500" />
                    <span>{chat.rating}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {chat.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {chat.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{chat.tags.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {chat.category}
                    </Badge>
                    {chat.isActive && <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />}
                  </div>

                  <div className="flex items-center gap-2">
                    {chat.permissions.canViewHistory && (
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                    )}
                    <Button
                      onClick={() => handleJoinChat(chat)}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      disabled={chat.participants >= chat.maxParticipants}
                    >
                      {chat.permissions.type === "public"
                        ? "Join"
                        : chat.permissions.type === "request-to-join"
                          ? "Request"
                          : "Invite Only"}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredChats.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-sans text-lg font-semibold mb-2">No chats found</h3>
            <p className="font-serif text-muted-foreground mb-4">
              Try adjusting your search criteria or create a new public chat
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create New Chat
            </Button>
          </div>
        )}
      </div>

      {/* Join Request Dialog */}
      <Dialog open={!!selectedChat} onOpenChange={() => setSelectedChat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request to Join Chat</DialogTitle>
            <DialogDescription>
              Send a request to join "{selectedChat?.title}". The host will review your request.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Message to Host (Optional)</label>
              <textarea
                className="w-full mt-1 p-3 border border-border rounded-md resize-none"
                rows={3}
                placeholder="Introduce yourself or explain why you'd like to join..."
                value={joinRequestMessage}
                onChange={(e) => setJoinRequestMessage(e.target.value)}
              />
            </div>

            {selectedChat && (
              <div className="bg-muted p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-yellow-500" />
                  <span className="font-medium text-sm">Chat Permissions</span>
                </div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Moderation Level: {selectedChat.permissions.moderationLevel}</li>
                  <li>• Can View History: {selectedChat.permissions.canViewHistory ? "Yes" : "No"}</li>
                  <li>• Can Invite Others: {selectedChat.permissions.canInviteOthers ? "Yes" : "No"}</li>
                </ul>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedChat(null)}>
              Cancel
            </Button>
            <Button onClick={handleSendJoinRequest}>Send Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
