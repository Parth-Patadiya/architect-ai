"use client"

import { useState, useEffect } from "react"
import Sidebar from "@/components/Sidebar"
import CodeEditor from "@/components/CodeEditor"
import Preview from "@/components/Preview"
import Terminal from "@/components/Terminal"
import { motion, AnimatePresence } from "framer-motion"

export default function Home() {
  const [activeTab, setActiveTab] = useState("code")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [apiKey, setApiKey] = useState("")
  const [selectedModel, setSelectedModel] = useState("gemini-3-flash-preview")
  
  const [files, setFiles] = useState<Record<string, string>>({
    "/src/App.tsx": `export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center font-sans">
      <div className="text-center p-8 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-4">Architect AI</h1>
        <p className="text-slate-400">Upload an image and prompt for any React/Tailwind UI to begin.</p>
      </div>
    </div>
  )
}`,
    "/src/index.tsx": `import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const root = createRoot(document.getElementById("root")!);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);`,
    "/public/index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <div id="root"></div>
</body>
</html>`
  })
  
  const [activeFile, setActiveFile] = useState("/src/App.tsx")
  const [logs, setLogs] = useState<any[]>([])

  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_api_key")
    if (savedKey) setApiKey(savedKey)

    setLogs([
      { type: "info", message: "Architect AI initialized.", timestamp: new Date().toLocaleTimeString() },
      { type: "success", message: "Workspace ready.", timestamp: new Date().toLocaleTimeString() }
    ])
  }, [])

  useEffect(() => {
    if (apiKey) {
      localStorage.setItem("gemini_api_key", apiKey)
    } else {
      localStorage.removeItem("gemini_api_key")
    }
  }, [apiKey])

  const handleUpload = async (files: File[]) => {
    setIsLoading(true)
    
    // Read all files as data URLs (base64)
    const readPromises = files.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.readAsDataURL(file)
      })
    })

    const base64DataArray = await Promise.all(readPromises)
    setUploadedImages(prev => [...prev, ...base64DataArray])

    setLogs(prev => [...prev, { 
      type: "command", 
      message: `Uploading ${files.length} design(s)`, 
      timestamp: new Date().toLocaleTimeString() 
    }])
    
    setLogs(prev => [...prev, { 
      type: "info", 
      message: "Vision AI processing images...", 
      timestamp: new Date().toLocaleTimeString() 
    }])

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ 
          images: base64DataArray, 
          prompt: "CRITICAL: Replicate this image EXACTLY (110% fidelity). Match every detail, color, font, and 3D transform. This must be a premium, pixel-perfect React application.", 
          apiKey, 
          model: selectedModel 
        }),
        headers: { "Content-Type": "application/json" }
      })
      
      const data = await response.json()
      
      setLogs(prev => [...prev, { 
        type: "info", 
        message: "Applying self-correction heuristics...", 
        timestamp: new Date().toLocaleTimeString() 
      }])
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (data.content) {
        let extractedFiles: Record<string, string> = {}
        
        // Remove markdown code blocks if they wrap the entire response or files
        const cleanContent = data.content.replace(/```[a-z]*\n([\s\S]*?)\n```/g, '$1')
        
        const fileRegex = /<file name="([^"]+)">([\s\S]*?)<\/file>/g
        let match;
        const parseContent = cleanContent.includes('<file') ? cleanContent : data.content
        
        while ((match = fileRegex.exec(parseContent)) !== null) {
          let name = match[1]
          if (!name.startsWith('/')) name = '/' + name
          extractedFiles[name] = match[2].trim()
        }
        
        // Fallback: If no files were extracted but there's a markdown block, assume it's src/App.tsx
        if (Object.keys(extractedFiles).length === 0) {
          const mdMatch = data.content.match(/```[a-z]*\n([\s\S]*?)\n```/)
          if (mdMatch) {
            extractedFiles["/src/App.tsx"] = mdMatch[1].trim()
          }
        }
        
        if (Object.keys(extractedFiles).length > 0) {
          setFiles(prev => ({ ...prev, ...extractedFiles }))
          const firstTsx = Object.keys(extractedFiles).find(k => k.endsWith(".tsx"))
          if (firstTsx) setActiveFile(firstTsx)
        } else {
          // Fallback: Wrap raw response in a valid React component so it renders
          setFiles(prev => ({ 
            ...prev, 
            "/src/App.tsx": `export default function App() { 
  return (
    <div className="p-8 font-mono text-sm whitespace-pre-wrap bg-slate-950 text-slate-300 h-screen overflow-auto">
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg mb-4 text-red-400 font-bold">
        ⚠️ AI Response Parsing Failed (Missing XML Tags)
      </div>
      {${JSON.stringify(data.content)}}
    </div>
  ) 
}` 
          }))
          setActiveFile("/src/App.tsx")
        }
        
        setActiveTab("preview")
        setLogs(prev => [...prev, { 
          type: "success", 
          message: "Project generated successfully!", 
          timestamp: new Date().toLocaleTimeString() 
        }])
      } else if (data.error) {
        setLogs(prev => [...prev, { 
          type: "error", 
          message: data.error, 
          timestamp: new Date().toLocaleTimeString() 
        }])
      }
      } catch (err: any) {
        setLogs(prev => [...prev, { 
          type: "error", 
          message: "Failed to generate code.", 
          timestamp: new Date().toLocaleTimeString() 
        }])
      } finally {
        setIsLoading(false)
      }
  }

  const handleFeedback = async (message: string) => {
    setIsLoading(true)
    setLogs(prev => [...prev, { 
      type: "command", 
      message: `Feedback: ${message}`, 
      timestamp: new Date().toLocaleTimeString() 
    }])

    const currentCodeStr = Object.entries(files).map(([name, content]) => `<file name="${name}">\n${content}\n</file>`).join("\n")

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ 
          images: uploadedImages, 
          prompt: `CRITICAL UPDATE: Improve the code to match the image EXACTLY based on this feedback: ${message}. Ensure pixel-perfection and high-end aesthetics.`, 
          currentCode: currentCodeStr, 
          apiKey, 
          model: selectedModel 
        }),
        headers: { "Content-Type": "application/json" }
      })
      
      const data = await response.json()
      
      setLogs(prev => [...prev, { 
        type: "info", 
        message: "Regenerating based on user feedback...", 
        timestamp: new Date().toLocaleTimeString() 
      }])
      await new Promise(resolve => setTimeout(resolve, 800))
      
      if (data.content) {
        let extractedFiles: Record<string, string> = {}
        const fileRegex = /<file name="([^"]+)">([\s\S]*?)<\/file>/g
        let match;
        while ((match = fileRegex.exec(data.content)) !== null) {
          let name = match[1]
          if (!name.startsWith('/')) name = '/' + name
          extractedFiles[name] = match[2].trim()
        }
        
        if (Object.keys(extractedFiles).length > 0) {
          setFiles(prev => ({ ...prev, ...extractedFiles }))
        } else {
          setFiles(prev => ({ ...prev, "/src/App.tsx": data.content }))
        }

        setActiveTab("preview")
        setLogs(prev => [...prev, { 
          type: "success", 
          message: "Project updated successfully!", 
          timestamp: new Date().toLocaleTimeString() 
        }])
      } else if (data.error) {
        setLogs(prev => [...prev, { 
          type: "error", 
          message: data.error, 
          timestamp: new Date().toLocaleTimeString() 
        }])
      }
    } catch (err: any) {
      setLogs(prev => [...prev, { 
        type: "error", 
        message: "Failed to update code.", 
        timestamp: new Date().toLocaleTimeString() 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleRunAgent = async () => {
    if (uploadedImages.length === 0) {
      setLogs(prev => [...prev, { 
        type: "error", 
        message: "Please upload an image first before running the agent.", 
        timestamp: new Date().toLocaleTimeString() 
      }])
      return
    }

    setIsLoading(true)
    setLogs(prev => [...prev, { 
      type: "command", 
      message: "Running Autonomous Agent Review...", 
      timestamp: new Date().toLocaleTimeString() 
    }])

    const currentCodeStr = Object.entries(files).map(([name, content]) => `<file name="${name}">\n${content}\n</file>`).join("\n")

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ 
          images: uploadedImages, 
          prompt: "CRITICAL: The current output is NOT matching the image. You MUST fix it to be 100% visually identical. Focus on the 3D TILTED cards, the dark mountain/cloud backgrounds, the exact typography, and the overlapping layers. Use CSS transforms and absolute positioning to match the layout exactly.", 
          currentCode: currentCodeStr, 
          apiKey, 
          model: selectedModel 
        }),
        headers: { "Content-Type": "application/json" }
      })
      
      const data = await response.json()
      
      setLogs(prev => [...prev, { 
        type: "info", 
        message: "Agent is applying improvements...", 
        timestamp: new Date().toLocaleTimeString() 
      }])
      await new Promise(resolve => setTimeout(resolve, 800))
      
      if (data.content) {
        let extractedFiles: Record<string, string> = {}
        const fileRegex = /<file name="([^"]+)">([\s\S]*?)<\/file>/g
        let match;
        while ((match = fileRegex.exec(data.content)) !== null) {
          let name = match[1]
          if (!name.startsWith('/')) name = '/' + name
          extractedFiles[name] = match[2].trim()
        }
        
        if (Object.keys(extractedFiles).length > 0) {
          setFiles(prev => ({ ...prev, ...extractedFiles }))
        } else {
          setFiles(prev => ({ ...prev, "/src/App.tsx": data.content }))
        }

        setActiveTab("preview")
        setLogs(prev => [...prev, { 
          type: "success", 
          message: "Agent review completed and project updated!", 
          timestamp: new Date().toLocaleTimeString() 
        }])
      } else if (data.error) {
        setLogs(prev => [...prev, { 
          type: "error", 
          message: data.error, 
          timestamp: new Date().toLocaleTimeString() 
        }])
      }
    } catch (err: any) {
      setLogs(prev => [...prev, { 
        type: "error", 
        message: "Agent review failed.", 
        timestamp: new Date().toLocaleTimeString() 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async () => {
    setIsLoading(true)
    setLogs(prev => [...prev, { 
      type: "command", 
      message: "Exporting to React/Vite project...", 
      timestamp: new Date().toLocaleTimeString() 
    }])

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        body: JSON.stringify({ files }),
        headers: { "Content-Type": "application/json" }
      })
      
      const data = await response.json()
      
      if (data.success) {
        setLogs(prev => [...prev, { 
          type: "success", 
          message: `Project exported successfully to ${data.path}!`, 
          timestamp: new Date().toLocaleTimeString() 
        }])
      } else {
        throw new Error(data.error || "Unknown export error")
      }
    } catch (err: any) {
      setLogs(prev => [...prev, { 
        type: "error", 
        message: err.message || "Failed to export project.", 
        timestamp: new Date().toLocaleTimeString() 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex h-screen bg-background overflow-hidden">
      <Sidebar 
        onUpload={handleUpload} 
        onFeedback={handleFeedback}
        onRunAgent={handleRunAgent}
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isLoading={isLoading}
        uploadedImages={uploadedImages}
        apiKey={apiKey}
        setApiKey={setApiKey}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Project:</span>
            <span className="text-sm font-semibold">vision-to-code-v1</span>
          </div>
          <button 
            onClick={handleExport}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-1.5 bg-secondary text-secondary-foreground text-sm rounded-lg hover:bg-secondary/80 disabled:opacity-50 transition-colors"
          >
            Export to Vite/React
          </button>
        </header>

        <div className="flex-1 flex min-h-0 relative">
          <AnimatePresence mode="wait">
            {activeTab === "code" && (
              <motion.div 
                key="code"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0"
              >
                <CodeEditor 
                  files={files} 
                  activeFile={activeFile}
                  setActiveFile={setActiveFile}
                  onChange={(val) => setFiles(prev => ({ ...prev, [activeFile]: val || "" }))} 
                />
              </motion.div>
            )}

            {activeTab === "preview" && (
              <motion.div 
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 p-4 bg-muted/20"
              >
                <Preview files={files} />
                {isLoading && (
                    <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        <p className="text-sm font-medium animate-pulse">Architect AI is building...</p>
                      </div>
                    </div>
                  )}
              </motion.div>
            )}

            {activeTab === "terminal" && (
              <motion.div 
                key="terminal"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute inset-0"
              >
                <div className="h-full flex flex-col">
                   <div className="flex-1 overflow-auto bg-black/50 p-4 font-mono text-sm">
                      <Terminal logs={logs} />
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Terminal at bottom */}
        {activeTab !== "terminal" && (
          <Terminal logs={logs} />
        )}
      </div>
    </main>
  )
}
