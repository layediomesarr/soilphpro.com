import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Sprout } from 'lucide-react';

const CropGuide = () => {
  const [crops, setCrops] = useState([]);
  const [filteredCrops, setFilteredCrops] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    filterCrops();
  }, [searchTerm, selectedCategory, crops]);

  const fetchCrops = async () => {
    try {
      const response = await axios.get(`${API}/crops`);
      setCrops(response.data);
      setFilteredCrops(response.data);
    } catch (error) {
      console.error('Failed to fetch crops', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCrops = () => {
    let filtered = crops;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(crop => crop.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(crop =>
        crop.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredCrops(filtered);
  };

  const categories = [...new Set(crops.map(crop => crop.category))];
  
  const getCategoryColor = (category) => {
    const colors = {
      'Céréales': 'bg-amber-100 text-amber-800',
      'Légumineuses': 'bg-green-100 text-green-800',
      'Oléagineux': 'bg-yellow-100 text-yellow-800',
      'Tubercules': 'bg-orange-100 text-orange-800',
      'Maraîchage': 'bg-emerald-100 text-emerald-800',
      'Fruitiers': 'bg-red-100 text-red-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getPhStatus = (phMin, phMax) => {
    const range = phMax - phMin;
    if (range <= 1.0) return { text: 'Étroit', color: 'text-orange-600' };
    if (range <= 1.5) return { text: 'Modéré', color: 'text-blue-600' };
    return { text: 'Large', color: 'text-green-600' };
  };

  // Cultures maraîchères spécifiquement
  const marketGardenCrops = crops.filter(crop => crop.category === 'Maraîchage');

  return (
    <Layout>
      <div className="space-y-6" data-testid="crop-guide-page">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Guide des Cultures
          </h1>
          <p className="text-gray-600">pH optimal du sol pour chaque culture</p>
        </div>

        {/* Tableau des cultures maraîchères */}
        <Card data-testid="market-garden-table">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="w-5 h-5" />
              Cultures Maraîchères - Intervalles de pH Favorables
            </CardTitle>
            <CardDescription>Référence rapide pour le maraîchage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Culture</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">pH Minimum</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">pH Maximum</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">pH Optimal</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Tolérance</th>
                  </tr>
                </thead>
                <tbody>
                  {marketGardenCrops.length > 0 ? (
                    marketGardenCrops.map((crop, index) => {
                      const phStatus = getPhStatus(crop.optimal_ph_min, crop.optimal_ph_max);
                      const optimalPh = ((crop.optimal_ph_min + crop.optimal_ph_max) / 2).toFixed(1);
                      return (
                        <tr
                          key={crop.id}
                          className={`border-b border-gray-200 hover:bg-gray-50 transition-colors ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                          }`}
                          data-testid={`crop-row-${crop.id}`}
                        >
                          <td className="py-3 px-4 font-medium">{crop.name}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded font-mono">
                              {crop.optimal_ph_min.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded font-mono">
                              {crop.optimal_ph_max.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded font-mono font-bold">
                              {optimalPh}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`font-medium ${phStatus.color}`}>
                              {phStatus.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500">
                        Aucune culture maraîchère disponible
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Ces valeurs sont des recommandations générales. 
                Les besoins exacts peuvent varier selon la variété, le climat et les pratiques culturales.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Filtres et recherche */}
        <Card>
          <CardHeader>
            <CardTitle>Toutes les Cultures</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Rechercher une culture..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="crop-search-input"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Badge
                  variant={selectedCategory === 'all' ? 'default' : 'outline'}
                  className="cursor-pointer px-4 py-2"
                  onClick={() => setSelectedCategory('all')}
                  data-testid="filter-all"
                >
                  Toutes
                </Badge>
                {categories.map((category) => (
                  <Badge
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    className="cursor-pointer px-4 py-2"
                    onClick={() => setSelectedCategory(category)}
                    data-testid={`filter-${category}`}
                  >
                    {category}
                  </Badge>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCrops.map((crop) => (
                  <Card key={crop.id} className="hover:shadow-md transition-shadow" data-testid={`crop-card-${crop.id}`}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{crop.name}</CardTitle>
                        <Badge className={getCategoryColor(crop.category)}>
                          {crop.category}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Intervalle de pH</div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold" style={{ color: 'var(--primary-color)' }}>
                              {crop.optimal_ph_min.toFixed(1)}
                            </span>
                            <span className="text-gray-400">-</span>
                            <span className="text-lg font-bold" style={{ color: 'var(--primary-color)' }}>
                              {crop.optimal_ph_max.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600 mb-1">pH Optimal</div>
                          <div className="text-2xl font-bold text-green-600">
                            {((crop.optimal_ph_min + crop.optimal_ph_max) / 2).toFixed(1)}
                          </div>
                        </div>
                        <div className="pt-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                width: `${((crop.optimal_ph_max - crop.optimal_ph_min) / 5) * 100}%`,
                                backgroundColor: 'var(--primary-color)'
                              }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1 text-center">
                            Tolérance: {getPhStatus(crop.optimal_ph_min, crop.optimal_ph_max).text}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {!loading && filteredCrops.length === 0 && (
              <div className="text-center py-12">
                <Sprout className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600">Aucune culture trouvée</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CropGuide;
