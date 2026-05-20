import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function POST(req: Request) {
  try {
    const { files } = await req.json()
    if (!files) throw new Error("No files provided for export")

    // Determine export directory
    const exportDir = path.join(process.cwd(), "generated-project")

    // Create directory if it doesn't exist
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true })
    }

    // Write a basic Vite React setup if package.json doesn't exist in files
    if (!files["/package.json"] && !files["package.json"]) {
      const packageJson = {
        name: "generated-project",
        private: true,
        version: "0.0.0",
        type: "module",
        scripts: {
          dev: "vite",
          build: "tsc && vite build",
          preview: "vite preview"
        },
        dependencies: {
          react: "^18.2.0",
          "react-dom": "^18.2.0"
        },
        devDependencies: {
          "@types/react": "^18.2.66",
          "@types/react-dom": "^18.2.22",
          "@vitejs/plugin-react": "^4.2.1",
          autoprefixer: "^10.4.19",
          postcss: "^8.4.38",
          tailwindcss: "^3.4.3",
          typescript: "^5.2.2",
          vite: "^5.2.0"
        }
      }
      fs.writeFileSync(path.join(exportDir, "package.json"), JSON.stringify(packageJson, null, 2))
    }

    if (!files["/vite.config.ts"] && !files["vite.config.ts"]) {
      const viteConfig = `
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
`
      fs.writeFileSync(path.join(exportDir, "vite.config.ts"), viteConfig)
    }

    if (!files["/tailwind.config.js"] && !files["tailwind.config.js"]) {
      const tailwindConfig = `
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`
      fs.writeFileSync(path.join(exportDir, "tailwind.config.js"), tailwindConfig)
    }

    if (!files["/postcss.config.js"] && !files["postcss.config.js"]) {
      const postcssConfig = `
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`
      fs.writeFileSync(path.join(exportDir, "postcss.config.js"), postcssConfig)
    }
    
    if (!files["/src/index.css"] && !files["src/index.css"]) {
      const srcDir = path.join(exportDir, "src")
      if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir, { recursive: true })
      
      const indexCss = `
@tailwind base;
@tailwind components;
@tailwind utilities;
`
      fs.writeFileSync(path.join(srcDir, "index.css"), indexCss)
    }

    // Write all AI generated files to disk
    for (const [filePath, content] of Object.entries(files)) {
      // Normalize path
      let cleanPath = filePath
      if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1)
      
      const fullPath = path.join(exportDir, cleanPath)
      const dir = path.dirname(fullPath)
      
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      
      fs.writeFileSync(fullPath, content as string)
    }

    return NextResponse.json({ success: true, path: exportDir })
  } catch (error: any) {
    console.error("Export Error:", error)
    return NextResponse.json({ error: "Failed to export project: " + error.message }, { status: 500 })
  }
}
