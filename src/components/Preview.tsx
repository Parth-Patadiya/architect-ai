import { 
  SandpackProvider, 
  SandpackPreview,
  SandpackCodeEditor,
  SandpackLayout,
  SandpackThemeProvider
} from "@codesandbox/sandpack-react"

interface PreviewProps {
  files: Record<string, string>
}

export default function Preview({ files }: PreviewProps) {
  return (
    <div className="flex-1 h-full rounded-lg overflow-hidden border border-border shadow-2xl relative bg-[#1e1e1e]">
      <SandpackProvider
        template="react-ts"
        theme="dark"
        files={files}
        options={{
          visibleFiles: ["/src/App.tsx"],
          activeFile: "/src/App.tsx",
        }}
        customSetup={{
          dependencies: {
            "lucide-react": "latest",
            "framer-motion": "latest",
            "clsx": "latest",
            "tailwind-merge": "latest",
            "lucide": "latest"
          },
          entry: "/src/index.tsx"
        }}
      >
        <SandpackLayout style={{ height: "100%", border: "none" }}>
          <SandpackPreview 
            style={{ height: "100%" }} 
            showNavigator={true}
          />
        </SandpackLayout>
      </SandpackProvider>
    </div>
  )
}
