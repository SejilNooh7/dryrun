import { Variant, SimulationInput, Persona } from "../types";

export async function analyzeVariantPerformance(
  simulationInput: SimulationInput,
  variants: Variant[],
  personas: Persona[]
): Promise<Variant[]> {
  try {
    const variantDescriptions = variants
      .map(
        (v, i) =>
          `Variant ${i + 1} (${v.variant_name}): ${v.description}`
      )
      .join("\n");

    const personaDescriptions = personas
      .map((p) => `${p.persona_name}: ${p.profile_description}`)
      .join("\n");

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content:
                "You are a product market analyst. Analyze product variants based on market fit, customer personas, and positioning. Return scores between 0-100.",
            },
            {
              role: "user",
              content: `Analyze the market performance of these product variants based on the product details and target personas.

Product: ${simulationInput.product_name}
Description: ${simulationInput.product_description}
Target Market: ${simulationInput.target_market}
Price Range: ${simulationInput.price_range}
Scenario: ${simulationInput.scenario_type}
Industry: ${simulationInput.industry_domain}

Variants:
${variantDescriptions}

Target Personas:
${personaDescriptions}

For each variant, analyze and return a JSON array with this structure:
[
  {
    "variant_name": "Premium Edition",
    "sentiment_score": number (0-100, customer sentiment about the variant),
    "purchase_likelihood": number (0-100, probability customers would buy this variant),
    "risk_score": number (0-100, market risk for this variant)
  },
  ...
]

Consider:
- How well each variant aligns with the target market
- Price positioning relative to features
- Market saturation and competitive landscape
- Customer feedback from personas
- Launch scenario fit

Return ONLY the JSON array, no other text.`,
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) {
      console.error("No response from variant analysis");
      return variants;
    }

    const scores = JSON.parse(text);

    const updatedVariants = variants.map((variant, index) => {
      const score = scores[index];
      if (!score) return variant;

      const overallScore =
        (score.sentiment_score +
          score.purchase_likelihood +
          (100 - score.risk_score)) /
        3;

      return {
        ...variant,
        sentiment_score: Math.round(score.sentiment_score),
        purchase_likelihood: Math.round(score.purchase_likelihood),
        risk_score: Math.round(score.risk_score),
        overall_score: Math.round(overallScore),
      };
    });

    console.log("Analyzed variants:", updatedVariants);
    return updatedVariants;
  } catch (error) {
    console.error("Error analyzing variant performance:", error);
    return variants;
  }
}
