"use client"

import { Send, Sparkles } from "lucide-react"
import { useState } from "react"

interface FeedbackInputProps {
  onSendMessage: (message: string) => void
  isLoading?: boolean
}

export default function FeedbackInput({ onSendMessage, isLoading }: FeedbackInputProps) {
  const [message, setMessage] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !isLoading) {
      onSendMessage(message)
      setMessage("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-border bg-card/80 backdrop-blur-sm">
      <div className="relative">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Suggest changes to the AI..."
          className="w-full bg-muted/50 border border-border rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="absolute right-2 top-1.5 p-1.5 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
          disabled={!message.trim() || isLoading}
        >
          {isLoading ? (
            <Sparkles className="w-4 h-4 animate-pulse" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground text-center">
        Architect AI will regenerate the code based on your feedback.
      </p>
    </form>
  )
}
