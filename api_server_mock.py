"""
Simple API Server for NeuroVision AI - No PyTorch Version
This version mocks predictions for frontend testing without requiring PyTorch
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import random
from typing import Dict

app = FastAPI(title="NeuroVision AI API (Mock)", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3003", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CLASS_NAMES = ["glioma", "meningioma", "pituitary", "no_tumor"]

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": True,
        "device": "mock",
        "classes": CLASS_NAMES
    }

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Mock prediction endpoint for testing
    Returns randomized predictions
    """
    try:
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="Must upload an image file")
        
        # Mock prediction
        pred_idx = random.randint(0, 3)
        predicted_class = CLASS_NAMES[pred_idx]
        confidence = random.uniform(75, 98)
        
        # Random probabilities
        probs = [random.uniform(0, 100) for _ in CLASS_NAMES]
        total = sum(probs)
        probs = [p/total * 100 for p in probs]
        probs[pred_idx] = confidence
        
        prob_dict = {class_name: round(prob, 2) for class_name, prob in zip(CLASS_NAMES, probs)}
        
        tumor_detected = predicted_class != "no_tumor"
        
        location = "Unknown"
        if tumor_detected:
            locations = {
                "glioma": "Cerebral hemisphere (likely frontal or temporal lobe)",
                "meningioma": "Brain covering (meninges)",
                "pituitary": "Pituitary gland (base of brain)"
            }
            location = locations.get(predicted_class, "Unknown")
        
        return JSONResponse(content={
            "success": True,
            "predicted_class": predicted_class,
            "confidence": round(confidence, 2),
            "probabilities": prob_dict,
            "tumor_detected": tumor_detected,
            "location": location,
            "all_classes": CLASS_NAMES,
            "note": "MOCK MODE - Using random predictions for testing"
        })
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/")
async def root():
    return {
        "name": "NeuroVision AI API (Mock Mode)",
        "version": "1.0.0",
        "note": "Running in mock mode for testing. Install PyTorch for real predictions."
    }

if __name__ == "__main__":
    import uvicorn
    print("🧠 Starting NeuroVision AI Mock Server...")
    print("⚠️  Running in MOCK mode - predictions are randomized")
    print("📍 Server: http://localhost:8000")
    print("Press CTRL+C to stop the server")
    uvicorn.run(app, host="0.0.0.0", port=8000)
