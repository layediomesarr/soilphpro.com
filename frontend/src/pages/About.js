import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, Building, User, Beaker, TestTube, Droplets, FlaskConical, Ruler } from 'lucide-react';

const About = () => {
  const contactInfo = {
    name: "Abdoulaye Diome SARR",
    title: "Élève Ingénieur Agronome",
    organization: "DIOSPHERE",
    email: "layediomesarr@gmail.com",
    phones: ["(+221) 78 734 56 27", "(+221) 78 177 55 34"],
    whatsapp: "78 734 56 27",
    addresses: ["ENSA (Thiès)", "MBAM FOUNDIOUGNE (Fatick)"]
  };

  const measurementDevices = [
    {
      parameter: "pH du Sol",
      icon: TestTube,
      devices: [
        {
          name: "pH-mètre de terrain",
          description: "Portable, mesure directe, précision ±0.1",
          cost: "Moyen"
        },
        {
          name: "pH-mètre de laboratoire",
          description: "Haute précision, calibration requise",
          cost: "Élevé"
        },
        {
          name: "Kit colorimétrique",
          description: "Économique, indicateurs de pH, lecture visuelle",
          cost: "Faible"
        },
        {
          name: "Papier pH",
          description: "Très économique, mesure approximative",
          cost: "Très faible"
        }
      ]
    },
    {
      parameter: "Texture du Sol",
      icon: Ruler,
      devices: [
        {
          name: "Test manuel (toucher)",
          description: "Gratuit, basé sur l'expérience, rapide sur terrain",
          cost: "Gratuit"
        },
        {
          name: "Méthode de la bouteille",
          description: "Économique, sédimentation dans l'eau, résultat en 24h",
          cost: "Très faible"
        },
        {
          name: "Analyse granulométrique (labo)",
          description: "Précise, tamisage et sédimentation, résultats quantitatifs",
          cost: "Moyen"
        },
        {
          name: "Granulomètre laser",
          description: "Très précis, rapide, technologie avancée",
          cost: "Très élevé"
        }
      ]
    },
    {
      parameter: "CEC (Capacité d'Échange Cationique)",
      icon: Beaker,
      devices: [
        {
          name: "Analyse laboratoire (Méthode à l'acétate d'ammonium)",
          description: "Standard, précise, délai 5-10 jours",
          cost: "Moyen"
        },
        {
          name: "Méthode au chlorure de baryum",
          description: "Alternative, résultats fiables",
          cost: "Moyen"
        },
        {
          name: "Kit de test rapide CEC",
          description: "Estimation rapide, moins précis",
          cost: "Faible"
        }
      ]
    },
    {
      parameter: "Matière Organique",
      icon: FlaskConical,
      devices: [
        {
          name: "Méthode Walkley-Black",
          description: "Standard labo, oxydation du carbone organique",
          cost: "Moyen"
        },
        {
          name: "Spectrophotomètre",
          description: "Rapide, précis, mesure de l'absorbance",
          cost: "Élevé"
        },
        {
          name: "Méthode par perte au feu",
          description: "Économique, four à 550°C, estimation totale",
          cost: "Faible"
        },
        {
          name: "Test visuel + texture",
          description: "Estimation approximative basée couleur/texture",
          cost: "Gratuit"
        }
      ]
    },
    {
      parameter: "Qualité de l'Eau d'Irrigation",
      icon: Droplets,
      devices: [
        {
          name: "pH-mètre eau",
          description: "Mesure pH de l'eau, portable ou labo",
          cost: "Faible à moyen"
        },
        {
          name: "Conductimètre (EC-mètre)",
          description: "Mesure salinité et conductivité électrique",
          cost: "Moyen"
        },
        {
          name: "TDS-mètre",
          description: "Mesure solides dissous totaux, portable",
          cost: "Faible"
        },
        {
          name: "Kit d'analyse chimique",
          description: "Test ions spécifiques (Na, Ca, Mg, Cl)",
          cost: "Moyen"
        }
      ]
    }
  ];

  const getCostColor = (cost) => {
    const colors = {
      'Gratuit': 'bg-green-100 text-green-800',
      'Très faible': 'bg-green-100 text-green-800',
      'Faible': 'bg-blue-100 text-blue-800',
      'Faible à moyen': 'bg-blue-100 text-blue-800',
      'Moyen': 'bg-yellow-100 text-yellow-800',
      'Élevé': 'bg-orange-100 text-orange-800',
      'Très élevé': 'bg-red-100 text-red-800'
    };
    return colors[cost] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout>
      <div className="space-y-6" data-testid="about-page">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            À Propos
          </h1>
          <p className="text-gray-600">Développeur et informations de contact</p>
        </div>

        {/* Contact Information */}
        <Card data-testid="contact-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informations de Contact
            </CardTitle>
            <CardDescription>Développeur de SoilpH Pro</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Nom</div>
                  <div className="text-xl font-bold" style={{ color: 'var(--primary-color)' }}>
                    {contactInfo.name}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-600 mb-1">Fonction</div>
                  <div className="font-medium">{contactInfo.title}</div>
                </div>

                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-gray-500" />
                  <div>
                    <div className="text-sm text-gray-600">Organisation</div>
                    <div className="font-semibold">{contactInfo.organization}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-2">
                  <Mail className="w-5 h-5 text-gray-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-600">Email</div>
                    <a 
                      href={`mailto:${contactInfo.email}`}
                      className="font-medium hover:underline"
                      style={{ color: 'var(--primary-color)' }}
                    >
                      {contactInfo.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Phone className="w-5 h-5 text-gray-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-600">Téléphone</div>
                    {contactInfo.phones.map((phone, idx) => (
                      <div key={idx} className="font-medium">{phone}</div>
                    ))}
                    <div className="text-sm text-green-600 mt-1">
                      WhatsApp: {contactInfo.whatsapp}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-5 h-5 text-gray-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-600">Adresse</div>
                    {contactInfo.addresses.map((address, idx) => (
                      <div key={idx} className="font-medium">{address}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Measurement Devices */}
        <Card data-testid="measurement-devices-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Beaker className="w-5 h-5" />
              Appareils de Mesure des Paramètres du Sol
            </CardTitle>
            <CardDescription>
              Guide des instruments et méthodes pour mesurer les paramètres d'analyse du sol
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {measurementDevices.map((param, idx) => {
                const Icon = param.icon;
                return (
                  <div key={idx} className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
                    <div className="flex items-center gap-2 mb-4">
                      <Icon className="w-5 h-5" style={{ color: 'var(--primary-color)' }} />
                      <h3 className="text-xl font-semibold">{param.parameter}</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {param.devices.map((device, deviceIdx) => (
                        <div
                          key={deviceIdx}
                          className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          data-testid={`device-${idx}-${deviceIdx}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900">{device.name}</h4>
                            <Badge className={getCostColor(device.cost)}>
                              {device.cost}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{device.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Recommandations</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Pour petits paysans: privilégier méthodes économiques (test manuel, kits colorimétriques)</li>
                <li>• Pour analyses précises: utiliser laboratoires accrédités</li>
                <li>• Calibrer régulièrement les appareils électroniques</li>
                <li>• Former les utilisateurs aux bonnes pratiques de mesure</li>
                <li>• Combiner plusieurs méthodes pour validation croisée</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* About the App */}
        <Card>
          <CardHeader>
            <CardTitle>À Propos de SoilpH Pro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-gray-700">
              <strong>SoilpH Pro</strong> est une plateforme web développée pour aider les agriculteurs 
              et agronomes à optimiser le pH de leurs sols agricoles.
            </p>
            <p className="text-gray-700">
              L'application utilise des algorithmes avancés tenant compte de multiples facteurs 
              (texture, CEC, matière organique, culture ciblée) pour recommander les amendements 
              et dosages appropriés.
            </p>
            <p className="text-gray-700">
              Avec une attention particulière aux <strong>solutions agroécologiques</strong> et aux 
              amendements <strong>accessibles aux petits paysans</strong>, SoilpH Pro contribue à 
              une agriculture durable et productive.
            </p>
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Développé avec React, FastAPI et MongoDB | Version 1.0 | 2025
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default About;
