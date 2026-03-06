export interface Simulation {
  id: string;
  product_name: string;
  product_description: string;
  target_market: string;
  price_range: string;
  scenario_type: string;
  industry_domain: string;
  product_image_url?: string;
  best_variant_id?: string;
  overall_score: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface Variant {
  id: string
  variant_name: string
  description: string
  sentiment_score: number
  purchase_likelihood: number
  risk_score: number
  overall_score: number
  image_url?: string
}

export interface Persona {
  id: string;
  simulation_id: string;
  persona_name: string;
  profile_description: string;
  feedback: string;
  purchase_likelihood: number;
  created_at: string;
}

export interface Insight {
  id: string;
  simulation_id: string;
  strengths: string[];
  risks: string[];
  recommendations: string;
  created_at: string;
}

export interface SimulationInput {
  product_name: string;
  product_description: string;
  target_market: string;
  price_range: string;
  scenario_type: string;
  industry_domain: string;
  product_image_url?: string;
}
