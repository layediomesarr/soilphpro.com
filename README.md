# SoilpH Pro - Plateforme de Correction du pH du Sol

Application web professionnelle pour agriculteurs et agronomes permettant de calculer et gérer les corrections de pH des sols agricoles.

## 🌱 Fonctionnalités

### Analyse du Sol
- Saisie des paramètres du sol (pH mesuré, texture, CEC, matière organique)
- Sélection de la culture ciblée avec pH optimal
- Prise en compte de la qualité de l'eau d'irrigation

### Calcul Intelligent de Correction
- Algorithme avancé tenant compte de:
  - Texture du sol (sableux, limoneux, argileux)
  - Capacité d'échange cationique (CEC)
  - Taux de matière organique
  - Culture ciblée et ses besoins spécifiques
  - Qualité de l'eau d'irrigation
- Recommandations d'amendements adaptés
- Calcul de dosage optimal (kg/ha)
- Notes d'application détaillées
- Avertissements et risques potentiels

### Bibliothèque d'Amendements
- 17 amendements (7 conventionnels + 10 bio/agroécologie)
- Filtrage par type (basique/acide)
- Ajout d'amendements personnalisés
- Informations détaillées (composition Ca/Mg, vitesse de réaction)
- **Nouveau**: Amendements bio accessibles aux petits paysans

### Historique des Corrections
- Suivi de toutes les corrections appliquées
- Consultation des dosages et méthodes d'application
- Notes et observations

### Éditeur de Thème
- Personnalisation complète de l'interface
- 6 thèmes prédéfinis
- Modification des couleurs primaire, secondaire et accent
- Aperçu en temps réel

### Guide des Cultures 🌱
- **Nouveau**: Tableau des cultures maraîchères avec intervalles de pH
- Recherche et filtrage par catégorie
- 21 cultures avec pH optimal
- Indicateurs de tolérance de pH

### À Propos 📞
- **Nouveau**: Informations de contact du développeur
- **Nouveau**: Guide complet des appareils de mesure pour chaque paramètre
- Liste détaillée avec coûts (gratuit à élevé)
- Recommandations pour petits paysans et laboratoires

### Authentification Sécurisée
- Système JWT (JSON Web Tokens)
- Inscription et connexion par username/password
- Sessions persistantes

## 🛠️ Technologies

### Backend
- **FastAPI** - Framework Python moderne et rapide
- **MongoDB** - Base de données NoSQL
- **Motor** - Driver MongoDB asynchrone
- **Pydantic** - Validation des données
- **JWT** - Authentification sécurisée
- **bcrypt** - Hashage des mots de passe

### Frontend
- **React** 19.0 - Bibliothèque UI
- **React Router** - Navigation
- **TailwindCSS** - Framework CSS
- **Shadcn UI** - Composants UI modernes
- **Axios** - Client HTTP
- **Sonner** - Notifications toast
- **Lucide React** - Icônes

## 📊 Base de Données

### Collections MongoDB
- **users** - Informations utilisateur et authentification
- **soil_analyses** - Historique des analyses de sol
- **amendments** - Amendements standard et personnalisés
- **corrections** - Corrections appliquées
- **crops** - 12 cultures prédéfinies avec pH optimal
- **theme_settings** - Préférences de thème par utilisateur

## 🚀 URLs

- **Frontend**: https://fieldph-adjust.preview.emergentagent.com
- **Backend API**: https://fieldph-adjust.preview.emergentagent.com/api

## 📖 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Utilisateur actuel

### Analyses de Sol
- `POST /api/soil-analysis` - Créer une analyse
- `GET /api/soil-analysis` - Liste des analyses
- `GET /api/soil-analysis/{id}` - Détail d'une analyse

### Calculs
- `POST /api/calculate-correction` - Calculer correction optimale

### Amendements
- `GET /api/amendments` - Liste des amendements
- `POST /api/amendments` - Ajouter amendement personnalisé
- `DELETE /api/amendments/{id}` - Supprimer amendement

