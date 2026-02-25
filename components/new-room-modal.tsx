"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Globe, Lock, Shield, Users, MessageSquare, Clipboard, Mic, Plus, X, CheckCircle } from "lucide-react"

interface NewRoomModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRoomCreated?: (roomTitle: string) => void
}

const CATEGORIES = [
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

const LANGUAGES = ["English", "Spanish", "French", "German", "Chinese", "Japanese"]

const PREDEFINED_TAGS = [
  "AI",
  "Machine Learning",
  "Web Development",
  "Mobile Apps",
  "Data Science",
  "UX/UI Design",
  "Marketing",
  "SEO",
  "Content Creation",
  "Social Media",
  "E-commerce",
  "Startup",
  "Freelancing",
  "Remote Work",
  "Productivity",
  "Project Management",
  "Leadership",
  "Team Building",
  "Networking",
  "Innovation",
  "Strategy",
  "Analytics",
  "Automation",
  "Cloud Computing",
  "Cybersecurity",
  "Blockchain",
  "Cryptocurrency",
  "Gaming",
  "Entertainment",
  "Music",
  "Art",
  "Photography",
  "Video Production",
  "Writing",
  "Blogging",
  "Journalism",
  "Education",
  "Training",
  "Coaching",
  "Health",
  "Fitness",
  "Wellness",
  "Travel",
  "Food",
  "Cooking",
  "Fashion",
  "Beauty",
  "Lifestyle",
  "Finance",
  "Investment",
  "Real Estate",
  "Legal",
  "Consulting",
  "Sales",
  "Customer Service",
  "HR",
  "Recruiting",
  "Non-profit",
  "Sustainability",
  "Environment",
  "Science",
  "Research",
  "Academia",
  "Students",
  "Career",
  "Job Search",
  "Interview Prep",
  "Skill Development",
]

const PRIVACY_OPTIONS = [
  {
    value: "public",
    label: "Public",
    description: "Anyone can find and join this room",
    icon: Globe,
  },
  {
    value: "request-to-join",
    label: "Request to Join",
    description: "People can request to join, you approve them",
    icon: Shield,
  },
  {
    value: "invite-only",
    label: "Invite Only",
    description: "Only people you invite can join",
    icon: Lock,
  },
]

export function NewRoomModal({ open, onOpenChange, onRoomCreated }: NewRoomModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    language: "English",
    privacy: "public",
    maxParticipants: 20,
    enableVoiceChat: true,
    enableBoard: true,
    allowHistoryViewing: true,
    allowInvites: true,
    moderationLevel: "moderated" as "open" | "moderated" | "strict",
  })

  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag)
      } else if (prev.length < 8) {
        return [...prev, tag]
      }
      return prev
    })
  }

  const handleCreateRoom = async () => {
    console.log("Creating room with data:", { ...formData, tags: selectedTags })

    setIsCreating(true)

    await new Promise((resolve) => setTimeout(resolve, 4000))

    setIsCreating(false)
    setIsComplete(true)

    setTimeout(() => {
      onRoomCreated?.(formData.title)

      setFormData({
        title: "",
        description: "",
        category: "",
        language: "English",
        privacy: "public",
        maxParticipants: 20,
        enableVoiceChat: true,
        enableBoard: true,
        allowHistoryViewing: true,
        allowInvites: true,
        moderationLevel: "moderated",
      })
      setSelectedTags([])
      setIsComplete(false)
      onOpenChange(false)
    }, 1500)
  }

  const isFormValid = formData.title.trim() && formData.category

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        {isCreating || isComplete ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-6">
            {isCreating ? (
              <>
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold">Getting your room ready</h3>
                  <p className="text-muted-foreground">Doing a little feng shui (re-arranging the furniture)</p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle className="w-16 h-16 text-green-500" />
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-green-600">Room Created Successfully!</h3>
                  <p className="text-muted-foreground">Welcome to "{formData.title}"</p>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Room
              </DialogTitle>
              <DialogDescription>
                Set up a new collaborative space for AI-powered conversations and creativity.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Room Title *</Label>
                    <Input
                      id="title"
                      placeholder="Enter a descriptive title for your room..."
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      maxLength={100}
                    />
                    <p className="text-xs text-muted-foreground">{formData.title.length}/100 characters</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what this room is for and what participants can expect..."
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      rows={3}
                      maxLength={500}
                    />
                    <p className="text-xs text-muted-foreground">{formData.description.length}/500 characters</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category *</Label>
                      <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select value={formData.language} onValueChange={(value) => handleInputChange("language", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LANGUAGES.map((language) => (
                            <SelectItem key={language} value={language}>
                              {language}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Tags (Optional)</Label>
                      <p className="text-xs text-muted-foreground">{selectedTags.length}/8 selected</p>
                    </div>

                    {selectedTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-lg">
                        {selectedTags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="default"
                            className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                            onClick={() => handleTagToggle(tag)}
                          >
                            {tag}
                            <X className="h-3 w-3 ml-1" />
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                      {PREDEFINED_TAGS.map((tag) => {
                        const isSelected = selectedTags.includes(tag)
                        return (
                          <Button
                            key={tag}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            className={`text-xs h-8 justify-center ${
                              isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                            }`}
                            onClick={() => handleTagToggle(tag)}
                            disabled={!isSelected && selectedTags.length >= 8}
                          >
                            {tag}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Privacy & Access */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Privacy & Access</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <Label>Room Privacy</Label>
                    {PRIVACY_OPTIONS.map((option) => {
                      const Icon = option.icon
                      return (
                        <div
                          key={option.value}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            formData.privacy === option.value
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                          onClick={() => handleInputChange("privacy", option.value)}
                        >
                          <div className="flex items-start gap-3">
                            <Icon className="h-5 w-5 mt-0.5 text-primary" />
                            <div>
                              <div className="font-medium">{option.label}</div>
                              <div className="text-sm text-muted-foreground">{option.description}</div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="space-y-2">
                    <Label>Maximum Participants</Label>
                    <Select
                      value={formData.maxParticipants.toString()}
                      onValueChange={(value) => handleInputChange("maxParticipants", Number.parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[10, 15, 20, 25, 30, 50].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} participants
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Features & Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Features & Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Mic className="h-4 w-4 text-primary" />
                        <div>
                          <Label className="text-base">Voice Chat</Label>
                          <p className="text-sm text-muted-foreground">Enable voice communication</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.enableVoiceChat}
                        onCheckedChange={(checked) => handleInputChange("enableVoiceChat", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clipboard className="h-4 w-4 text-primary" />
                        <div>
                          <Label className="text-base">Board & Clippings</Label>
                          <p className="text-sm text-muted-foreground">Enable collaborative board features</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.enableBoard}
                        onCheckedChange={(checked) => handleInputChange("enableBoard", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        <div>
                          <Label className="text-base">Chat History Viewing</Label>
                          <p className="text-sm text-muted-foreground">Allow new members to see previous messages</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.allowHistoryViewing}
                        onCheckedChange={(checked) => handleInputChange("allowHistoryViewing", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Users className="h-4 w-4 text-primary" />
                        <div>
                          <Label className="text-base">Member Invites</Label>
                          <p className="text-sm text-muted-foreground">Allow members to invite others</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.allowInvites}
                        onCheckedChange={(checked) => handleInputChange("allowInvites", checked)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Moderation Level</Label>
                    <Select
                      value={formData.moderationLevel}
                      onValueChange={(value) => handleInputChange("moderationLevel", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open - Minimal moderation</SelectItem>
                        <SelectItem value="moderated">Moderated - Balanced approach</SelectItem>
                        <SelectItem value="strict">Strict - Heavy moderation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateRoom} disabled={!isFormValid}>
                Create Room
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
