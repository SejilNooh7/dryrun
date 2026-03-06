export async function generateVariants(productDescription: string) {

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
            content: "You are a product design expert."
          },
          {
            role: "user",
            content: `Generate 3 product variants for this product.
  
  Product: ${productDescription}
  
  Return JSON format:
  
  [
  { "name": "", "description": "" }
  ]`
          }
        ]
      })
    })
  
    const data = await response.json()
    return JSON.parse(data.choices[0].message.content)
  }