### Cultures
- `GET /api/crops` - Liste des cultures avec pH optimal

### Corrections
- `GET /api/corrections` - Historique des corrections
- `POST /api/corrections` - Sauvegarder une correction

### Thème
- `GET /api/theme` - Paramètres de thème
- `PUT /api/theme` - Mettre à jour le thème

## 🔬 Appareils de Mesure

### pH du Sol
- pH-mètre de terrain (moyen)
- pH-mètre de laboratoire (élevé)
- Kit colorimétrique (faible)
- Papier pH (très faible)

### Texture du Sol
- Test manuel/toucher (gratuit)
- Méthode de la bouteille (très faible)
- Analyse granulométrique (moyen)
- Granulomètre laser (très élevé)

### CEC
- Méthode acétate d'ammonium (moyen)
- Méthode chlorure de baryum (moyen)
- Kit test rapide (faible)

### Matière Organique
- Méthode Walkley-Black (moyen)
- Spectrophotomètre (élevé)
- Perte au feu (faible)
- Estimation visuelle (gratuit)

### Qualité de l'Eau
- pH-mètre eau (faible à moyen)
- Conductimètre/EC-mètre (moyen)
- TDS-mètre (faible)
- Kit analyse chimique (moyen)

## 🎨 Design

### Palette de Couleurs
- **Bleu Classique** (Défaut): #3B82F6, #1E40AF, #60A5FA
- **Vert Nature**: #10B981, #059669, #34D399
- **Violet Moderne**: #8B5CF6, #6D28D9, #A78BFA
- **Orange Énergique**: #F59E0B, #D97706, #FBBF24
- **Rouge Passion**: #EF4444, #DC2626, #F87171
- **Noir Élégant**: #1F2937, #111827, #4B5563

### Typographie
- **Titres**: Space Grotesk
- **Corps**: Inter

## 📝 Cultures Disponibles

**Total: 21 cultures** réparties en 6 catégories

### Céréales (5)
Blé, Maïs, Orge, Mil, Sorgho

### Légumineuses (2)  
Soja, Arachide

### Oléagineux (2)
Tournesol, Colza

### Tubercules (1)
Pomme de terre

### Cultures Maraîchères (9) 🥬
Tomate, Carotte, Laitue, Gombo, Piment, Oignon, Concombre, Chou pommé, Aubergine

### Fruitiers (2)
Vigne, Pommier

## 🔬 Amendements Disponibles

**Total: 17 amendements** (7 conventionnels + 10 bio/agroécologie)

### Amendements Conventionnels

**Basiques**: Carbonate de calcium, Dolomite, Chaux vive, Chaux éteinte
**Acides**: Soufre élémentaire, Sulfate de fer, Sulfate d'aluminium

### Amendements Bio et Agroécologiques ♻️

Spécialement adaptés aux petits paysans - Accessibles et économiques:

**Basiques (gratuits/économiques)**:
- Cendres de bois (gratuit, riche en potasse et calcium)
- Coquilles d'œufs broyées (gratuit, 100% calcium)
- Calcaire broyé naturel (économique, disponible localement)
- Compost mûr (production locale possible)
- Fumier de volaille composté (accessible)
- Paille de riz fermentée (sous-produit agricole)

**Acides (gratuits/économiques)**:
- Litière de forêt (gratuit, riche en MO)
- Aiguilles de pin (gratuit, mulch efficace)
- Tourbe locale (si disponible)
- Marc de café composté (récupération locale)

## 📱 Responsive Design

Interface adaptative mobile/tablet/desktop avec sidebar responsive.

## 👥 Développeur

**Abdoulaye Diome SARR**  
Élève Ingénieur Agronome  
Organisation: DIOSPHERE

**Contact:**
- Email: layediomesarr@gmail.com
- Téléphone: (+221) 78 734 56 27 / 78 177 55 34
- WhatsApp: 78 734 56 27
- Adresse: ENSA (Thiès) / MBAM FOUNDIOUGNE (Fatick)

Créé avec Emergent AI - Plateforme de développement full-stack
