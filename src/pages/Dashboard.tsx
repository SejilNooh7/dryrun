import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, Package, BarChart3, ArrowRight } from 'lucide-react';
import Card from '../components/Card';
import MetricCard from '../components/MetricCard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { useSimulations } from '../hooks/useSimulations';

export default function Dashboard() {
  const { simulations, loading } = useSimulations();

  const completedSimulations = simulations.filter((s) => s.status === 'completed');
  const recentSimulations = simulations.slice(0, 3);

  const totalVariants = completedSimulations.length * 3;
  const avgScore =
    completedSimulations.length > 0
      ? (completedSimulations.reduce((sum, s) => sum + s.overall_score, 0) / completedSimulations.length).toFixed(1)
      : '0';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to DryRunAI</h1>
          <p className="text-gray-600">Simulate product launches with AI-powered insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Simulations Run"
            value={completedSimulations.length}
            icon={Sparkles}
            iconColor="from-blue-500 to-cyan-400"
          />
          <MetricCard
            title="Variants Tested"
            value={totalVariants}
            icon={Package}
            iconColor="from-purple-500 to-pink-400"
          />
          <MetricCard
            title="Avg Success Score"
            value={`${avgScore}%`}
            icon={TrendingUp}
            iconColor="from-green-500 to-emerald-400"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card hover className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-2 rounded-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Run New Simulation</h2>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Start a new product simulation to generate AI-powered variants and get insights on which design
                is most likely to succeed in your target market.
              </p>
              <Link to="/simulation">
                <Button variant="primary" size="lg" className="w-full">
                  Start Simulation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </Card>

          <Card hover className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-gradient-to-br from-purple-500 to-pink-400 p-2 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Platform Overview</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                DryRunAI helps companies simulate product launches using AI-generated designs and simulated
                audience feedback. Test multiple variants, understand customer personas, and make data-driven
                decisions before going to market.
              </p>
            </div>
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Simulations</h2>
            <Link to="/history">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </div>

          {recentSimulations.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 mb-4">No simulations yet</p>
              <Link to="/simulation">
                <Button variant="primary">Run Your First Simulation</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentSimulations.map((sim) => (
                <Link key={sim.id} to={`/results/${sim.id}`}>
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{sim.product_name}</h3>
                      <p className="text-sm text-gray-600">{sim.scenario_type} • {sim.industry_domain}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">{sim.overall_score.toFixed(1)}%</div>
                        <div className="text-xs text-gray-500">Success Score</div>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          sim.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : sim.status === 'processing'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {sim.status}
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
