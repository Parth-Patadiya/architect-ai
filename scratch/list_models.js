const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log("No GEMINI_API_KEY found");
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // There isn't a direct listModels in the standard SDK easily accessible?
    // Actually, there is an admin/management API but not in the basic SDK.
    console.log("SDK initialized. Attempting to call gemini-1.5-flash...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("Model object created:", !!model);
  } catch (e) {
    console.error("Error:", e);
  }
}

listModels();
