const express = require("express")
const cors = require("cors")
const axios = require("axios")
const dotenv = require("dotenv")
dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const NANOBANANA_BASE_URL = "https://banana2api.com"

// Helper to sleep between polling attempts
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Free fallback image (no API key) when NanoBanana
// is unavailable or out of credits.
function fallbackImageUrl(prompt) {
  const seed = encodeURIComponent(
    prompt || Math.random().toString(36).slice(2)
  )
  // Deterministic placeholder based on prompt
  return `https://picsum.photos/seed/${seed}/1024/768`
}

app.post("/generate-image", async (req, res) => {
  try {
    const { prompt, imageUrl: baseImageUrl } = req.body

    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt" })
    }

    if (!process.env.NANOBANANA_API_KEY) {
      return res
        .status(500)
        .json({ error: "NANOBANANA_API_KEY is not configured on the server" })
    }

    console.log("Generating image with NanoBanana for prompt:", prompt, "base image:", baseImageUrl)

    // 1) Create generation task (text-to-image or edit, depending on baseImageUrl)
    const payload = baseImageUrl
      ? {
          type: "edit",
          prompt,
          images: [baseImageUrl],
          aspect_ratio: "16:9",
          resolution: "1k"
        }
      : {
          prompt,
          aspect_ratio: "16:9",
          resolution: "1k"
        }

    const generateResponse = await axios.post(
      `${NANOBANANA_BASE_URL}/api/generate`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.NANOBANANA_API_KEY}`,
          "Content-Type": "application/json"
        },
        validateStatus: () => true
      }
    )

    // If NanoBanana is out of credits, fall back to a free placeholder
    if (generateResponse.status === 402) {
      console.warn(
        "NanoBanana returned 402 (no credit). Falling back to placeholder image."
      )
      const imageUrl = fallbackImageUrl(prompt)
      return res.json({ image_url: imageUrl, fallback: true })
    }

    if (generateResponse.status !== 200 || !generateResponse.data?.data) {
      console.error(
        "NanoBanana generate error:",
        generateResponse.status,
        generateResponse.data
      )
      return res.status(generateResponse.status || 500).json({
        error:
          generateResponse.data?.message ||
          generateResponse.data?.error ||
          "NanoBanana generate failed"
      })
    }

    const taskId = generateResponse.data.data.task_id

    if (!taskId) {
      console.error("NanoBanana missing task_id:", generateResponse.data)
      return res.status(500).json({ error: "NanoBanana did not return task_id" })
    }

    // 2) Poll status until SUCCESS (or failure/timeout)
    const maxAttempts = 15
    const delayMs = 2000
    let imageUrl = null

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const statusResponse = await axios.get(
        `${NANOBANANA_BASE_URL}/api/status`,
        {
          params: { task_id: taskId },
          headers: {
            Authorization: `Bearer ${process.env.NANOBANANA_API_KEY}`
          },
          validateStatus: () => true
        }
      )

      const data = statusResponse.data
      const status = data?.data?.status

      console.log("NanoBanana status:", status)

      if (status === "SUCCESS") {
        const urls = data.data.response
        if (Array.isArray(urls) && urls.length > 0) {
          imageUrl = urls[0]
        }
        break
      }

      if (status === "FAILED") {
        console.error("NanoBanana task failed:", data)
        return res.status(500).json({ error: "NanoBanana generation failed" })
      }

      // Still in progress; wait and poll again
      await sleep(delayMs)
    }

    if (!imageUrl) {
      console.error("NanoBanana did not return an image URL in time")
      return res
        .status(504)
        .json({ error: "Image generation timed out, please try again" })
    }

    res.json({ image_url: imageUrl })
  } catch (error) {
    console.error("Image generation failed:", error)
    res.status(500).json({ error: "Image generation failed (server error)" })
  }
})

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})