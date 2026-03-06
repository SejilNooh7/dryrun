import { Persona, Variant } from "../types";

export async function generateInsights(
  personas: Persona[],
  variants: Variant[]
) {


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
            content: "You are a product strategy advisor."
          },
          {
            role: "user",
            content: `Analyze these personas and variant scores.
  
  Personas:
  ${JSON.stringify(personas)}
  
  Variants:
  ${JSON.stringify(variants)}
  
  Return:
  
  {
  strengths: [],
  risks: [],
  recommendation: ""
  }`
          }
        ]
      })
    })
  
    const data = await response.json()
    return JSON.parse(data.choices[0].message.content)
  }