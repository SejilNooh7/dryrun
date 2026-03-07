import { Persona, Variant, SimulationInput } from "../types";

export async function generateStrategicInsights(
  simulationInput: SimulationInput,
  variants: Variant[],
  personas: Persona[]
) {
  try {
    const variantSummary = variants
      .map(
        (v) =>
          `- ${v.variant_name}: Sentiment ${v.sentiment_score}%, Purchase ${v.purchase_likelihood}%, Risk ${v.risk_score}%`
      )
      .join("\n");

    const personaFeedback = personas
      .map(
        (p) =>
          `${p.persona_name} (Purchase likelihood: ${p.purchase_likelihood}%): "${p.feedback}"`
      )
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
                "You are a strategic product advisor. Provide actionable insights based on market analysis, customer feedback, and variant performance data.",
            },
            {
              role: "user",
              content: `Based on this product simulation analysis, provide strategic insights.

PRODUCT DETAILS:
- Name: ${simulationInput.product_name}
- Description: ${simulationInput.product_description}
- Target Market: ${simulationInput.target_market}
- Price Range: ${simulationInput.price_range}
- Launch Scenario: ${simulationInput.scenario_type}
- Industry: ${simulationInput.industry_domain}

VARIANT PERFORMANCE:
${variantSummary}

CUSTOMER PERSONAS & FEEDBACK:
${personaFeedback}

Analyze this data and provide strategic insights in this JSON format:
{
  "strengths": [
    "strength 1 based on variant performance and persona feedback",
    "strength 2",
    "strength 3 or 4 key strengths"
  ],
  "risks": [
    "risk 1 - specific market or positioning risk",
    "risk 2",
    "risk 3 potential challenges"
  ],
  "recommendations": "A comprehensive launch strategy recommendation considering the target market, variant positioning, persona feedback, and market scenario. Include specific actions and prioritization."
}

Focus on:
1. Which variants resonate most with target personas
2. Market fit based on price positioning
3. Competitive advantages and vulnerabilities
4. Launch timing and messaging strategy
5. Customer segment alignment

Return ONLY valid JSON, no other text.`,
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;

    if (!text) {
      throw new Error("No response from insights generation");
    }

    const insights = JSON.parse(text);

    return {
      strengths: insights.strengths || [],
      risks: insights.risks || [],
      recommendations: insights.recommendations || "",
    };
  } catch (error) {
    console.error("Error generating strategic insights:", error);
    return {
      strengths: [],
      risks: [],
      recommendations: "",
    };
  }
}
