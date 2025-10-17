import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { History, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const CorrectionHistory = () => {
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCorrections();
  }, []);

  const fetchCorrections = async () => {
    try {
      const response = await axios.get(`${API}/corrections`);
      setCorrections(response.data);
    } catch (error) {
      console.error('Failed to fetch corrections', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6" data-testid="correction-history-page">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Historique des Corrections
          </h1>
          <p className="text-gray-600">Consultez toutes vos corrections de pH appliquées</p>
        </div>

        {loading ? (
          <div className="text-center py-12">Chargement...</div>
        ) : corrections.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <History className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-600">Aucune correction enregistrée</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {corrections.map((correction) => (
              <Card key={correction.id} data-testid={`correction-${correction.id}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{correction.amendment_name}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(correction.created_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold" style={{ color: 'var(--primary-color)' }}>
                        {correction.dosage} kg/ha
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Méthode d'application</div>
                      <div className="font-medium">{correction.application_method}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Fréquence</div>
                      <div className="font-medium">{correction.frequency}</div>
                    </div>
                  </div>
                  {correction.notes && (
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Notes</div>
                      <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-line">
                        {correction.notes}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CorrectionHistory;