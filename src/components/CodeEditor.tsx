"use client"

import Editor from "@monaco-editor/react"

interface CodeEditorProps {
  files: Record<string, string>
  activeFile: string
  setActiveFile: (file: string) => void
  onChange: (value: string | undefined) => void
}

export default function CodeEditor({ files, activeFile, setActiveFile, onChange }: CodeEditorProps) {
  const language = activeFile.endsWith(".tsx") || activeFile.endsWith(".ts") 
    ? "typescript" 
    : activeFile.endsWith(".css") ? "css" 
    : "html"

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1e1e1e]">
      <div className="flex overflow-x-auto bg-[#2d2d2d] no-scrollbar">
        {Object.keys(files).map((filename) => (
          <button
            key={filename}
            onClick={() => setActiveFile(filename)}
            className={`px-4 py-2 text-xs font-mono border-r border-[#1e1e1e] transition-colors ${
              activeFile === filename 
                ? "bg-[#1e1e1e] text-[#569cd6] border-t-2 border-t-[#569cd6]" 
                : "text-slate-400 hover:bg-[#333333]"
            }`}
          >
            {filename.replace("/", "")}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={files[activeFile] || ""}
          onChange={onChange}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
            automaticLayout: true,
            padding: { top: 16 },
          }}
        />
      </div>
    </div>
  )
}
