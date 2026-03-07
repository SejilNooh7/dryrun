import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, TrendingUp, AlertTriangle, Lightbulb, ArrowLeft, CheckCircle, ImageOff } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { useSimulation } from '../hooks/useSimulations';

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const { simulation, variants, personas, insights, loading } = useSimulation(id || null);
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(new Set());

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!simulation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30 flex items-center justify-center">
        <Card>
          <p className="text-gray-600">Simulation not found</p>
        </Card>
      </div>
    );
  }

  const bestVariant = variants.length > 0 ? variants[0] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link to="/">
              <Button variant="outline" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Simulation Results</h1>
            <p className="text-gray-600">{simulation.product_name}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-gray-900 mb-1">{simulation.overall_score.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Overall Score</div>
          </div>
        </div>

        {bestVariant && (
          <Card className="mb-8 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-3 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Best Performing Variant</h2>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{bestVariant.variant_name}</h3>
                <p className="text-gray-700 mb-4">{bestVariant.description}</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/60 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-900">{bestVariant.sentiment_score.toFixed(1)}%</div>
                    <div className="text-xs text-gray-600">Sentiment Score</div>
                  </div>
                  <div className="bg-white/60 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-900">{bestVariant.purchase_likelihood.toFixed(1)}%</div>
                    <div className="text-xs text-gray-600">Purchase Likelihood</div>
                  </div>
                  <div className="bg-white/60 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-900">{bestVariant.risk_score.toFixed(1)}%</div>
                    <div className="text-xs text-gray-600">Risk Score</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Variant Comparison</h2>
          <Card>
            <div className="space-y-4">
              {variants.map((variant, index) => (
                <div key={variant.id} className="border-b border-gray-200 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{variant.variant_name}</h3>
                        {index === 0 && (
                          <span className="bg-yellow-100 text-yellow-700 text-xs font-medium px-2 py-1 rounded">
                            Best
                          </span>
                        )}
                      </div>
                      {variant.image_url && !failedImageIds.has(variant.id) ? (
                        <img
                          src={variant.image_url}
                          alt={variant.variant_name}
                          className="rounded-lg mb-3 w-full max-h-48 object-cover"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => setFailedImageIds((prev) => new Set(prev).add(variant.id))}
                        />
                      ) : variant.image_url && failedImageIds.has(variant.id) ? (
                        <div className="rounded-lg mb-3 w-full h-48 bg-gray-100 flex items-center justify-center gap-2 text-gray-500">
                          <ImageOff className="w-8 h-8" />
                          <span className="text-sm">Image could not be loaded</span>
                        </div>
                      ) : null}
                      <p className="text-sm text-gray-600">{variant.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">{variant.overall_score.toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Overall</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-600">Sentiment</span>
                        <span className="text-sm font-semibold text-gray-900">{variant.sentiment_score.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${variant.sentiment_score}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-600">Purchase</span>
                        <span className="text-sm font-semibold text-gray-900">{variant.purchase_likelihood.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${variant.purchase_likelihood}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-600">Risk</span>
                        <span className="text-sm font-semibold text-gray-900">{variant.risk_score.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-orange-500 to-red-400 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${variant.risk_score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Customer Persona Feedback</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {personas.map((persona) => (
              <Card key={persona.id} hover>
                <div className="mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-lg font-bold mb-3">
                    {persona.persona_name.charAt(0)}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{persona.persona_name}</h3>
                  <p className="text-sm text-gray-600">
  {persona.profile_description?.slice(0, 150)}...
</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-700 italic leading-relaxed">"{persona.feedback}"</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">Purchase Likelihood</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full"
                        style={{ width: `${persona.purchase_likelihood}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{persona.purchase_likelihood.toFixed(0)}%</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {insights && (
          <Card>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-400 p-2 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {insights.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="bg-gradient-to-br from-orange-500 to-red-400 p-2 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Risks</h3>
                </div>
                <ul className="space-y-2">
                  {insights.risks.map((risk, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-200">
              <div className="flex items-start space-x-3">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-2 rounded-lg flex-shrink-0">
                  <Lightbulb className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Recommendation</h3>
                  <p className="text-gray-700 leading-relaxed">{insights.recommendations}</p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
