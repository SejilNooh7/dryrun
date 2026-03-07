import { useState, useEffect } from 'react';
import { Simulation, Variant, Persona, Insight, SimulationInput } from '../lib/types';
import * as api from '../services/api';
import { generatePersonas } from "../lib/ai/generatePersonas";

export const useSimulations = () => {
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const fetchSimulations = async () => {
    try {
      setLoading(true);
      const data = await api.getAllSimulations();
      setSimulations(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch simulations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulations();
  }, []);

  const clearHistory = async () => {
    try {
      setClearing(true);
      await api.clearAllSimulations();
      await fetchSimulations();
    } finally {
      setClearing(false);
    }
  };

  return { simulations, loading, error, refetch: fetchSimulations, clearHistory, clearing };
};

export const useSimulation = (id: string | null) => {
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [insights, setInsights] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSimulationData = async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [simData, variantsData, personasData, insightsData] = await Promise.all([
        api.getSimulation(id),
        api.getVariants(id),
        api.getPersonas(id),
        api.getInsights(id),
      ]);

      setSimulation(simData);
      setVariants(variantsData || []);
      setPersonas(personasData || []);
      setInsights(insightsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch simulation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulationData();
  }, [id]);

  return { simulation, variants, personas, insights, loading, error, refetch: fetchSimulationData };
};

export const useRunSimulation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async (input: SimulationInput): Promise<string | null> => {
    try {
      setLoading(true);
      setError(null);

      const simulation = await api.createSimulation(input);

      await api.updateSimulation(simulation.id, { status: 'processing' });

      const [variants, personas] = await Promise.all([
        api.generateProductVariants(simulation.id, input),
        api.generateCustomerPersonas(simulation.id, input),
      ]);

      await api.evaluateProductVariants(simulation.id, input, variants, personas);

      const refreshedVariants = await api.getVariants(simulation.id);

      const bestVariant = refreshedVariants.reduce((best, current) =>
        current.overall_score > best.overall_score ? current : best
      );

      const overallScore = refreshedVariants.reduce((sum, v) => sum + v.overall_score, 0) / refreshedVariants.length;

      await api.updateSimulation(simulation.id, {
        status: 'completed',
        overall_score: overallScore,
        best_variant_id: bestVariant.id,
      });

      return simulation.id;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run simulation');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { runSimulation, loading, error };
};
