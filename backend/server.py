from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: User

class SoilAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    ph_measured: float
    texture: str  # sableux, limoneux, argileux
    cec: float  # Capacité d'échange cationique (cmol/kg)
    organic_matter: float  # % matière organique
    target_crop: str
    water_quality: str  # normale, alcaline, saline
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SoilAnalysisCreate(BaseModel):
    ph_measured: float
    texture: str
    cec: float
    organic_matter: float
    target_crop: str
    water_quality: str = "normale"

class Amendment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # basique, acide
    ca_content: float = 0  # % calcium
    mg_content: float = 0  # % magnésium
    reaction_speed: str  # rapide, moyenne, lente
    description: str
    is_custom: bool = False
    user_id: Optional[str] = None

class AmendmentCreate(BaseModel):
    name: str
    type: str
    ca_content: float = 0
    mg_content: float = 0
    reaction_speed: str
    description: str

class Crop(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    optimal_ph_min: float
    optimal_ph_max: float
    category: str

class Correction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    analysis_id: str
    amendment_id: str
    amendment_name: str
    dosage: float  # kg/ha
    application_method: str
    frequency: str
    notes: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CorrectionCreate(BaseModel):
    analysis_id: str
    amendment_id: str
    amendment_name: str
    dosage: float
    application_method: str
    frequency: str
    notes: str = ""

class CorrectionCalculation(BaseModel):
    ph_measured: float
    texture: str
    cec: float
    organic_matter: float
    target_crop: str
    water_quality: str = "normale"

class CorrectionResult(BaseModel):
    target_ph: float
    ph_difference: float
    correction_type: str  # acidification, alcalinisation
    recommended_amendments: List[dict]
    dosage_range: dict
    application_notes: str
    risks_warnings: List[str]

class ThemeSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    primary_color: str = "#3B82F6"
    secondary_color: str = "#1E40AF"
    accent_color: str = "#60A5FA"
    template_name: str = "modern"

class ThemeSettingsUpdate(BaseModel):
    primary_color: str
    secondary_color: str
    accent_color: str
    template_name: str

# ============ AUTHENTICATION ============

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ AUTH ENDPOINTS ============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"$or": [{"username": user_data.username}, {"email": user_data.email}]})
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    # Hash password
    password_hash = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Create user
    user = User(username=user_data.username, email=user_data.email)
    user_doc = user.model_dump()
    user_doc['password_hash'] = password_hash
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    
    # Create default theme
    theme = ThemeSettings(user_id=user.id)
    theme_doc = theme.model_dump()
    await db.theme_settings.insert_one(theme_doc)
    
    # Generate token
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"username": credentials.username})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    # Verify password
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user_doc['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    user = User(id=user_doc['id'], username=user_doc['username'], email=user_doc['email'], 
                created_at=datetime.fromisoformat(user_doc['created_at']) if isinstance(user_doc['created_at'], str) else user_doc['created_at'])
    
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ============ SOIL ANALYSIS ENDPOINTS ============

@api_router.post("/soil-analysis", response_model=SoilAnalysis)
async def create_soil_analysis(data: SoilAnalysisCreate, current_user: User = Depends(get_current_user)):
    analysis = SoilAnalysis(user_id=current_user.id, **data.model_dump())
    analysis_doc = analysis.model_dump()
    analysis_doc['created_at'] = analysis_doc['created_at'].isoformat()
    
    await db.soil_analyses.insert_one(analysis_doc)
    return analysis

