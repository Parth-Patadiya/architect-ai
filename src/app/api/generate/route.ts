import { NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

export async function POST(req: Request) {
  try {
    const { images, prompt, currentCode, apiKey, model: requestedModel } = await req.json()
    console.log("AI prompt received:", prompt)

    const effectiveApiKey = (apiKey || process.env.GEMINI_API_KEY)?.trim()

    if (effectiveApiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey: effectiveApiKey })
        // Default to Gemini 3 Flash as requested
        const modelName = requestedModel || "gemini-3-flash-preview"
        
        let parts: any[] = []
        
        let fullPrompt = `You are a World-Class UI/UX Engineer. Your absolute priority is to REPLICATE THE IMAGE VISUALLY 100%. 

VISUAL FIDELITY RULES:
1. 3D TRANSFORMS: If cards or elements are tilted, YOU MUST use \`transform: rotateX() rotateY() skew()\` and \`perspective\`. DO NOT ignore the 3D depth.
2. BACKGROUNDS: If there is a complex background (mountains, clouds, textures), use a high-quality placeholder from Unsplash that matches the theme.
3. TYPOGRAPHY: Use Google Fonts for the exact font weight and style.
4. COLORS: Use the exact hex codes from the image. Use arbitrary Tailwind values: \`bg-[#hex]\`.

OUTPUT FORMAT (STRICT):
YOUR ENTIRE RESPONSE MUST CONSIST ONLY OF <file> TAGS.
<file name="src/App.tsx">
...
</file>

ARCHITECTURE:
- Break into reusable components in \`src/components/\`.
- Use \`src/App.tsx\` as the main assembly.
- Use Lucide icons.

${prompt}`

        if (currentCode) {
          fullPrompt += "\n\nCurrent Code:\n" + currentCode
        }
        
        // Add text prompt first
        parts.push({ text: fullPrompt })

        // Add images if any
        if (images && Array.isArray(images)) {
          images.forEach(img => {
            if (img.startsWith("data:image")) {
              const mimeType = img.split(';')[0].split(':')[1]
              const data = img.split(',')[1]
              parts.push({ inlineData: { data, mimeType } })
            }
          })
        }
        
        const result = await ai.models.generateContent({
          model: modelName,
          contents: [{ role: "user", parts }]
        })

        const text = result.text || ""
        
        return NextResponse.json({ content: text })
      } catch (e: any) {
        console.error("Gemini API Error:", e)
        
        let availableModels = ""
        let errorMsg = "Gemini API Error: " + e.message
        
        if (e.message?.includes("429") || e.message?.includes("Quota")) {
          errorMsg = "Quota Exceeded: Please try switching to a 'Flash' model in the sidebar."
        }

        try {
          const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${effectiveApiKey}`)
          const modelsData = await modelsRes.json()
          if (modelsData.models) {
             const names = modelsData.models.map((m: any) => m.name.replace('models/', '')).join(", ")
             availableModels = `\n\nAvailable models for your API Key: ${names}`
          }
        } catch (diagErr) {}

        return NextResponse.json({ 
          error: errorMsg + availableModels
        }, { status: 500 })
      }
    }

    return NextResponse.json({ 
      error: "No GEMINI_API_KEY found." 
    }, { status: 400 })

  } catch (error) {
    console.error("Server Error:", error)
    return NextResponse.json({ error: "Failed to generate code" }, { status: 500 })
  }
}
