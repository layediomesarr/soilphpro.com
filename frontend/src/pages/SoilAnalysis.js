import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const SoilAnalysis = () => {
  const [formData, setFormData] = useState({
    ph_measured: '',
    texture: '',
    cec: '',
    organic_matter: '',
    target_crop: '',
    water_quality: 'normale'
  });
  const [crops, setCrops] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    fetchCrops();
  }, []);

  const fetchCrops = async () => {
    try {
      const response = await axios.get(`${API}/crops`);
      setCrops(response.data);
    } catch (error) {
      console.error('Failed to fetch crops', error);
    }
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/calculate-correction`, {
        ph_measured: parseFloat(formData.ph_measured),
        texture: formData.texture,
        cec: parseFloat(formData.cec),
        organic_matter: parseFloat(formData.organic_matter),
        target_crop: formData.target_crop,
        water_quality: formData.water_quality
      });

      setResult(response.data);
      setShowResults(true);
      toast.success('Calcul effectué avec succès!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur lors du calcul');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAnalysis = async () => {
    try {
      await axios.post(`${API}/soil-analysis`, {
        ph_measured: parseFloat(formData.ph_measured),
        texture: formData.texture,
        cec: parseFloat(formData.cec),
        organic_matter: parseFloat(formData.organic_matter),
        target_crop: formData.target_crop,
        water_quality: formData.water_quality
      });
      toast.success('Analyse sauvegardée!');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleSaveCorrection = async (amendment) => {
    try {
      await axios.post(`${API}/corrections`, {
        analysis_id: 'manual-' + Date.now(),
        amendment_id: amendment.id,
        amendment_name: amendment.name,
        dosage: amendment.dosage,
        application_method: 'Incorporation',
        frequency: 'Une fois',
        notes: result.application_notes
      });
      toast.success('Correction sauvegardée!');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6" data-testid="soil-analysis-page">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Analyse du Sol
          </h1>
          <p className="text-gray-600">Entrez les paramètres de votre sol pour calculer la correction optimale</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="analysis-form-card">
            <CardHeader>
              <CardTitle>Paramètres du Sol</CardTitle>
              <CardDescription>Remplissez tous les champs pour une correction précise</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ph_measured">pH Mesuré *</Label>
                  <Input
                    id="ph_measured"
                    type="number"
                    step="0.1"
                    min="3"
                    max="10"
                    required
                    value={formData.ph_measured}
                    onChange={(e) => handleChange('ph_measured', e.target.value)}
                    placeholder="Ex: 5.8"
                    data-testid="ph-measured-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="texture">Texture du Sol *</Label>
                  <Select value={formData.texture} onValueChange={(v) => handleChange('texture', v)} required>
                    <SelectTrigger data-testid="texture-select">
                      <SelectValue placeholder="Sélectionnez la texture" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sableux">Sableux</SelectItem>
                      <SelectItem value="limoneux">Limoneux</SelectItem>
                      <SelectItem value="argileux">Argileux</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cec">Capacité d'Échange Cationique (CEC) *</Label>
                  <Input
                    id="cec"
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={formData.cec}
                    onChange={(e) => handleChange('cec', e.target.value)}
                    placeholder="cmol/kg (Ex: 12.5)"
                    data-testid="cec-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organic_matter">Matière Organique (%) *</Label>
                  <Input
                    id="organic_matter"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    required
                    value={formData.organic_matter}
                    onChange={(e) => handleChange('organic_matter', e.target.value)}
                    placeholder="Ex: 3.5"
                    data-testid="organic-matter-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target_crop">Culture Ciblée *</Label>
                  <Select value={formData.target_crop} onValueChange={(v) => handleChange('target_crop', v)} required>
                    <SelectTrigger data-testid="crop-select">
                      <SelectValue placeholder="Sélectionnez la culture" />
                    </SelectTrigger>
                    <SelectContent>
                      {crops.map((crop) => (
                        <SelectItem key={crop.id} value={crop.name}>{crop.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="water_quality">Qualité de l'Eau d'Irrigation</Label>
                  <Select value={formData.water_quality} onValueChange={(v) => handleChange('water_quality', v)}>
                    <SelectTrigger data-testid="water-quality-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normale">Normale</SelectItem>
                      <SelectItem value="alcaline">Alcaline</SelectItem>
                      <SelectItem value="saline">Saline</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={loading} className="flex-1" data-testid="calculate-btn">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Calcul...
                      </>
                    ) : 'Calculer la Correction'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleSaveAnalysis} data-testid="save-analysis-btn">
                    Sauvegarder
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {showResults && result && (
            <Card data-testid="results-card">
              <CardHeader>
                <CardTitle>Résultats de la Correction</CardTitle>
                <CardDescription>
                  Type: <span className="font-semibold capitalize">{result.correction_type}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">pH Actuel</div>
                    <div className="text-2xl font-bold">{formData.ph_measured}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">pH Cible</div>
                    <div className="text-2xl font-bold text-green-600">{result.target_ph}</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Amendements Recommandés</h3>
                  <div className="space-y-2">
                    {result.recommended_amendments.map((amendment, idx) => (
                      <div key={idx} className="p-3 bg-gray-50 rounded-lg" data-testid={`amendment-${idx}`}>
                        <div className="flex justify-between items-start mb-1">
                          <div className="font-medium">{amendment.name}</div>
                          <div className="text-sm px-2 py-1 bg-blue-100 text-blue-700 rounded">
                            {amendment.reaction_speed}
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">{amendment.description}</div>
                        <div className="flex justify-between items-center">
                          <div className="text-lg font-bold" style={{ color: 'var(--primary-color)' }}>
                            {amendment.dosage} kg/ha
                          </div>
                          <Button size="sm" onClick={() => handleSaveCorrection(amendment)} data-testid={`save-correction-${idx}`}>
                            Sauvegarder
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Fourchette de Dosage</h3>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-xs text-gray-600">Min</div>
                        <div className="font-semibold">{result.dosage_range.min} kg/ha</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Optimal</div>
                        <div className="font-semibold text-green-600">{result.dosage_range.optimal} kg/ha</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Max</div>
                        <div className="font-semibold">{result.dosage_range.max} kg/ha</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Notes d'Application</h3>
                  <div className="p-3 bg-blue-50 rounded-lg text-sm whitespace-pre-line">
                    {result.application_notes}
                  </div>
                </div>

                {result.risks_warnings.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Avertissements</h3>
                    <div className="space-y-2">
                      {result.risks_warnings.map((warning, idx) => (
                        <Alert key={idx} data-testid={`warning-${idx}`}>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{warning}</AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SoilAnalysis;