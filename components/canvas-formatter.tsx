"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Download,
  Type,
  ImageIcon,
  Trash2,
  Plus,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Save,
  Upload,
  RotateCcw,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CanvasElement {
  id: string
  type: "clipping" | "text" | "image"
  content: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  rotation: number
  fontSize?: number
  fontFamily?: string
  color?: string
  backgroundColor?: string
  borderRadius?: number
  opacity: number
  zIndex: number
}

interface CanvasSettings {
  width: number
  height: number
  backgroundColor: string
  backgroundImage?: string
  format: "3x5" | "4x6" | "6x9" | "8.5x11" | "11x17" | "custom"
  orientation: "portrait" | "landscape"
  unit: "in" | "px"
  dpi: number
}

const CANVAS_FORMATS = {
  "3x5": { width: 3, height: 5 },
  "4x6": { width: 4, height: 6 },
  "6x9": { width: 6, height: 9 },
  "8.5x11": { width: 8.5, height: 11 },
  "11x17": { width: 11, height: 17 },
  custom: { width: 8, height: 10 },
}

const BACKGROUND_COLORS = [
  "#ffffff",
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#cbd5e1",
  "#fef3c7",
  "#fde68a",
  "#fed7aa",
  "#fecaca",
  "#f9a8d4",
  "#ddd6fe",
  "#c7d2fe",
  "#bfdbfe",
  "#a7f3d0",
  "#86efac",
]

const FONT_FAMILIES = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Playfair Display",
  "Merriweather",
  "Source Sans Pro",
  "Fredoka",
]

