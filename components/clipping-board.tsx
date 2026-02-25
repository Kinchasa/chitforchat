"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit3,
  Trash2,
  Copy,
  ExternalLink,
  Calendar,
  User,
  Quote,
  Grid3X3,
  List,
  Palette,
  Expand,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { CanvasFormatter } from "./canvas-formatter"

interface Clipping {
  id: string
  title: string
  content: string
  note: string
  tags: string[]
  author: {
    name: string
    avatar: string
  }
  createdAt: Date
  source: string
  color: string
  position: { x: number; y: number }
}

interface ClippingBoardProps {
  isVoiceChatCollapsed?: boolean
  onToggleVoiceChat?: () => void
  activeView?: "board" | "canvas"
  onActiveViewChange?: (view: "board" | "canvas") => void
  isBoardExpanded?: boolean
}

export function ClippingBoard({
  isVoiceChatCollapsed,
  onToggleVoiceChat,
  activeView: externalActiveView,
  onActiveViewChange,
  isBoardExpanded = false,
}: ClippingBoardProps) {
  const [clippings, setClippings] = useState<Clipping[]>([
    {
      id: "1",
      title: "Marketing Copy Ideas",
      content:
        "Revolutionize Your Industry with Innovation That Matters. At [Startup Name], we don't just build technology – we craft solutions that transform how businesses connect with their customers.",
      note: "Great hook for the homepage hero section",
      tags: ["Marketing", "Creative", "Important"],
      author: { name: "Alex", avatar: "/diverse-group.png" },
      createdAt: new Date(Date.now() - 3600000),
      source: "AI Response #1",
      color: "bg-yellow-100 border-yellow-200",
      position: { x: 0, y: 0 },
    },
    {
      id: "2",
      title: "Technical Architecture",
      content:
        "Consider implementing a microservices architecture with API Gateway for scalability. Use Redis for caching and PostgreSQL for primary data storage.",
      note: "Need to research Redis implementation costs",
      tags: ["Technical", "Research", "Follow-up"],
      author: { name: "Jordan", avatar: "/diverse-group.png" },
      createdAt: new Date(Date.now() - 7200000),
      source: "AI Response #2",
      color: "bg-blue-100 border-blue-200",
      position: { x: 320, y: 0 },
    },
    {
      id: "3",
      title: "User Experience Insights",
      content:
        "Users prefer interfaces that feel familiar yet innovative. Consider progressive disclosure and contextual help to reduce cognitive load.",
      note: "Apply to our onboarding flow",
      tags: ["Ideas", "Important"],
      author: { name: "Sam", avatar: "/diverse-group.png" },
      createdAt: new Date(Date.now() - 10800000),
      source: "AI Response #3",
      color: "bg-green-100 border-green-200",
      position: { x: 640, y: 0 },
    },
  ])

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [isAddingClipping, setIsAddingClipping] = useState(false)
  const [editingClipping, setEditingClipping] = useState<Clipping | null>(null)

  const [newClipping, setNewClipping] = useState({
    title: "",
    content: "",
    note: "",
    tags: [] as string[],
    color: PRESET_COLORS[0],
  })

  const dragRef = useRef<HTMLDivElement>(null)
  const [draggedItem, setDraggedItem] = useState<string | null>(null)

  const [localActiveView, setLocalActiveView] = useState<"board" | "canvas">("board")
  const activeView = externalActiveView ?? localActiveView
  const setActiveView = onActiveViewChange ?? setLocalActiveView

  const filteredClippings = clippings.filter((clipping) => {
    const matchesSearch =
      clipping.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clipping.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clipping.note.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => clipping.tags.includes(tag))

    return matchesSearch && matchesTags
  })

  const handleAddClipping = () => {
    if (!newClipping.title.trim() || !newClipping.content.trim()) return

    const clipping: Clipping = {
      id: Date.now().toString(),
      title: newClipping.title,
      content: newClipping.content,
      note: newClipping.note,
      tags: newClipping.tags,
      author: { name: "You", avatar: "/diverse-group.png" },
      createdAt: new Date(),
      source: "Manual Entry",
      color: newClipping.color,
      position: { x: Math.random() * 300, y: Math.random() * 200 },
    }

    setClippings((prev) => [...prev, clipping])
    setNewClipping({ title: "", content: "", note: "", tags: [], color: PRESET_COLORS[0] })
    setIsAddingClipping(false)
  }

  const handleEditClipping = (clipping: Clipping) => {
    setEditingClipping(clipping)
  }

  const handleUpdateClipping = () => {
    if (!editingClipping) return

    setClippings((prev) => prev.map((c) => (c.id === editingClipping.id ? editingClipping : c)))
    setEditingClipping(null)
  }

  const handleDeleteClipping = (id: string) => {
    setClippings((prev) => prev.filter((c) => c.id !== id))
  }

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const handleAddTag = (clippingId: string, tag: string) => {
    setClippings((prev) => prev.map((c) => (c.id === clippingId ? { ...c, tags: [...c.tags, tag] } : c)))
  }

  const allTags = Array.from(new Set(clippings.flatMap((c) => c.tags)))

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className={cn("border-b border-border bg-card flex-shrink-0", isBoardExpanded ? "px-6 py-2" : "p-6")}>
        <div className={cn("flex items-center justify-between", isBoardExpanded ? "mb-0" : "mb-4")}>
          {!isBoardExpanded && (
            <div>
              <h2 className="font-sans text-2xl font-semibold">Board</h2>
              <p className="font-serif text-sm text-muted-foreground">Pin, organize, and format</p>
            </div>
          )}

          <div className={cn("flex items-center gap-2", isBoardExpanded ? "w-full" : "")}>
            {isBoardExpanded && activeView === "board" && (
              <>
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clippings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-8"
                  />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 bg-transparent">
                      <Filter className="h-4 w-4 mr-2" />
                      Tags {selectedTags.length > 0 && `(${selectedTags.length})`}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {allTags.map((tag) => (
                      <DropdownMenuItem
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className="flex items-center gap-2"
                      >
                        <div
                          className={cn(
                            "w-3 h-3 rounded border",
                            selectedTags.includes(tag) ? "bg-primary border-primary" : "border-muted-foreground",
                          )}
                        />
                        {tag}
                      </DropdownMenuItem>
                    ))}
                    {selectedTags.length > 0 && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setSelectedTags([])}>Clear filters</DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
                  className="h-8"
                >
                  {viewMode === "grid" ? <List className="h-4 w-4" /> : <Grid3X3 className="h-4 w-4" />}
                </Button>

                <Dialog open={isAddingClipping} onOpenChange={setIsAddingClipping}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90 h-8">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Clipping
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Clipping</DialogTitle>
                      <DialogDescription>Create a new clipping to save important information</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={newClipping.title}
                          onChange={(e) => setNewClipping((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter clipping title..."
                        />
                      </div>

                      <div>
                        <Label htmlFor="content">Content</Label>
                        <Textarea
                          id="content"
                          value={newClipping.content}
                          onChange={(e) => setNewClipping((prev) => ({ ...prev, content: e.target.value }))}
                          placeholder="Paste or type the content you want to clip..."
                          rows={4}
                        />
                      </div>

                      <div>
                        <Label htmlFor="note">Personal Note</Label>
                        <Textarea
                          id="note"
                          value={newClipping.note}
                          onChange={(e) => setNewClipping((prev) => ({ ...prev, note: e.target.value }))}
                          placeholder="Add your thoughts or context..."
                          rows={2}
                        />
                      </div>

                      <div>
                        <Label>Tags</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {PRESET_TAGS.map((tag) => (
                            <Badge
                              key={tag}
                              variant={newClipping.tags.includes(tag) ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => {
                                setNewClipping((prev) => ({
                                  ...prev,
                                  tags: prev.tags.includes(tag)
                                    ? prev.tags.filter((t) => t !== tag)
                                    : [...prev.tags, tag],
                                }))
                              }}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Color</Label>
                        <div className="flex gap-2 mt-2">
                          {PRESET_COLORS.map((color) => (
                            <div
                              key={color}
                              className={cn(
                                "w-8 h-8 rounded-lg border-2 cursor-pointer",
                                color,
                                newClipping.color === color && "ring-2 ring-primary",
                              )}
                              onClick={() => setNewClipping((prev) => ({ ...prev, color }))}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddingClipping(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddClipping}>Add Clipping</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>
            )}

            <Tabs
              value={activeView}
              onValueChange={(value) => setActiveView(value as "board" | "canvas")}
              className={cn(isBoardExpanded ? "ml-auto" : "")}
            >
              <TabsList>
                <TabsTrigger value="board" className="flex items-center gap-2">
                  <Grid3X3 className="h-4 w-4" />
                  Clippings
                </TabsTrigger>
                <TabsTrigger value="canvas" className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Formatter
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {onToggleVoiceChat && (
              <Button variant="outline" size="sm" onClick={onToggleVoiceChat} className="ml-2 bg-transparent">
                <Expand className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Search and Filters - Only show when not expanded */}
        {activeView === "board" && !isBoardExpanded && (
          <>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search clippings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Tags {selectedTags.length > 0 && `(${selectedTags.length})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {allTags.map((tag) => (
                    <DropdownMenuItem
                      key={tag}
                      onClick={() => handleTagToggle(tag)}
                      className="flex items-center gap-2"
                    >
                      <div
                        className={cn(
                          "w-3 h-3 rounded border",
                          selectedTags.includes(tag) ? "bg-primary border-primary" : "border-muted-foreground",
                        )}
                      />
                      {tag}
                    </DropdownMenuItem>
                  ))}
                  {selectedTags.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setSelectedTags([])}>Clear filters</DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}>
                {viewMode === "grid" ? <List className="h-4 w-4" /> : <Grid3X3 className="h-4 w-4" />}
              </Button>

              <Dialog open={isAddingClipping} onOpenChange={setIsAddingClipping}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Clipping
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Clipping</DialogTitle>
                    <DialogDescription>Create a new clipping to save important information</DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newClipping.title}
                        onChange={(e) => setNewClipping((prev) => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter clipping title..."
                      />
                    </div>

                    <div>
                      <Label htmlFor="content">Content</Label>
                      <Textarea
                        id="content"
                        value={newClipping.content}
                        onChange={(e) => setNewClipping((prev) => ({ ...prev, content: e.target.value }))}
                        placeholder="Paste or type the content you want to clip..."
                        rows={4}
                      />
                    </div>

                    <div>
                      <Label htmlFor="note">Personal Note</Label>
                      <Textarea
                        id="note"
                        value={newClipping.note}
                        onChange={(e) => setNewClipping((prev) => ({ ...prev, note: e.target.value }))}
                        placeholder="Add your thoughts or context..."
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label>Tags</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {PRESET_TAGS.map((tag) => (
                          <Badge
                            key={tag}
                            variant={newClipping.tags.includes(tag) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => {
                              setNewClipping((prev) => ({
                                ...prev,
                                tags: prev.tags.includes(tag)
                                  ? prev.tags.filter((t) => t !== tag)
                                  : [...prev.tags, tag],
                              }))
                            }}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Color</Label>
                      <div className="flex gap-2 mt-2">
                        {PRESET_COLORS.map((color) => (
                          <div
                            key={color}
                            className={cn(
                              "w-8 h-8 rounded-lg border-2 cursor-pointer",
                              color,
                              newClipping.color === color && "ring-2 ring-primary",
                            )}
                            onClick={() => setNewClipping((prev) => ({ ...prev, color }))}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddingClipping(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddClipping}>Add Clipping</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeView === "board" ? (
          <div className="h-full overflow-auto p-6">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredClippings.map((clipping) => (
                  <Card
                    key={clipping.id}
                    className={cn("p-4 cursor-move transition-all hover:shadow-lg", clipping.color)}
                    draggable
                    onDragStart={() => setDraggedItem(clipping.id)}
                    onDragEnd={() => setDraggedItem(null)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-sans font-semibold text-sm line-clamp-2">{clipping.title}</h3>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <MoreVertical className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditClipping(clipping)}>
                            <Edit3 className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setActiveView("canvas")}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Open in Canvas
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteClipping(clipping.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-3">
                      <p className="font-serif text-sm text-foreground line-clamp-4">{clipping.content}</p>

                      {clipping.note && (
                        <div className="bg-background/50 p-2 rounded text-xs font-serif italic">
                          <Quote className="h-3 w-3 inline mr-1" />
                          {clipping.note}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {clipping.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-4 w-4">
                            <AvatarImage src={clipping.author.avatar || "/placeholder.svg"} />
                            <AvatarFallback className="text-xs">{clipping.author.name[0]}</AvatarFallback>
                          </Avatar>
                          <span>{clipping.author.name}</span>
                        </div>
                        <span>{clipping.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredClippings.map((clipping) => (
                  <Card key={clipping.id} className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={cn("w-4 h-full rounded", clipping.color)} />

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-sans font-semibold">{clipping.title}</h3>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditClipping(clipping)}>
                                <Edit3 className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setActiveView("canvas")}>
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Open in Canvas
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeleteClipping(clipping.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <p className="font-serif text-sm mb-3">{clipping.content}</p>

                        {clipping.note && (
                          <div className="bg-muted p-3 rounded mb-3">
                            <p className="font-serif text-sm italic">{clipping.note}</p>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {clipping.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {clipping.author.name}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {clipping.createdAt.toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {filteredClippings.length === 0 && (
              <div className="text-center py-12">
                <Quote className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-sans text-lg font-semibold mb-2">No clippings found</h3>
                <p className="font-serif text-muted-foreground mb-4">
                  {searchQuery || selectedTags.length > 0
                    ? "Try adjusting your search or filters"
                    : "Start by adding your first clipping from AI responses"}
                </p>
                {!searchQuery && selectedTags.length === 0 && (
                  <Button onClick={() => setIsAddingClipping(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Clipping
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full overflow-hidden">
            <CanvasFormatter />
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingClipping} onOpenChange={() => setEditingClipping(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Clipping</DialogTitle>
            <DialogDescription>Update your clipping information</DialogDescription>
          </DialogHeader>

          {editingClipping && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editingClipping.title}
                  onChange={(e) => setEditingClipping((prev) => (prev ? { ...prev, title: e.target.value } : null))}
                />
              </div>

              <div>
                <Label htmlFor="edit-content">Content</Label>
                <Textarea
                  id="edit-content"
                  value={editingClipping.content}
                  onChange={(e) => setEditingClipping((prev) => (prev ? { ...prev, content: e.target.value } : null))}
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="edit-note">Personal Note</Label>
                <Textarea
                  id="edit-note"
                  value={editingClipping.note}
                  onChange={(e) => setEditingClipping((prev) => (prev ? { ...prev, note: e.target.value } : null))}
                  rows={2}
                />
              </div>

              <div>
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {PRESET_TAGS.map((tag) => (
                    <Badge
                      key={tag}
                      variant={editingClipping.tags.includes(tag) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        setEditingClipping((prev) =>
                          prev
                            ? {
                                ...prev,
                                tags: prev.tags.includes(tag)
                                  ? prev.tags.filter((t) => t !== tag)
                                  : [...prev.tags, tag],
                              }
                            : null,
                        )
                      }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Color</Label>
                <div className="flex gap-2 mt-2">
                  {PRESET_COLORS.map((color) => (
                    <div
                      key={color}
                      className={cn(
                        "w-8 h-8 rounded-lg border-2 cursor-pointer",
                        color,
                        editingClipping.color === color && "ring-2 ring-primary",
                      )}
                      onClick={() => setEditingClipping((prev) => (prev ? { ...prev, color } : null))}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingClipping(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateClipping}>Update Clipping</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

const PRESET_COLORS = [
  "bg-yellow-100 border-yellow-200",
  "bg-blue-100 border-blue-200",
  "bg-green-100 border-green-200",
  "bg-purple-100 border-purple-200",
  "bg-pink-100 border-pink-200",
  "bg-orange-100 border-orange-200",
]

const PRESET_TAGS = ["Important", "Ideas", "Questions", "Follow-up", "Research", "Creative", "Technical", "Marketing"]
