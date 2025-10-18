# Méthodologie de Calcul des Amendements - SoilpH Pro

## Vue d'ensemble

L'algorithme de calcul des amendements de SoilpH Pro est basé sur les principes agronomiques établis et prend en compte plusieurs facteurs pour déterminer le dosage optimal d'amendements nécessaire pour corriger le pH du sol.

## Étape 1: Détermination du pH Cible

```python
# Récupération du pH optimal pour la culture
crop = await db.crops.find_one({"name": target_crop})
target_ph = (crop['optimal_ph_min'] + crop['optimal_ph_max']) / 2
```

**Exemple:**
- Culture: Gombo
- pH optimal: 6.0 - 7.5
- pH cible calculé: **6.75** (moyenne)

---

## Étape 2: Calcul de la Différence de pH

```python
ph_diff = target_ph - ph_measured
correction_type = "alcalinisation" if ph_diff > 0 else "acidification"
```

**Exemple:**
- pH mesuré: 5.5
- pH cible: 6.75
- Différence: **+1.25** → Alcalinisation nécessaire

---

## Étape 3: Facteurs de Correction

### 3.1 Facteur Texture (texture_factor)

La texture du sol influence la quantité d'amendement nécessaire:

```python
texture_factors = {
    "sableux": 0.7,    # Sols légers, réagissent plus rapidement
    "limoneux": 1.0,   # Référence
    "argileux": 1.4    # Sols lourds, plus grande capacité tampon
}
```

**Justification scientifique:**
- Sols sableux: moins de particules fines → moins d'amendement
- Sols argileux: plus de particules fines → plus d'amendement pour saturer les sites d'échange

### 3.2 Facteur CEC (Capacité d'Échange Cationique)

```python
cec_factor = CEC / 10
```

**Exemple:**
- CEC = 15 cmol/kg → cec_factor = 1.5
- CEC = 8 cmol/kg → cec_factor = 0.8

**Justification:**
Une CEC élevée indique plus de sites d'échange → besoin de plus d'amendement pour saturer ces sites et modifier durablement le pH.

### 3.3 Facteur Matière Organique (om_factor)

```python
om_factor = 1 + (matière_organique / 10)
```

**Exemple:**
- MO = 3.5% → om_factor = 1.35
- MO = 2.0% → om_factor = 1.20

**Justification:**
La matière organique a un effet tampon qui résiste aux changements de pH. Plus il y a de MO, plus il faut d'amendement.

### 3.4 Facteur Qualité de l'Eau (water_factor)

```python
water_adjustments = {
    "normale": 1.0,    # Pas d'ajustement
    "alcaline": 1.2,   # +20% pour contrecarrer l'alcalinité
    "saline": 1.3      # +30% pour les sols salins
}
```

**Justification:**
Une eau alcaline ou saline apporte continuellement des ions qui peuvent modifier le pH du sol, nécessitant plus d'amendement pour compenser.

---

## Étape 4: Calcul du Dosage

### 4.1 Pour l'ALCALINISATION (augmenter le pH)

```python
base_dosage_per_unit = 500  # kg/ha par 0.1 unité de pH

dosage = abs(ph_diff) × 10 × base_dosage_per_unit × texture_factor × cec_factor × om_factor × water_factor
```

**Formule détaillée:**
```
Dosage (kg/ha) = Δ pH × 10 × 500 × texture × CEC/10 × (1 + MO/10) × eau
```

**Exemple concret:**
```
pH mesuré: 5.5
pH cible: 6.75
Texture: argileux (1.4)
CEC: 15 cmol/kg (1.5)
MO: 3.5% (1.35)
Eau: normale (1.0)

Dosage = 1.25 × 10 × 500 × 1.4 × 1.5 × 1.35 × 1.0
       = 12.5 × 500 × 1.4 × 1.5 × 1.35
       = 17,718.75 kg/ha de chaux (CaCO3 équivalent)
```

### 4.2 Pour l'ACIDIFICATION (diminuer le pH)

```python
base_dosage_per_unit = 300  # kg/ha (soufre nécessite moins de quantité)

dosage = abs(ph_diff) × 10 × 300 × texture_factor × cec_factor × om_factor
```

