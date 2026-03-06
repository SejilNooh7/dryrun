import { Persona, Variant } from "../types";

export async function generateInsights(
  persona: Persona,
  variant: Variant
)  {

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You simulate consumer purchase decisions."
          },
          {
            role: "user",
            content: `Persona: ${persona.profile_description}
  Product Variant: ${variant.description}
  
  Evaluate sentiment, purchase likelihood, and risk (0-100).
  
  Return JSON:
  {
  sentiment: number,
  purchase: number,
  risk: number
  }`
          }
        ]
      })
    })
  
    const data = await response.json()
    return JSON.parse(data.choices[0].message.content)
  }