import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '@/App';
import axios from 'axios';
import { API } from '@/App';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Palette, Save } from 'lucide-react';

const ThemeEditor = () => {
  const { theme, setTheme } = useContext(AuthContext);
  const [localTheme, setLocalTheme] = useState({
    primary_color: '#3B82F6',
    secondary_color: '#1E40AF',
    accent_color: '#60A5FA',
    template_name: 'modern'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLocalTheme(theme);
  }, [theme]);

  const handleColorChange = (key, value) => {
    setLocalTheme({ ...localTheme, [key]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.put(`${API}/theme`, localTheme);
      setTheme(response.data);
      toast.success('Thème sauvegardé!');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const presetThemes = [
    {
      name: 'Bleu Classique',
      primary_color: '#3B82F6',
      secondary_color: '#1E40AF',
      accent_color: '#60A5FA'
    },
    {
      name: 'Vert Nature',
      primary_color: '#10B981',
      secondary_color: '#059669',
      accent_color: '#34D399'
    },
    {
      name: 'Violet Moderne',
      primary_color: '#8B5CF6',
      secondary_color: '#6D28D9',
      accent_color: '#A78BFA'
    },
    {
      name: 'Orange Énergique',
      primary_color: '#F59E0B',
      secondary_color: '#D97706',
      accent_color: '#FBBF24'
    },
    {
      name: 'Rouge Passion',
      primary_color: '#EF4444',
      secondary_color: '#DC2626',
      accent_color: '#F87171'
    },
    {
      name: 'Noir Élégant',
      primary_color: '#1F2937',
      secondary_color: '#111827',
      accent_color: '#4B5563'
    }
  ];

  const applyPreset = (preset) => {
    setLocalTheme({
      ...localTheme,
      primary_color: preset.primary_color,
      secondary_color: preset.secondary_color,
      accent_color: preset.accent_color
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6" data-testid="theme-editor-page">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Éditeur de Thème
          </h1>
          <p className="text-gray-600">Personnalisez l'apparence de votre plateforme</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="color-picker-card">
            <CardHeader>
              <CardTitle>Couleurs Personnalisées</CardTitle>
              <CardDescription>Choisissez vos couleurs préférées</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="primary_color">Couleur Primaire</Label>
                <div className="flex gap-3 items-center">
                  <input
                    id="primary_color"
                    type="color"
                    value={localTheme.primary_color}
                    onChange={(e) => handleColorChange('primary_color', e.target.value)}
                    className="h-12 w-20 rounded cursor-pointer border border-gray-300"
                    data-testid="primary-color-picker"
                  />
                  <input
                    type="text"
                    value={localTheme.primary_color}
                    onChange={(e) => handleColorChange('primary_color', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded"
                    data-testid="primary-color-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondary_color">Couleur Secondaire</Label>
                <div className="flex gap-3 items-center">
                  <input
                    id="secondary_color"
                    type="color"
                    value={localTheme.secondary_color}
                    onChange={(e) => handleColorChange('secondary_color', e.target.value)}
                    className="h-12 w-20 rounded cursor-pointer border border-gray-300"
                    data-testid="secondary-color-picker"
                  />
                  <input
                    type="text"
                    value={localTheme.secondary_color}
                    onChange={(e) => handleColorChange('secondary_color', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded"
                    data-testid="secondary-color-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accent_color">Couleur d'Accent</Label>
                <div className="flex gap-3 items-center">
                  <input
                    id="accent_color"
                    type="color"
                    value={localTheme.accent_color}
                    onChange={(e) => handleColorChange('accent_color', e.target.value)}
                    className="h-12 w-20 rounded cursor-pointer border border-gray-300"
                    data-testid="accent-color-picker"
                  />
                  <input
                    type="text"
                    value={localTheme.accent_color}
                    onChange={(e) => handleColorChange('accent_color', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded"
                    data-testid="accent-color-input"
                  />
                </div>
              </div>

              <Button onClick={handleSave} disabled={loading} className="w-full" data-testid="save-theme-btn">
                <Save className="mr-2 h-4 w-4" />
                {loading ? 'Sauvegarde...' : 'Sauvegarder le Thème'}
              </Button>
            </CardContent>
          </Card>

          <Card data-testid="preset-themes-card">
            <CardHeader>
              <CardTitle>Thèmes Prédéfinis</CardTitle>
              <CardDescription>Sélectionnez un thème prêt à l'emploi</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {presetThemes.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(preset)}
                    className="p-4 border-2 rounded-lg hover:border-gray-400 transition-all text-left"
                    data-testid={`preset-theme-${idx}`}
                  >
                    <div className="font-medium mb-2">{preset.name}</div>
                    <div className="flex gap-1">
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.primary_color }}
                      />
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.secondary_color }}
                      />
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.accent_color }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="preview-card">
          <CardHeader>
            <CardTitle>Aperçu</CardTitle>
            <CardDescription>Visualisez votre thème avant de sauvegarder</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <Button style={{ backgroundColor: localTheme.primary_color, color: 'white' }}>
                  Bouton Primaire
                </Button>
                <Button
                  style={{
                    backgroundColor: localTheme.secondary_color,
                    color: 'white'
                  }}
                >
                  Bouton Secondaire
                </Button>
                <Button
                  style={{
                    backgroundColor: 'white',
                    color: localTheme.primary_color,
                    border: `2px solid ${localTheme.primary_color}`
                  }}
                >
                  Bouton Outline
                </Button>
              </div>
              <div className="p-4 rounded-lg" style={{ backgroundColor: `${localTheme.primary_color}15` }}>
                <div className="font-semibold mb-2" style={{ color: localTheme.primary_color }}>
                  Exemple de Card
                </div>
                <p className="text-sm text-gray-600">
                  Ceci est un exemple de comment votre contenu apparaîtra avec les couleurs sélectionnées.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ThemeEditor;