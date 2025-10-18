# Exemple Pratique de Calcul - SoilpH Pro

## Cas Pratique: Culture de Gombo sur Sol Argileux

### Données d'entrée
```yaml
Culture: Gombo
pH mesuré: 5.5
Texture: Argileux
CEC: 15 cmol/kg
Matière organique: 3.5%
Qualité eau: Normale
```

---

## ÉTAPE 1: Détermination du pH Cible

```
Gombo: pH optimal = 6.0 - 7.5
pH cible = (6.0 + 7.5) / 2 = 6.75
```

✓ **pH cible: 6.75**

---

## ÉTAPE 2: Calcul de la Différence

```
Δ pH = pH_cible - pH_mesuré
     = 6.75 - 5.5
     = +1.25
```

✓ **Différence: +1.25** (alcalinisation nécessaire)

---

## ÉTAPE 3: Application des Facteurs

### Facteur Texture
```
Sol argileux → texture_factor = 1.4
```

**Pourquoi 1.4?**
Les sols argileux ont:
- Plus de particules fines
- Plus grande surface spécifique
- Plus grande capacité tampon
→ Besoin de plus d'amendement

### Facteur CEC
```
CEC = 15 cmol/kg
cec_factor = 15 / 10 = 1.5
```

**Interprétation:**
CEC de 15 = capacité élevée
→ Beaucoup de sites d'échange à saturer
→ Facteur multiplicateur de 1.5

### Facteur Matière Organique
```
MO = 3.5%
om_factor = 1 + (3.5 / 10) = 1.35
```

**Pourquoi ajouter?**
MO = effet tampon + résiste aux changements pH
→ Plus de MO = plus d'amendement nécessaire

### Facteur Eau
```
Qualité normale → water_factor = 1.0
```

---

## ÉTAPE 4: Calcul du Dosage de Base

### Formule Complète
```
Dosage = Δ pH × 10 × 500 × texture × CEC_factor × OM_factor × water
```

### Application Numérique
```
Dosage = 1.25 × 10 × 500 × 1.4 × 1.5 × 1.35 × 1.0

Étape par étape:
1.25 × 10 = 12.5
12.5 × 500 = 6,250
6,250 × 1.4 = 8,750
8,750 × 1.5 = 13,125
13,125 × 1.35 = 17,718.75
```

✓ **Dosage de base: 17,718.75 kg/ha**

---

## ÉTAPE 5: Ajustement par Amendement

### Amendements Basiques Recommandés

#### 1. Chaux vive (CaO) - Réaction RAPIDE
```
Vitesse rapide → facteur = 1.0
Dosage = 17,718.75 × 1.0 = 17,718.75 kg/ha
```

**Caractéristiques:**
- 70% Ca
- Réaction: 2-4 semaines (sol argileux: 6-8 semaines)
- Action très rapide mais coûteuse

#### 2. Carbonate de calcium (CaCO3) - Réaction MOYENNE
```
Vitesse moyenne → facteur = 1.2
Dosage = 17,718.75 × 1.2 = 21,262.5 kg/ha
```

**Caractéristiques:**
- 40% Ca
- Réaction: 6-12 semaines (sol argileux)
- Standard agricole, bon rapport qualité/prix

#### 3. Dolomite - Réaction MOYENNE
```
Vitesse moyenne → facteur = 1.2
Dosage = 17,718.75 × 1.2 = 21,262.5 kg/ha
```

**Avantage:**
- 21% Ca + 13% Mg
- Corrige le pH + apporte magnésium

#### 4. Cendres de bois (BIO) - Réaction RAPIDE
```
Vitesse rapide → facteur = 1.0
Dosage = 17,718.75 × 1.0 = 17,718.75 kg/ha
```

**Avantage pour petits paysans:**
- GRATUIT (sous-produit)
- 25% Ca + 5% Mg + Potasse
- Accessible localement

#### 5. Compost mûr (BIO) - Réaction LENTE
```
Vitesse lente → facteur = 1.2
Dosage = 17,718.75 × 1.2 = 21,262.5 kg/ha
```

**Avantage:**
- Production locale possible
- Améliore structure + pH
- Action progressive et durable

---

## ÉTAPE 6: Fourchette de Dosage

Pour permettre une adaptation locale:

```
Minimum: 17,718.75 × 0.8 = 14,175 kg/ha  (-20%)
Optimal: 17,718.75 kg/ha
Maximum: 17,718.75 × 1.2 = 21,262.5 kg/ha  (+20%)
```

