"use client"

import { Upload, Play, RotateCcw, Files, Code2, Globe, Terminal as TerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import FeedbackInput from "./FeedbackInput"

interface SidebarProps {
  onUpload: (files: File[]) => void
  onFeedback: (message: string) => void
  activeTab: string
  setActiveTab: (tab: string) => void
  isLoading?: boolean
  uploadedImages?: string[]
  onRunAgent: () => void
  apiKey: string
  setApiKey: (key: string) => void
  selectedModel: string
  onModelChange: (model: string) => void
}

export default function Sidebar({ onUpload, onFeedback, activeTab, setActiveTab, isLoading, uploadedImages = [], onRunAgent, apiKey, setApiKey, selectedModel, onModelChange }: SidebarProps) {
  const tabs = [
    { id: "code", icon: Code2, label: "Code" },
    { id: "preview", icon: Globe, label: "Preview" },
    { id: "terminal", icon: TerminalIcon, label: "Terminal" },
  ]

  return (
    <aside className="w-16 lg:w-64 border-r border-border h-screen bg-card flex flex-col flex-shrink-0 transition-all">
      <div className="p-4 flex items-center gap-3 border-b border-border">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Code2 className="text-primary-foreground w-5 h-5" />
        </div>
        <span className="font-bold hidden lg:block">Architect AI</span>
      </div>

      <div className="p-4 flex flex-col gap-4">
        <label className="group relative flex flex-col items-center justify-center w-full min-h-32 border-2 border-dashed border-muted rounded-xl hover:border-primary/50 transition-all cursor-pointer bg-muted/20 overflow-hidden p-2">
          {uploadedImages && uploadedImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 w-full h-full">
              {uploadedImages.map((img, idx) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img key={idx} src={img} alt={`Upload ${idx + 1}`} className="w-full h-16 object-cover rounded-md" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors mb-2" />
              <p className="text-xs text-muted-foreground hidden lg:block">Upload Images</p>
            </div>
          )}
          <input 
            type="file" 
            multiple
            className="hidden" 
            accept="image/*" 
            onChange={(e) => {
              if (e.target.files?.length) {
                onUpload(Array.from(e.target.files))
              }
            }} 
          />
        </label>
      </div>


      <nav className="flex-1 px-2 space-y-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
              activeTab === tab.id 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <tab.icon className="w-5 h-5" />
            <span className="hidden lg:block font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-4">
        <div className="hidden lg:block">
          <label className="text-xs font-semibold text-muted-foreground mb-2 block">Model Selection</label>
          <select 
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none"
          >
            <option value="gemini-3-flash-preview">Gemini 3 Flash (Fast - High Quota)</option>
            <option value="gemini-3.1-flash-lite-preview">Gemini 3.1 Flash-Lite (Lightweight)</option>
            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Stable)</option>
            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Advanced - May hit quota)</option>
            <option value="gemini-2.5-pro">Gemini 2.5 Pro (Standard)</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-2 block hidden lg:block">Gemini API Key</label>
        <input
          type="password"
          placeholder="Paste API Key here"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
        <p className="text-[9px] text-muted-foreground mt-1 hidden lg:block">
          Required for real AI generation.
        </p>
      </div>
    </div>

    <div className="mt-auto border-t border-border">
        <FeedbackInput onSendMessage={onFeedback} isLoading={isLoading} />
        <div className="p-4 border-t border-border">
          <button 
            onClick={onRunAgent}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Play className="w-4 h-4 fill-current" />
            <span className="hidden lg:block">Run Agent</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
