export async function generateVariantImage(prompt: string) {

    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${import.meta.env.VITE_REPLICATE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        version: "stable-diffusion-xl",
        input: {
          prompt: prompt
        }
      })
    });
  
    const data = await response.json();
  
    return data.output[0];
  }