export function CanvasFormatter() {
  const [elements, setElements] = useState<CanvasElement[]>([])
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [canvasSettings, setCanvasSettings] = useState<CanvasSettings>({
    width: 8.5,
    height: 11,
    backgroundColor: "#ffffff",
    format: "8.5x11",
    orientation: "portrait",
    unit: "in",
    dpi: 300,
  })
  const [zoom, setZoom] = useState(50)
  const [showGrid, setShowGrid] = useState(true)
  const [isExportingPng, setIsExportingPng] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [draggedElement, setDraggedElement] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [showCanvasInfo, setShowCanvasInfo] = useState(false)

  const canvasRef = useRef<HTMLDivElement>(null)

  const actualWidth =
    canvasSettings.orientation === "landscape"
      ? Math.max(canvasSettings.width, canvasSettings.height)
      : Math.min(canvasSettings.width, canvasSettings.height)
  const actualHeight =
    canvasSettings.orientation === "landscape"
      ? Math.min(canvasSettings.width, canvasSettings.height)
      : Math.max(canvasSettings.width, canvasSettings.height)

  const pixelWidth = actualWidth * canvasSettings.dpi * (zoom / 100)
  const pixelHeight = actualHeight * canvasSettings.dpi * (zoom / 100)

  const handleAddText = () => {
    const newElement: CanvasElement = {
      id: Date.now().toString(),
      type: "text",
      content: "Double click to edit",
      position: { x: 50, y: 50 },
      size: { width: 200, height: 50 },
      rotation: 0,
      fontSize: 16,
      fontFamily: "Inter",
      color: "#000000",
      backgroundColor: "transparent",
      borderRadius: 0,
      opacity: 1,
      zIndex: elements.length + 1,
    }
    setElements((prev) => [...prev, newElement])
    setSelectedElement(newElement.id)
  }

  const handleAddClipping = (clippingContent: string) => {
    const newElement: CanvasElement = {
      id: Date.now().toString(),
      type: "clipping",
      content: clippingContent,
      position: { x: 100, y: 100 },
      size: { width: 250, height: 150 },
      rotation: 0,
      backgroundColor: "#f8fafc",
      borderRadius: 8,
      opacity: 1,
      zIndex: elements.length + 1,
    }
    setElements((prev) => [...prev, newElement])
    setSelectedElement(newElement.id)
  }

  const handleElementUpdate = (id: string, updates: Partial<CanvasElement>) => {
    setElements((prev) => prev.map((el) => (el.id === id ? { ...el, ...updates } : el)))
  }

  const handleDeleteElement = (id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id))
    if (selectedElement === id) {
      setSelectedElement(null)
    }
  }

  const handleCanvasFormatChange = (format: string) => {
    const newFormat = format as keyof typeof CANVAS_FORMATS
    const dimensions = CANVAS_FORMATS[newFormat]
    setCanvasSettings((prev) => ({
      ...prev,
      format: newFormat,
      width: dimensions.width,
      height: dimensions.height,
    }))
  }

  const toggleOrientation = () => {
    setCanvasSettings((prev) => ({
      ...prev,
      orientation: prev.orientation === "portrait" ? "landscape" : "portrait",
    }))
  }

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, elementId: string) => {
      e.preventDefault()
      const element = elements.find((el) => el.id === elementId)
      if (!element) return

      const rect = e.currentTarget.getBoundingClientRect()
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
      setDraggedElement(elementId)
      setSelectedElement(elementId)
    },
    [elements],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!draggedElement || !canvasRef.current) return

      const canvasRect = canvasRef.current.getBoundingClientRect()
      const newX = e.clientX - canvasRect.left - dragOffset.x
      const newY = e.clientY - canvasRect.top - dragOffset.y

      handleElementUpdate(draggedElement, {
        position: { x: Math.max(0, newX), y: Math.max(0, newY) },
      })
    },
    [draggedElement, dragOffset],
  )

  const handleMouseUp = useCallback(() => {
    setDraggedElement(null)
    setDragOffset({ x: 0, y: 0 })
  }, [])

  const selectedEl = elements.find((el) => el.id === selectedElement)

  const handleExport = async (exportFormat: "png" | "pdf") => {
    console.log(`[v0] Starting ${exportFormat.toUpperCase()} export`)

    if (exportFormat === "png") {
      setIsExportingPng(true)
    } else {
      setIsExportingPdf(true)
    }

    // Simulate export process with realistic timing
    const exportTime = exportFormat === "pdf" ? 3000 : 2000 // PDF takes longer

    setTimeout(() => {
      if (exportFormat === "png") {
        setIsExportingPng(false)
      } else {
        setIsExportingPdf(false)
      }

      console.log(`[v0] ${exportFormat.toUpperCase()} export completed at ${actualWidth}x${actualHeight} inches`)

      // In a real implementation, this would generate and download the file
      // For now, we'll simulate a successful download
      const link = document.createElement("a")
      link.download = `canvas-export-${Date.now()}.${exportFormat}`
      link.href = "#" // Would be the actual file blob URL
      // link.click() // Uncomment to trigger actual download
    }, exportTime)
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* Sidebar - Tools and Properties */}
      <div className="w-80 border-r border-border bg-card flex flex-col overflow-y-auto">
        {/* Canvas Settings */}
        <div className="p-4 border-b border-border">
          <h3 className="font-sans font-semibold mb-4">Canvas Settings</h3>

          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label>Format</Label>
                <Select value={canvasSettings.format} onValueChange={handleCanvasFormatChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3x5">3" × 5" (Index Card)</SelectItem>
                    <SelectItem value="4x6">4" × 6" (Postcard)</SelectItem>
                    <SelectItem value="6x9">6" × 9" (Booklet)</SelectItem>
                    <SelectItem value="8.5x11">8.5" × 11" (Letter)</SelectItem>
                    <SelectItem value="11x17">11" × 17" (Tabloid)</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col justify-end">
                <Button variant="outline" size="sm" onClick={toggleOrientation}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {canvasSettings.format === "custom" && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Width</Label>
                  <Input
                    type="number"
                    value={canvasSettings.width}
                    onChange={(e) =>
                      setCanvasSettings((prev) => ({ ...prev, width: Number.parseFloat(e.target.value) || 8 }))
                    }
                  />
                </div>
                <div>
                  <Label>Height</Label>
                  <Input
                    type="number"
                    value={canvasSettings.height}
                    onChange={(e) =>
                      setCanvasSettings((prev) => ({ ...prev, height: Number.parseFloat(e.target.value) || 10 }))
                    }
                  />
                </div>
              </div>
            )}

            <div>
              <Label>Background</Label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {BACKGROUND_COLORS.map((color) => (
                  <div
                    key={color}
                    className={cn(
                      "w-6 h-6 rounded border-2 cursor-pointer",
                      canvasSettings.backgroundColor === color && "ring-2 ring-primary",
                    )}
                    style={{ backgroundColor: color }}
                    onClick={() => setCanvasSettings((prev) => ({ ...prev, backgroundColor: color }))}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tools */}
        <div className="p-4 border-b border-border">
          <h3 className="font-sans font-semibold mb-4">Add Elements</h3>

          <div className="space-y-2">
            <Button onClick={handleAddText} variant="outline" className="w-full justify-start bg-transparent">
              <Type className="h-4 w-4 mr-2" />
              Add Text
            </Button>

            <Button variant="outline" className="w-full justify-start bg-transparent">
              <ImageIcon className="h-4 w-4 mr-2" />
              Add Image
            </Button>

            <Button
              onClick={() => handleAddClipping("Sample clipping content")}
              variant="outline"
              className="w-full justify-start bg-transparent"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add from Clippings
            </Button>
          </div>
        </div>

        {/* Element Properties */}
        {selectedEl && (
          <div className="p-4 border-b border-border">
            <h3 className="font-sans font-semibold mb-4">Properties</h3>

            <div className="space-y-3">
              <div>
                <Label>Position</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="X"
                    value={selectedEl.position.x}
                    onChange={(e) =>
                      handleElementUpdate(selectedEl.id, {
                        position: { ...selectedEl.position, x: Number.parseInt(e.target.value) || 0 },
                      })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Y"
                    value={selectedEl.position.y}
                    onChange={(e) =>
                      handleElementUpdate(selectedEl.id, {
                        position: { ...selectedEl.position, y: Number.parseInt(e.target.value) || 0 },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <Label>Size</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Width"
                    value={selectedEl.size.width}
                    onChange={(e) =>
                      handleElementUpdate(selectedEl.id, {
                        size: { ...selectedEl.size, width: Number.parseInt(e.target.value) || 100 },
                      })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Height"
                    value={selectedEl.size.height}
                    onChange={(e) =>
                      handleElementUpdate(selectedEl.id, {
                        size: { ...selectedEl.size, height: Number.parseInt(e.target.value) || 50 },
                      })
                    }
                  />
                </div>
              </div>

              {selectedEl.type === "text" && (
                <>
                  <div>
                    <Label>Font Size</Label>
                    <Slider
                      value={[selectedEl.fontSize || 16]}
                      onValueChange={([value]) => handleElementUpdate(selectedEl.id, { fontSize: value })}
                      min={8}
                      max={72}
                      step={1}
                    />
                    <span className="text-xs text-muted-foreground">{selectedEl.fontSize}px</span>
                  </div>

                  <div>
                    <Label>Font Family</Label>
                    <Select
                      value={selectedEl.fontFamily}
                      onValueChange={(value) => handleElementUpdate(selectedEl.id, { fontFamily: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_FAMILIES.map((font) => (
                          <SelectItem key={font} value={font}>
                            {font}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Text Color</Label>
                    <Input
                      type="color"
                      value={selectedEl.color}
                      onChange={(e) => handleElementUpdate(selectedEl.id, { color: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div>
                <Label>Background Color</Label>
                <Input
                  type="color"
                  value={selectedEl.backgroundColor}
                  onChange={(e) => handleElementUpdate(selectedEl.id, { backgroundColor: e.target.value })}
                />
              </div>

              <div>
                <Label>Opacity</Label>
                <Slider
                  value={[selectedEl.opacity * 100]}
                  onValueChange={([value]) => handleElementUpdate(selectedEl.id, { opacity: value / 100 })}
                  min={0}
                  max={100}
                  step={1}
                />
                <span className="text-xs text-muted-foreground">{Math.round(selectedEl.opacity * 100)}%</span>
              </div>

              <Button
                onClick={() => handleDeleteElement(selectedEl.id)}
                variant="destructive"
                size="sm"
                className="w-full"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Element
              </Button>
            </div>
          </div>
        )}

        {/* Export */}
        <div className="mt-auto p-4 border-t border-border">
          <h3 className="font-sans font-semibold mb-4">Export</h3>

          <div className="space-y-2">
            <Button onClick={() => handleExport("png")} disabled={isExportingPng} className="w-full">
              {isExportingPng ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting PNG...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export PNG
                </>
              )}
            </Button>

            <Button onClick={() => handleExport("pdf")} disabled={isExportingPdf} variant="outline" className="w-full">
              {isExportingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export PDF
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Canvas Toolbar */}
        <div className="p-4 border-b border-border bg-card flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(25, zoom - 25))}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="font-mono text-sm min-w-[60px] text-center">{zoom}%</span>
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(200, zoom + 25))}>
                <ZoomIn className="h-4 w-4" />
              </Button>

              <Button variant={showGrid ? "default" : "outline"} size="sm" onClick={() => setShowGrid(!showGrid)}>
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon">
                <Save className="h-4 w-4" />
              </Button>

              <Button variant="outline" size="icon">
                <Upload className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-auto bg-muted/20 p-8">
          <div className="flex justify-center items-center min-h-full">
            <div
              ref={canvasRef}
              className={cn("relative border-2 border-border shadow-lg", showGrid && "bg-grid-pattern")}
              style={{
                width: `${pixelWidth / 4}px`,
                height: `${pixelHeight / 4}px`,
                backgroundColor: canvasSettings.backgroundColor,
                backgroundImage: showGrid ? `radial-gradient(circle, #e2e8f0 1px, transparent 1px)` : undefined,
                backgroundSize: showGrid ? "20px 20px" : undefined,
                transformOrigin: "center center",
              }}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseEnter={() => setShowCanvasInfo(true)}
              onMouseLeave={() => setShowCanvasInfo(false)}
            >
              {elements.map((element) => (
                <div
                  key={element.id}
                  className={cn(
                    "absolute cursor-move border-2 transition-all select-none",
                    selectedElement === element.id
                      ? "border-primary"
                      : "border-transparent hover:border-muted-foreground",
                  )}
                  style={{
                    left: `${element.position.x}px`,
                    top: `${element.position.y}px`,
                    width: `${element.size.width}px`,
                    height: `${element.size.height}px`,
                    transform: `rotate(${element.rotation}deg)`,
                    backgroundColor: element.backgroundColor,
                    borderRadius: `${element.borderRadius || 0}px`,
                    opacity: element.opacity,
                    zIndex: element.zIndex,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, element.id)}
                  onDoubleClick={() => {
                    if (element.type === "text") {
                      const newContent = prompt("Edit text:", element.content)
                      if (newContent !== null) {
                        handleElementUpdate(element.id, { content: newContent })
                      }
                    }
                  }}
                >
                  {element.type === "text" ? (
                    <div
                      className="w-full h-full flex items-center justify-center p-2"
                      style={{
                        fontSize: `${element.fontSize}px`,
                        fontFamily:
                          element.fontFamily === "Fredoka"
                            ? "var(--font-fredoka)"
                            : element.fontFamily === "Inter"
                              ? "var(--font-geist-sans)"
                              : element.fontFamily,
                        color: element.color,
                      }}
                    >
                      {element.content}
                    </div>
                  ) : element.type === "clipping" ? (
                    <div className="w-full h-full p-3 overflow-hidden">
                      <div className="font-serif text-sm line-clamp-6">{element.content}</div>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}

                  {/* Selection handles */}
                  {selectedElement === element.id && (
                    <>
                      <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-nw-resize" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-ne-resize" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-sw-resize" />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-se-resize" />
                    </>
                  )}
                </div>
              ))}

              {showCanvasInfo && (
                <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-mono transition-opacity">
                  {actualWidth}" × {actualHeight}" ({canvasSettings.dpi} DPI)
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
