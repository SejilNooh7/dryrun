export async function generateProductImage(
  prompt: string,
  baseImageUrl?: string | undefined
): Promise<string | null> {
  try {
    const response = await fetch("http://localhost:5000/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt, imageUrl: baseImageUrl ?? null })
    })

    if (!response.ok) {
      const text = await response.text()
      console.error("Backend image generation error:", text)
      return null
    }

    const data = await response.json()

    return data.image_url ?? null
  } catch (error) {
    console.error("Image generation failed:", error)
    return null
  }
}