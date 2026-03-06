import { Link } from 'react-router-dom';
import { Clock, Package, ArrowRight } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { useSimulations } from '../hooks/useSimulations';

export default function History() {
  const { simulations, loading, clearHistory, clearing } = useSimulations();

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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Simulation History</h1>
            <p className="text-gray-600">View all your past product simulations</p>
          </div>
          <div className="flex items-center space-x-3">
            {simulations.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                disabled={clearing}
                onClick={() => {
                  if (!window.confirm('Clear all simulation history? This cannot be undone.')) return;
                  clearHistory();
                }}
              >
                {clearing ? 'Clearing…' : 'Clear History'}
              </Button>
            )}
            <Link to="/simulation">
              <Button variant="primary">New Simulation</Button>
            </Link>
          </div>
        </div>

        {simulations.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 mb-4">No simulations yet</p>
              <Link to="/simulation">
                <Button variant="primary">Run Your First Simulation</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Product Name</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Scenario</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Industry</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Score</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Date</th>
                    <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {simulations.map((sim) => (
                    <tr key={sim.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">{sim.product_name}</div>
                        <div className="text-sm text-gray-600 truncate max-w-xs">{sim.product_description}</div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-700">{sim.scenario_type}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-700">{sim.industry_domain}</span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-gray-900">{sim.overall_score.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            sim.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : sim.status === 'processing'
                              ? 'bg-blue-100 text-blue-700'
                              : sim.status === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {sim.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(sim.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {sim.status === 'completed' ? (
                          <Link to={`/results/${sim.id}`}>
                            <Button variant="outline" size="sm">
                              View Results
                              <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-sm text-gray-400">Unavailable</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