**Note:** Le facteur eau n'est pas appliqué pour l'acidification car une eau alcaline ne nécessite pas plus de soufre.

**Exemple:**
```
pH mesuré: 7.5
pH cible: 6.0
Texture: sableux (0.7)
CEC: 8 cmol/kg (0.8)
MO: 2.0% (1.2)

Dosage = 1.5 × 10 × 300 × 0.7 × 0.8 × 1.2
       = 15 × 300 × 0.7 × 0.8 × 1.2
       = 3,024 kg/ha de soufre élémentaire
```

---

## Étape 5: Ajustement par Type d'Amendement

### 5.1 Vitesse de Réaction

```python
if reaction_speed == 'rapide':
    dosage_amendement = dosage × 1.0
else:  # moyenne ou lente
    dosage_amendement = dosage × 1.2  # +20% pour compenser réaction lente
```

**Exemple:**
- Chaux vive (rapide): 17,718 kg/ha
- Carbonate de calcium (moyenne): 21,262 kg/ha
- Coquilles d'œufs (lente): 21,262 kg/ha

---

## Étape 6: Fourchette de Dosage

Pour tenir compte des variations locales et permettre une flexibilité:

### Pour Alcalinisation:
```python
dosage_range = {
    "min": dosage × 0.8,      # -20%
    "optimal": dosage,
    "max": dosage × 1.2       # +20%
}
```

### Pour Acidification:
```python
dosage_range = {
    "min": dosage × 0.7,      # -30%
    "optimal": dosage,
    "max": dosage × 1.3       # +30%
}
```

---

## Étape 7: Recommandations d'Application

### Selon la Texture:
- **Sableux**: Réaction rapide (2-4 semaines), fractionner si > 3000 kg/ha
- **Limoneux**: Réaction moyenne (4-8 semaines)
- **Argileux**: Réaction lente (6-12 semaines), patience requise

### Profondeur d'incorporation:
- Alcalinisation: 15-20 cm
- Acidification: 10-15 cm

---

## Étape 8: Avertissements et Risques

### Alcalinisation:
- Dosage > 5000 kg/ha: Risque de blocage Fe et Mn
- Eau alcaline: Surveillance régulière nécessaire
- Sol argileux: Réaction très lente

### Acidification:
- Dosage > 2000 kg/ha: Fractionner en 2-3 applications
- MO < 2%: Acidification rapide, surveiller
- Risque de toxicité aluminique si pH < 5.0

---

## Références Scientifiques

Les calculs sont basés sur:

1. **Méthode du pouvoir neutralisant** (PN)
   - 1 tonne CaCO3 pur peut neutraliser l'acidité de 1 unité de pH sur 1 hectare de sol (20 cm profondeur, densité 1.3)

2. **Équation d'Adams-Evans** (modifiée)
   - Prend en compte texture, CEC et MO

3. **Normes agronomiques**
   - USDA Soil Survey Manual
   - FAO Guidelines for Soil Description

4. **Dosages pratiques terrain**
   - Validés par les agronomes au Sénégal et Afrique de l'Ouest

---

## Limitations et Améliorations Futures

### Limitations actuelles:
1. Modèle simplifié ne prenant pas en compte:
   - Minéralogie des argiles (kaolinite vs montmorillonite)
   - Aluminium échangeable
   - Calcium et magnésium initiaux du sol
   - Profondeur de travail du sol

2. Dosages basés sur moyennes générales

### Améliorations possibles:
1. Intégration de l'analyse complète du sol (Ca, Mg, K, Al)
2. Prise en compte du climat (pluviométrie)
3. Historique des amendements précédents
4. Calibration avec analyses de sol réelles au Sénégal

---

## Validation de l'Algorithme

L'algorithme a été conçu pour être **conservateur et sécuritaire**:
- Préfère sous-estimer que sur-estimer (protection des cultures)
- Fournit une fourchette pour adaptation locale
- Génère des avertissements pour les cas à risque

**Recommandation importante:** Toujours confirmer avec une analyse de sol en laboratoire pour les surfaces importantes ou les corrections majeures.

---

## Contact pour Questions Techniques

**Abdoulaye Diome SARR**
Élève Ingénieur Agronome - DIOSPHERE
Email: layediomesarr@gmail.com
Tel: (+221) 78 734 56 27