**Quand utiliser chaque dosage?**

- **Minimum (14,175 kg/ha):**
  - Budget limité
  - Correction progressive sur 2-3 ans
  - Sol peu dégradé

- **Optimal (17,718 kg/ha):**
  - Recommandation standard
  - Correction en 1 saison

- **Maximum (21,262 kg/ha):**
  - Sol très acide
  - Correction rapide nécessaire
  - Sol très argileux

---

## ÉTAPE 7: Recommandations d'Application

### Mode d'Application
```
1. Période: Avant préparation du lit de semence
2. Incorporation: 15-20 cm de profondeur
3. Uniformité: Épandage régulier sur toute la parcelle
```

### Fractionnement
```
Pour sol argileux avec dosage > 3000 kg/ha:

Application fractionnée recommandée:
- 1ère application: 10,000 kg/ha
- Attendre 4-6 semaines
- 2ème application: 7,718 kg/ha
```

**Avantage du fractionnement:**
- Évite le choc calcique
- Meilleure réaction du sol
- Réduit les risques de blocage des nutriments

### Délai avant Culture
```
Sol argileux:
- Chaux vive: 4-6 semaines
- Carbonate: 6-12 semaines
- Compost: Peut être appliqué juste avant
```

---

## ÉTAPE 8: Avertissements Spécifiques

### ⚠️ Risques Identifiés

#### 1. Dosage Élevé (> 5000 kg/ha)
```
17,718 kg/ha > 5000 kg/ha
→ RISQUE: Blocage du fer et manganèse
```

**Prévention:**
- Fractionner l'application
- Surveiller les signes de carence (chlorose)
- Analyse foliaire recommandée

#### 2. Sol Argileux
```
Texture = argileux
→ ATTENTION: Réaction très lente
```

**Patience requise:**
- Ne pas sur-corriger
- Attendre minimum 8-12 semaines
- Analyser le pH avant de rajouter

#### 3. Impact sur le Gombo
```
Gombo tolère pH 6.0-7.5
→ Risque faible si respect dosage optimal
```

---

## ÉTAPE 9: Coût Estimatif (Sénégal)

### Amendements Chimiques

#### Carbonate de calcium (CaCO3)
```
Prix: ~20,000 FCFA/tonne
Dosage: 17.7 tonnes/ha
Coût: 17.7 × 20,000 = 354,000 FCFA/ha
```

#### Dolomite
```
Prix: ~25,000 FCFA/tonne
Dosage: 21.3 tonnes/ha
Coût: 21.3 × 25,000 = 532,500 FCFA/ha
```

### Amendements BIO (Accessibles)

#### Cendres de bois
```
Prix: GRATUIT (collecte)
Dosage: 17.7 tonnes/ha
Coût: 0 FCFA/ha (sauf transport)
```

#### Compost mûr
```
Prix: Production locale ou 10,000 FCFA/tonne
Dosage: 21.3 tonnes/ha
Coût: 0-213,000 FCFA/ha
```

---

## ÉTAPE 10: Suivi Post-Application

### Calendrier de Surveillance

#### Semaine 2-4
```
- Observer la couleur du sol
- Pas encore de changement de pH significatif
```

#### Semaine 6-8 (Sol argileux)
```
- Première mesure de pH recommandée
- pH attendu: 5.8-6.2 (augmentation de 0.3-0.7)
```

#### Semaine 12-16
```
- Mesure de pH finale
- pH attendu: 6.5-6.8 (proche de la cible)
- Décision: application complémentaire si nécessaire
```

---

## Résultat Final

### Recommandation Optimale pour ce Cas

```yaml
Amendement recommandé: Cendres de bois + Compost

Stratégie:
  1. Cendres de bois: 10,000 kg/ha (gratuit)
  2. Compost: 7,700 kg/ha (production locale)
  
Coût total: 0-77,000 FCFA/ha
Délai: 8-12 semaines
pH final attendu: 6.5-6.8

Avantages:
  - Économique
  - Bio/agroécologie
  - Améliore structure du sol
  - Accessible aux petits paysans
```

---

## Validation Terrain

Ce calcul doit être **validé par:**
1. Analyse de sol initiale en laboratoire
2. Test sur parcelle pilote (0.1 ha)
3. Suivi mensuel du pH
4. Ajustement selon résultats

**Contact pour accompagnement:**
Abdoulaye Diome SARR
layediomesarr@gmail.com
(+221) 78 734 56 27