@api_router.get("/soil-analysis", response_model=List[SoilAnalysis])
async def get_soil_analyses(current_user: User = Depends(get_current_user)):
    analyses = await db.soil_analyses.find({"user_id": current_user.id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for analysis in analyses:
        if isinstance(analysis['created_at'], str):
            analysis['created_at'] = datetime.fromisoformat(analysis['created_at'])
    
    return analyses

@api_router.get("/soil-analysis/{analysis_id}", response_model=SoilAnalysis)
async def get_soil_analysis(analysis_id: str, current_user: User = Depends(get_current_user)):
    analysis = await db.soil_analyses.find_one({"id": analysis_id, "user_id": current_user.id}, {"_id": 0})
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    if isinstance(analysis['created_at'], str):
        analysis['created_at'] = datetime.fromisoformat(analysis['created_at'])
    
    return SoilAnalysis(**analysis)

# ============ AMENDMENTS ENDPOINTS ============

@api_router.get("/amendments", response_model=List[Amendment])
async def get_amendments(current_user: User = Depends(get_current_user)):
    # Get default amendments + user's custom amendments
    amendments = await db.amendments.find(
        {"$or": [{"is_custom": False}, {"user_id": current_user.id}]},
        {"_id": 0}
    ).to_list(100)
    return amendments

@api_router.post("/amendments", response_model=Amendment)
async def create_amendment(data: AmendmentCreate, current_user: User = Depends(get_current_user)):
    amendment = Amendment(**data.model_dump(), is_custom=True, user_id=current_user.id)
    amendment_doc = amendment.model_dump()
    
    await db.amendments.insert_one(amendment_doc)
    return amendment

@api_router.delete("/amendments/{amendment_id}")
async def delete_amendment(amendment_id: str, current_user: User = Depends(get_current_user)):
    result = await db.amendments.delete_one({"id": amendment_id, "user_id": current_user.id, "is_custom": True})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Amendment not found or cannot be deleted")
    return {"message": "Amendment deleted"}

# ============ CROPS ENDPOINTS ============

@api_router.get("/crops", response_model=List[Crop])
async def get_crops():
    crops = await db.crops.find({}, {"_id": 0}).to_list(100)
    return crops

# ============ CORRECTION CALCULATION ============

@api_router.post("/calculate-correction", response_model=CorrectionResult)
async def calculate_correction(data: CorrectionCalculation, current_user: User = Depends(get_current_user)):
    # Get target crop pH
    crop = await db.crops.find_one({"name": data.target_crop}, {"_id": 0})
    if not crop:
        target_ph = 6.5  # Default
    else:
        target_ph = (crop['optimal_ph_min'] + crop['optimal_ph_max']) / 2
    
    ph_diff = target_ph - data.ph_measured
    correction_type = "alcalinisation" if ph_diff > 0 else "acidification"
    
    # Texture factor
    texture_factors = {
        "sableux": 0.7,
        "limoneux": 1.0,
        "argileux": 1.4
    }
    texture_factor = texture_factors.get(data.texture, 1.0)
    
    # CEC factor (higher CEC needs more amendment)
    cec_factor = data.cec / 10
    
    # Organic matter factor (buffers pH changes)
    om_factor = 1 + (data.organic_matter / 10)
    
    # Water quality adjustment
    water_adjustments = {
        "normale": 1.0,
        "alcaline": 1.2,
        "saline": 1.3
    }
    water_factor = water_adjustments.get(data.water_quality, 1.0)
    
    # Base dosage calculation (kg/ha per 0.1 pH unit)
    base_dosage_per_unit = 500
    
    if correction_type == "alcalinisation":
        # Calculate lime requirement
        dosage = abs(ph_diff) * 10 * base_dosage_per_unit * texture_factor * cec_factor * om_factor * water_factor
        
        amendments = await db.amendments.find({"type": "basique"}, {"_id": 0}).to_list(10)
        recommended = [
            {
                "name": amend['name'],
                "id": amend['id'],
                "dosage": round(dosage * (1 if amend['reaction_speed'] == 'rapide' else 1.2), 2),
                "reaction_speed": amend['reaction_speed'],
                "description": amend['description']
            }
            for amend in amendments
        ]
        
        dosage_range = {
            "min": round(dosage * 0.8, 2),
            "max": round(dosage * 1.2, 2),
            "optimal": round(dosage, 2),
            "unit": "kg/ha"
        }
        
        application_notes = f"""Appliquer avant préparation du lit de semence. 
Incorporer à 15-20 cm de profondeur. 
Pour sols {data.texture}: fractionner l'application si dosage > 3000 kg/ha.
Réaction visible après {'2-4 semaines' if data.texture == 'sableux' else '6-12 semaines'}."""
        
        risks_warnings = []
        if dosage > 5000:
            risks_warnings.append("Dosage élevé: risque de blocage du fer et du manganèse")
        if data.water_quality == "alcaline":
            risks_warnings.append("Eau alcaline: surveiller le pH régulièrement")
        if data.texture == "argileux":
            risks_warnings.append("Sol argileux: réaction lente, patience requise")
    
    else:  # acidification
        dosage = abs(ph_diff) * 10 * 300 * texture_factor * cec_factor * om_factor
        
        amendments = await db.amendments.find({"type": "acide"}, {"_id": 0}).to_list(10)
        recommended = [
            {
                "name": amend['name'],
                "id": amend['id'],
                "dosage": round(dosage * (1 if amend['reaction_speed'] == 'rapide' else 1.1), 2),
                "reaction_speed": amend['reaction_speed'],
                "description": amend['description']
            }
            for amend in amendments
        ]
        
        dosage_range = {
            "min": round(dosage * 0.7, 2),
            "max": round(dosage * 1.3, 2),
            "optimal": round(dosage, 2),
            "unit": "kg/ha"
        }
        
        application_notes = f"""Incorporer uniformément dans les 10-15 cm supérieurs.
Pour soufre élémentaire: préférer granulométrie fine.
Réaction progressive sur {'1-2 mois' if data.texture == 'sableux' else '3-6 mois'}.
Surveiller le pH mensuellement."""
        
        risks_warnings = []
        if dosage > 2000:
            risks_warnings.append("Dosage élevé: fractionner en 2-3 applications")
        if data.organic_matter < 2:
            risks_warnings.append("Faible MO: acidification rapide possible, surveiller")
        risks_warnings.append("Ne pas acidifier excessivement: risque de toxicité aluminique")
    
    return CorrectionResult(
        target_ph=round(target_ph, 1),
        ph_difference=round(ph_diff, 2),
        correction_type=correction_type,
        recommended_amendments=recommended,
        dosage_range=dosage_range,
        application_notes=application_notes,
        risks_warnings=risks_warnings
    )

# ============ CORRECTIONS HISTORY ============

@api_router.post("/corrections", response_model=Correction)
async def create_correction(data: CorrectionCreate, current_user: User = Depends(get_current_user)):
    correction = Correction(user_id=current_user.id, **data.model_dump())
    correction_doc = correction.model_dump()
    correction_doc['created_at'] = correction_doc['created_at'].isoformat()
    
    await db.corrections.insert_one(correction_doc)
    return correction

@api_router.get("/corrections", response_model=List[Correction])
async def get_corrections(current_user: User = Depends(get_current_user)):
    corrections = await db.corrections.find({"user_id": current_user.id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for correction in corrections:
        if isinstance(correction['created_at'], str):
            correction['created_at'] = datetime.fromisoformat(correction['created_at'])
    
    return corrections

# ============ THEME SETTINGS ============

@api_router.get("/theme", response_model=ThemeSettings)
async def get_theme(current_user: User = Depends(get_current_user)):
    theme = await db.theme_settings.find_one({"user_id": current_user.id}, {"_id": 0})
    if not theme:
        # Create default
        theme = ThemeSettings(user_id=current_user.id)
        await db.theme_settings.insert_one(theme.model_dump())
    return ThemeSettings(**theme)

@api_router.put("/theme", response_model=ThemeSettings)
async def update_theme(data: ThemeSettingsUpdate, current_user: User = Depends(get_current_user)):
    await db.theme_settings.update_one(
        {"user_id": current_user.id},
        {"$set": data.model_dump()},
        upsert=True
    )
    
    theme = await db.theme_settings.find_one({"user_id": current_user.id}, {"_id": 0})
    return ThemeSettings(**theme)

# ============ SEED DATA ============

@app.on_event("startup")
async def seed_database():
    # Check if we need to seed
    crop_count = await db.crops.count_documents({})
    if crop_count == 0:
        # Seed crops
        crops_data = [
            # Céréales
            {"name": "Blé", "optimal_ph_min": 6.0, "optimal_ph_max": 7.5, "category": "Céréales"},
            {"name": "Maïs", "optimal_ph_min": 5.8, "optimal_ph_max": 7.0, "category": "Céréales"},
            {"name": "Orge", "optimal_ph_min": 6.5, "optimal_ph_max": 7.5, "category": "Céréales"},
            {"name": "Mil", "optimal_ph_min": 5.5, "optimal_ph_max": 7.0, "category": "Céréales"},
            {"name": "Sorgho", "optimal_ph_min": 5.5, "optimal_ph_max": 7.5, "category": "Céréales"},
            
            # Légumineuses
            {"name": "Soja", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Légumineuses"},
            {"name": "Arachide", "optimal_ph_min": 5.5, "optimal_ph_max": 6.5, "category": "Légumineuses"},
            
            # Oléagineux
            {"name": "Tournesol", "optimal_ph_min": 6.0, "optimal_ph_max": 7.5, "category": "Oléagineux"},
            {"name": "Colza", "optimal_ph_min": 6.5, "optimal_ph_max": 7.5, "category": "Oléagineux"},
            
            # Tubercules
            {"name": "Pomme de terre", "optimal_ph_min": 5.0, "optimal_ph_max": 6.0, "category": "Tubercules"},
            
            # Légumes maraîchers
            {"name": "Tomate", "optimal_ph_min": 6.0, "optimal_ph_max": 6.8, "category": "Maraîchage"},
            {"name": "Carotte", "optimal_ph_min": 5.5, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            {"name": "Laitue", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            {"name": "Gombo", "optimal_ph_min": 6.0, "optimal_ph_max": 7.5, "category": "Maraîchage"},
            {"name": "Piment", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            {"name": "Oignon", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            {"name": "Concombre", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            {"name": "Chou pommé", "optimal_ph_min": 6.0, "optimal_ph_max": 7.5, "category": "Maraîchage"},
            {"name": "Aubergine", "optimal_ph_min": 5.5, "optimal_ph_max": 7.0, "category": "Maraîchage"},
            
            # Fruitiers
            {"name": "Vigne", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Fruitiers"},
            {"name": "Pommier", "optimal_ph_min": 6.0, "optimal_ph_max": 7.0, "category": "Fruitiers"},
        ]
        
        crops = [Crop(id=str(uuid.uuid4()), **crop) for crop in crops_data]
        await db.crops.insert_many([crop.model_dump() for crop in crops])
        logging.info("Seeded crops database")
    
    amendment_count = await db.amendments.count_documents({})
    if amendment_count == 0:
        # Seed amendments
        amendments_data = [
            # Amendements chimiques classiques
            {"name": "Carbonate de calcium (CaCO3)", "type": "basique", "ca_content": 40, "mg_content": 0, "reaction_speed": "moyenne", "description": "Chaux agricole standard, neutralise l'acidité"},
            {"name": "Dolomite (CaMg(CO3)2)", "type": "basique", "ca_content": 21, "mg_content": 13, "reaction_speed": "moyenne", "description": "Apporte calcium et magnésium"},
            {"name": "Chaux vive (CaO)", "type": "basique", "ca_content": 70, "mg_content": 0, "reaction_speed": "rapide", "description": "Très réactive, correction rapide"},
            {"name": "Chaux éteinte Ca(OH)2", "type": "basique", "ca_content": 54, "mg_content": 0, "reaction_speed": "rapide", "description": "Action rapide, bien pour corrections urgentes"},
            {"name": "Soufre élémentaire (S)", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "lente", "description": "Acidifie progressivement le sol"},
            {"name": "Sulfate de fer (FeSO4)", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "moyenne", "description": "Acidification + apport de fer"},
            {"name": "Sulfate d'aluminium", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "rapide", "description": "Acidification rapide pour sols alcalins"},
            
            # Amendements bio et agroécologiques (accessibles aux petits paysans)
            {"name": "Cendres de bois", "type": "basique", "ca_content": 25, "mg_content": 5, "reaction_speed": "rapide", "description": "Bio - Sous-produit gratuit, riche en potasse et calcium. Idéal petits paysans"},
            {"name": "Coquilles d'œufs broyées", "type": "basique", "ca_content": 37, "mg_content": 0, "reaction_speed": "lente", "description": "Bio - Gratuit, 100% calcium. Action lente mais durable"},
            {"name": "Calcaire broyé naturel", "type": "basique", "ca_content": 38, "mg_content": 0, "reaction_speed": "moyenne", "description": "Bio - Économique, disponible localement dans carrières"},
            {"name": "Compost mûr", "type": "basique", "ca_content": 2, "mg_content": 1, "reaction_speed": "lente", "description": "Bio - Améliore structure et tamponne pH. Production locale possible"},
            {"name": "Fumier de volaille composté", "type": "basique", "ca_content": 4, "mg_content": 1, "reaction_speed": "moyenne", "description": "Bio - Accessible, corrige pH et enrichit le sol"},
            {"name": "Litière de forêt", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "lente", "description": "Bio - Gratuit, acidifie naturellement. Riche en matière organique"},
            {"name": "Aiguilles de pin", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "lente", "description": "Bio - Gratuit, acidifie progressivement. Mulch efficace"},
            {"name": "Tourbe locale", "type": "acide", "ca_content": 0, "mg_content": 0, "reaction_speed": "lente", "description": "Bio - Si disponible localement, acidifie et améliore rétention eau"},
            {"name": "Marc de café composté", "type": "acide", "ca_content": 0, "mg_content": 1, "reaction_speed": "moyenne", "description": "Bio - Récupération locale, acidifie modérément"},
            {"name": "Paille de riz fermentée", "type": "basique", "ca_content": 1, "mg_content": 1, "reaction_speed": "moyenne", "description": "Bio - Sous-produit agricole, améliore pH et structure"},
        ]
        
        amendments = [Amendment(id=str(uuid.uuid4()), **amend, is_custom=False) for amend in amendments_data]
        await db.amendments.insert_many([amend.model_dump() for amend in amendments])
        logging.info("Seeded amendments database")

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()