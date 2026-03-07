import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { useRunSimulation } from '../hooks/useSimulations';
import { SimulationInput } from '../lib/types';
import { generatePersonas } from "../lib/ai/generatePersonas";
import { supabase } from "../lib/supabase";

export default function Simulation() {
  
  const navigate = useNavigate();
  const { runSimulation, loading } = useRunSimulation();

  const [formData, setFormData] = useState<SimulationInput>({
    product_name: '',
    product_description: '',
    target_market: '',
    price_range: '',
    scenario_type: 'Premium Launch',
    industry_domain: 'Fashion',
  });

  const [productFile, setProductFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setUploadWarning(null);

    try {
      // 1️⃣ If a product image is provided, upload it to Supabase Storage (optional)
      let productImageUrl: string | undefined;
      if (productFile) {
        const ext = productFile.name.split('.').pop() || 'png';
        const filePath = `product-images/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, productFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error('Failed to upload product image:', uploadError);
          setUploadWarning(
            "Product image could not be saved (create a public bucket named 'product-images' in Supabase Storage). Simulation will use your text description only."
          );
        } else {
          const { data: publicData } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);
          productImageUrl = publicData.publicUrl;
        }
      }

      const inputWithImage: SimulationInput = {
        ...formData,
        product_image_url: productImageUrl,
      };

      // 2️⃣ Generate personas based on description text
      const personas = await generatePersonas(inputWithImage.product_description);
      console.log("Generated Personas:", personas);

      // 3️⃣ Run existing simulation logic with image-aware input
      const simulationId = await runSimulation(inputWithImage);
  
      if (simulationId) {
        setTimeout(() => {
          navigate(`/results/${simulationId}`);
        }, 500);
      } else {
        setIsGenerating(false);
      }
    } catch (err) {
      console.error('Simulation failed:', err);
      setIsGenerating(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-cyan-50/30">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Simulation</h1>
          <p className="text-gray-600">
            Upload a product image and enter a description. Variants and persona reviews are generated from both.
          </p>
        </div>

        {isGenerating ? (
          <Card className="max-w-2xl mx-auto">
            <div className="text-center py-12">
              <div className="mb-6">
                <LoadingSpinner size="lg" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Generating Simulation</h2>
              <p className="text-gray-600 mb-8">
                Our AI is analyzing your product and generating variants, personas, and insights...
              </p>
              <div className="space-y-4 max-w-md mx-auto">
                <div className="flex items-center space-x-3 text-left">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Generating product variants</span>
                </div>
                <div className="flex items-center space-x-3 text-left">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">Creating customer personas</span>
                </div>
                <div className="flex items-center space-x-3 text-left">
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <span className="text-gray-700">Evaluating market fit</span>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Product Details</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Image
                    </label>
                    <p className="text-xs text-gray-500 mb-2">
                      Upload a photo of the product to launch. Variant images are generated from this image and your description below.
                    </p>
                    <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer block">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setProductFile(file);
                        }}
                      />
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG up to 10MB
                      </p>
                      {productFile && (
                        <p className="text-xs text-gray-700 mt-2">
                          Selected: {productFile.name}
                        </p>
                      )}
                    </label>
                  </div>

                  {uploadWarning && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                      {uploadWarning}
                    </div>
                  )}

                  <div>
                    <label htmlFor="product_name" className="block text-sm font-medium text-gray-700 mb-2">
                      Product Name
                    </label>
                    <input
                      type="text"
                      id="product_name"
                      name="product_name"
                      value={formData.product_name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter product name"
                    />
                  </div>

                  <div>
                    <label htmlFor="product_description" className="block text-sm font-medium text-gray-700 mb-2">
                      Product Description
                    </label>
                    <textarea
                      id="product_description"
                      name="product_description"
                      value={formData.product_description}
                      onChange={handleChange}
                      required
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Describe your product"
                    />
                  </div>

                  <div>
                    <label htmlFor="target_market" className="block text-sm font-medium text-gray-700 mb-2">
                      Target Market
                    </label>
                    <input
                      type="text"
                      id="target_market"
                      name="target_market"
                      value={formData.target_market}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g., Urban professionals aged 25-40"
                    />
                  </div>

                  <div>
                    <label htmlFor="price_range" className="block text-sm font-medium text-gray-700 mb-2">
                      Price Range
                    </label>
                    <input
                      type="text"
                      id="price_range"
                      name="price_range"
                      value={formData.price_range}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g., $50-$100"
                    />
                  </div>

                  <div>
                    <label htmlFor="scenario_type" className="block text-sm font-medium text-gray-700 mb-2">
                      Scenario Type
                    </label>
                    <select
                      id="scenario_type"
                      name="scenario_type"
                      value={formData.scenario_type}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option>Premium Launch</option>
                      <option>Budget Launch</option>
                      <option>Trendy Launch</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="industry_domain" className="block text-sm font-medium text-gray-700 mb-2">
                      Industry Domain
                    </label>
                    <select
                      id="industry_domain"
                      name="industry_domain"
                      value={formData.industry_domain}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option>Fashion</option>
                      <option>Consumer Electronics</option>
                      <option>Food & Beverage</option>
                      <option>SaaS</option>
                    </select>
                  </div>

                  <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" />
                        <span className="ml-2">Running Simulation...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Run Simulation
                      </>
                    )}
                  </Button>
                </form>
              </Card>
            </div>

            <div>
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-4">What to Expect</h2>
                <div className="space-y-6">
                  <div className="flex space-x-4">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-3 rounded-lg flex-shrink-0 h-fit">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">AI-Generated Variants</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Our AI will generate 3 unique product variants based on your inputs, each optimized for
                        different market segments and positioning strategies.
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <div className="bg-gradient-to-br from-purple-500 to-pink-400 p-3 rounded-lg flex-shrink-0 h-fit">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Customer Personas</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        We'll simulate feedback from diverse customer personas to help you understand how different
                        audience segments respond to your product.
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-400 p-3 rounded-lg flex-shrink-0 h-fit">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Market Insights</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Receive actionable insights about strengths, risks, and recommendations to optimize your
                        product launch strategy.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="mt-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-2">Pro Tip</h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Be as specific as possible in your product description and target market. The more context you
                  provide, the more accurate and actionable your simulation results will be.
                </p>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
