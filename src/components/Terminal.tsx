"use client"

import { Terminal as TerminalIcon } from "lucide-react"

interface Log {
  type: "info" | "error" | "success" | "command"
  message: string
  timestamp: string
}

interface TerminalProps {
  logs: Log[]
}

export default function Terminal({ logs }: TerminalProps) {
  return (
    <div className="h-48 border-t border-border bg-black/90 font-mono text-sm overflow-hidden flex flex-col">
      <div className="flex items-center gap-2 px-4 py-1 bg-muted/50 border-b border-border">
        <TerminalIcon className="w-3 h-3" />
        <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Terminal</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-1">
            <span className="text-muted-foreground shrink-0">[{log.timestamp}]</span>
            <span className={cn(
              log.type === "info" && "text-blue-400",
              log.type === "error" && "text-red-400",
              log.type === "success" && "text-green-400",
              log.type === "command" && "text-primary font-bold"
            )}>
              {log.type === "command" && "$ "}
              {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-muted-foreground/50 italic">No activity logs...</div>
        )}
      </div>
    </div>
  )
}

import { cn } from "@/lib/utils"
