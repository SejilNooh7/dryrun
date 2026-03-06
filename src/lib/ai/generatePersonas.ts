export async function generatePersonas(productDescription: string): Promise<any[]> {
    try {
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
              content: "You generate realistic consumer personas."
            },
            {
              role: "user",
              content: `Generate exactly 3 realistic customer personas for this product.
  
  Product: ${productDescription}
  
  Return ONLY valid JSON in this format:
  
  [
  {
  "name": "Persona Name",
  "profile": "Short demographic description",
  "feedback": "Opinion about the product",
  "purchase_likelihood": number between 60 and 90
  }
  ]`
            }
          ]
        })
      });
  
      const data = await response.json();
  
      console.log("Groq response:", data);
  
      const text = data?.choices?.[0]?.message?.content;
  
      if (!text) return [];
  
      const personas = JSON.parse(text);
  
      return personas;
  
    } catch (error) {
      console.error("Error generating personas:", error);
      return [];
    }
  }