import { supabase } from '../lib/supabase';
import { SimulationInput, Variant, Persona, Insight } from '../lib/types';
import { generatePersonas } from "../lib/ai/generatePersonas";
import { generateVariantImage } from "../lib/ai/generateVariantImage";
import { generateProductImage } from "../lib/ai/generateProductImage";



export const generateProductVariants = async (
  simulationId: string,
  input: SimulationInput
): Promise<Variant[]> => {

  await new Promise((resolve) => setTimeout(resolve, 2000));

  const variantNames = ['Premium Edition', 'Value Edition', 'Modern Edition'];

  const variantDescriptions = [
    'Elevated design with premium materials and sophisticated aesthetics',
    'Cost-effective solution optimized for maximum value and practicality',
    'Contemporary styling with cutting-edge features and bold design',
  ];

  const variants: Variant[] = [];

  for (let i = 0; i < 3; i++) {
    let imagePrompt: string;

    if (input.product_image_url) {
      const styleModifications = [
        'with premium materials, luxurious finishes, elegant details, high-end aesthetic',
        'with affordable materials, practical design, simplified features, budget-friendly look',
        'with modern materials, contemporary styling, bold colors, trendy aesthetic'
      ];
      imagePrompt = `${input.product_description} ${styleModifications[i]}, professional product photography, studio lighting, white background`;
    } else {
      imagePrompt = `${variantNames[i]} product design, ${input.product_description}, studio product photography, modern lighting`;
    }

    const imageUrl = await generateProductImage(imagePrompt, input.product_image_url);
    console.log("Generated variant image URL:", imageUrl)
    const sentimentScore = Math.random() * 30 + 70;
    const purchaseLikelihood = Math.random() * 25 + 65;
    const riskScore = Math.random() * 30 + 20;

    const overallScore =
      (sentimentScore + purchaseLikelihood + (100 - riskScore)) / 3;

    const { data, error } = await supabase
      .from('variants')
      .insert({
        simulation_id: simulationId,
        variant_name: variantNames[i],
        description: variantDescriptions[i],
        image_url: imageUrl,   // ✅ correctly placed
        sentiment_score: sentimentScore,
        purchase_likelihood: purchaseLikelihood,
        risk_score: riskScore,
        overall_score: overallScore,
      })
      .select()
      .single();

    if (error) throw error;
    if (data) variants.push(data);
  }

  return variants;
};

export const generateCustomerPersonas = async (
  simulationId: string,
  input: SimulationInput
): Promise<Persona[]> => {

  const aiPersonas = await generatePersonas(input.product_description);

  console.log("AI Personas:", aiPersonas);

  const personas: Persona[] = [];

  for (const persona of aiPersonas) {

    const { data, error } = await supabase
      .from("personas")
      .insert({
        simulation_id: simulationId,
        persona_name: persona.name,
        profile_description: persona.profile,
        feedback: persona.feedback,
        purchase_likelihood: persona.purchase_likelihood
      })
      .select()
      .single();

    if (error) throw error;
    if (data) personas.push(data);
  }

  return personas;
};
export const evaluateProductVariants = async (
  simulationId: string,
  variants: Variant[]
): Promise<Insight> => {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const strengths = [
    'Strong premium aesthetic appeal across all demographics',
    'Clear value proposition aligned with target market',
    'Modern design language resonates with urban professionals',
    'Competitive pricing strategy for the quality offered',
  ];

  const risks = [
    'Price sensitivity detected in budget-conscious segments',
    'Market saturation in premium category may limit growth',
    'Younger demographics may prefer more affordable alternatives',
  ];

  const recommendations =
    'Consider launching with the Premium Edition as the flagship product while developing a more accessible tier. Focus marketing efforts on urban professionals aged 28-40. Monitor competitor pricing and adjust strategy accordingly.';

  const { data, error } = await supabase
    .from('insights')
    .insert({
      simulation_id: simulationId,
      strengths,
      risks,
      recommendations,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const createSimulation = async (input: SimulationInput) => {
  const { data, error } = await supabase
    .from('simulations')
    .insert({
      ...input,
      status: 'pending',
      overall_score: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateSimulation = async (
  id: string,
  updates: Partial<{ status: string; overall_score: number; best_variant_id: string }>
) => {
  const { data, error } = await supabase
    .from('simulations')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getSimulation = async (id: string) => {
  const { data, error } = await supabase
    .from('simulations')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const getAllSimulations = async () => {
  const { data, error } = await supabase
    .from('simulations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const getVariants = async (simulationId: string) => {
  const { data, error } = await supabase
    .from('variants')
    .select('*')
    .eq('simulation_id', simulationId)
    .order('overall_score', { ascending: false });

  if (error) throw error;
  return data;
};

export const getPersonas = async (simulationId: string) => {
  const { data, error } = await supabase
    .from('personas')
    .select('*')
    .eq('simulation_id', simulationId);

  if (error) throw error;
  return data;
};

export const getInsights = async (simulationId: string) => {
  const { data, error } = await supabase
    .from('insights')
    .select('*')
    .eq('simulation_id', simulationId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const clearAllSimulations = async () => {
  // Delete dependent records first to avoid foreign key constraints,
  // then delete simulations themselves.
  const tables = ['variants', 'personas', 'insights', 'simulations'] as const;

  for (const table of tables) {
    const { error } = await supabase
      .from(table)
      .delete()
      // Delete all rows by selecting every non-null id
      .not('id', 'is', null);

    if (error) throw error;
  }
};
