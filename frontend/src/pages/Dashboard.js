import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '@/App';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '@/App';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FlaskConical, History, BookOpen, Palette, TrendingUp, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    totalCorrections: 0,
    recentAnalyses: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [analysesRes, correctionsRes] = await Promise.all([
        axios.get(`${API}/soil-analysis`),
        axios.get(`${API}/corrections`)
      ]);
      
      setStats({
        totalAnalyses: analysesRes.data.length,
        totalCorrections: correctionsRes.data.length,
        recentAnalyses: analysesRes.data.slice(0, 3)
      });
    } catch (error) {
      console.error('Failed to fetch stats', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Nouvelle Analyse',
      description: 'Analyser un nouveau sol',
      icon: FlaskConical,
      color: '#3B82F6',
      path: '/analysis',
      testId: 'new-analysis-btn'
    },
    {
      title: 'Guide des Cultures',
      description: 'Consulter le tableau pH',
      icon: BookOpen,
      color: '#10B981',
      path: '/crops',
      testId: 'crops-btn'
    },
    {
      title: 'Amendements',
      description: 'Voir la bibliothèque',
      icon: BookOpen,
      color: '#F59E0B',
      path: '/amendments',
      testId: 'amendments-btn'
    },
    {
      title: 'À Propos',
      description: 'Contact & appareils',
      icon: AlertCircle,
      color: '#8B5CF6',
      path: '/about',
      testId: 'about-btn'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6" data-testid="dashboard">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Bienvenue, {user?.username}!
          </h1>
          <p className="text-gray-600">Gérez vos analyses de sol et corrections de pH</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="stat-analyses">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Analyses</CardTitle>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalAnalyses}</div>
              <p className="text-xs text-gray-500 mt-1">Total d'analyses</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-corrections">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Corrections</CardTitle>
              <AlertCircle className="w-4 h-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalCorrections}</div>
              <p className="text-xs text-gray-500 mt-1">Corrections appliquées</p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Actions Rapides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Card
                  key={index}
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
                  onClick={() => navigate(action.path)}
                  data-testid={action.testId}
                >
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-3" style={{
                      backgroundColor: `${action.color}15`
                    }}>
                      <Icon className="w-6 h-6" style={{ color: action.color }} />
                    </div>
                    <CardTitle className="text-lg">{action.title}</CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>

        {stats.recentAnalyses.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Analyses Récentes
            </h2>
            <div className="space-y-3">
              {stats.recentAnalyses.map((analysis) => (
                <Card key={analysis.id} data-testid={`recent-analysis-${analysis.id}`}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <div className="font-semibold">{analysis.target_crop}</div>
                      <div className="text-sm text-gray-600">
                        pH: {analysis.ph_measured} | Texture: {analysis.texture}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(analysis.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;