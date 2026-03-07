const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

// Pollinations AI: free, no API key. Image URL is the prompt encoded in the path.
// Keep prompt short so the final URL stays under ~2000 chars (browser/server limits).
const MAX_PROMPT_LENGTH = 500

app.post("/generate-image", (req, res) => {
  try {
    const { prompt } = req.body

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing prompt" })
    }

    const shortPrompt =
      prompt.length <= MAX_PROMPT_LENGTH
        ? prompt
        : prompt.slice(0, MAX_PROMPT_LENGTH).trim() + "…"

    const imageUrl =
      "https://image.pollinations.ai/prompt/" + encodeURIComponent(shortPrompt)

    console.log("Pollinations image URL (prompt length):", shortPrompt.length)
    res.json({ image_url: imageUrl })
  } catch (error) {
    console.error("Image generation failed:", error)
    res.status(500).json({ error: "Image generation failed (server error)" })
  }
})

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})