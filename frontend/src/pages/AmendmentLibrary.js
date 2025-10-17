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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Trash2, FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const AmendmentLibrary = () => {
  const [amendments, setAmendments] = useState([]);
  const [filteredAmendments, setFilteredAmendments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    ca_content: 0,
    mg_content: 0,
    reaction_speed: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAmendments();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredAmendments(amendments);
    } else {
      setFilteredAmendments(amendments.filter(a => a.type === filter));
    }
  }, [filter, amendments]);

  const fetchAmendments = async () => {
    try {
      const response = await axios.get(`${API}/amendments`);
      setAmendments(response.data);
      setFilteredAmendments(response.data);
    } catch (error) {
      console.error('Failed to fetch amendments', error);
      toast.error('Erreur lors du chargement');
    }
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/amendments`, {
        ...formData,
        ca_content: parseFloat(formData.ca_content),
        mg_content: parseFloat(formData.mg_content)
      });
      toast.success('Amendement ajouté!');
      setIsDialogOpen(false);
      setFormData({
        name: '',
        type: '',
        ca_content: 0,
        mg_content: 0,
        reaction_speed: '',
        description: ''
      });
      fetchAmendments();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur lors de l\'ajout');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet amendement?')) return;

    try {
      await axios.delete(`${API}/amendments/${id}`);
      toast.success('Amendement supprimé!');
      fetchAmendments();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  return (
    <Layout>
      <div className="space-y-6" data-testid="amendment-library-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Bibliothèque d'Amendements
            </h1>
            <p className="text-gray-600">Consultez et gérez vos amendements</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-amendment-btn">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un Amendement
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-amendment-dialog">
              <DialogHeader>
                <DialogTitle>Nouvel Amendement</DialogTitle>
                <DialogDescription>Ajoutez un amendement personnalisé à votre bibliothèque</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom *</Label>
                  <Input
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    data-testid="amendment-name-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(v) => handleChange('type', v)} required>
                    <SelectTrigger data-testid="amendment-type-select">
                      <SelectValue placeholder="Sélectionnez le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basique">Basique (Alcalinisant)</SelectItem>
                      <SelectItem value="acide">Acide (Acidifiant)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ca_content">Calcium (%)</Label>
                    <Input
                      id="ca_content"
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.ca_content}
                      onChange={(e) => handleChange('ca_content', e.target.value)}
                      data-testid="ca-content-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mg_content">Magnésium (%)</Label>
                    <Input
                      id="mg_content"
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.mg_content}
                      onChange={(e) => handleChange('mg_content', e.target.value)}
                      data-testid="mg-content-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reaction_speed">Vitesse de Réaction *</Label>
                  <Select value={formData.reaction_speed} onValueChange={(v) => handleChange('reaction_speed', v)} required>
                    <SelectTrigger data-testid="reaction-speed-select">
                      <SelectValue placeholder="Sélectionnez la vitesse" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rapide">Rapide</SelectItem>
                      <SelectItem value="moyenne">Moyenne</SelectItem>
                      <SelectItem value="lente">Lente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    required
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                    data-testid="description-input"
                  />
                </div>

                <Button type="submit" disabled={loading} className="w-full" data-testid="submit-amendment-btn">
                  {loading ? 'Ajout...' : 'Ajouter l\'amendement'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            data-testid="filter-all"
          >
            Tous
          </Button>
          <Button
            variant={filter === 'basique' ? 'default' : 'outline'}
            onClick={() => setFilter('basique')}
            data-testid="filter-basique"
          >
            Basiques
          </Button>
          <Button
            variant={filter === 'acide' ? 'default' : 'outline'}
            onClick={() => setFilter('acide')}
            data-testid="filter-acide"
          >
            Acides
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAmendments.map((amendment) => (
            <Card key={amendment.id} data-testid={`amendment-card-${amendment.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{amendment.name}</CardTitle>
                    <div className="flex gap-2">
                      <Badge variant={amendment.type === 'basique' ? 'default' : 'secondary'}>
                        {amendment.type}
                      </Badge>
                      <Badge variant="outline">{amendment.reaction_speed}</Badge>
                    </div>
                  </div>
                  {amendment.is_custom && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(amendment.id)}
                      data-testid={`delete-amendment-${amendment.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">{amendment.description}</p>
                
                {(amendment.ca_content > 0 || amendment.mg_content > 0) && (
                  <div className="flex gap-4 text-sm">
                    {amendment.ca_content > 0 && (
                      <div>
                        <span className="text-gray-600">Ca:</span>
                        <span className="font-semibold ml-1">{amendment.ca_content}%</span>
                      </div>
                    )}
                    {amendment.mg_content > 0 && (
                      <div>
                        <span className="text-gray-600">Mg:</span>
                        <span className="font-semibold ml-1">{amendment.mg_content}%</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAmendments.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <FlaskConical className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-600">Aucun amendement trouvé</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default AmendmentLibrary;