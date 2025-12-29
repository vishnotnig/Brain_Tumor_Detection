"""
FastAPI server for NeuroVision AI brain tumor detection.

Endpoints:
    POST /predict - Upload MRI image and get tumor prediction
    GET /health - Health check endpoint
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import torch
import numpy as np
from PIL import Image
import io
from typing import Dict, List
import os

from monai.networks.nets import EfficientNetBN
from monai.transforms import Compose, EnsureChannelFirst, EnsureType, NormalizeIntensity, Resize

app = FastAPI(title="NeuroVision AI API", version="1.0.0")

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3003", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for model
MODEL = None
DEVICE = None
TRANSFORMS = None
CLASS_NAMES = ["glioma", "meningioma", "pituitary", "no_tumor"]
MODEL_PATH = os.path.join("models", "brain_tumor_classifier.pth")


def build_model(num_classes: int) -> EfficientNetBN:
    """Build the EfficientNet model architecture"""
    return EfficientNetBN(
        model_name="efficientnet-b0",
        spatial_dims=2,
        in_channels=3,
        num_classes=num_classes,
    )


def get_inference_transforms() -> Compose:
    """Get the image transformation pipeline"""
    return Compose([
        EnsureChannelFirst(channel_dim=-1),
        Resize(spatial_size=(224, 224)),
        NormalizeIntensity(nonzero=True, channel_wise=True),
        EnsureType(dtype=torch.float32),
    ])


def load_model():
    """Load the trained model on startup"""
    global MODEL, DEVICE, TRANSFORMS, CLASS_NAMES
    
    DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {DEVICE}")
    
    if not os.path.isfile(MODEL_PATH):
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. "
            "Please ensure brain_tumor_classifier.pth exists in the models/ directory."
        )
    
    # Load checkpoint
    checkpoint = torch.load(MODEL_PATH, map_location=DEVICE, weights_only=False)
    CLASS_NAMES = checkpoint.get("class_names", CLASS_NAMES)
    
    # Initialize and load model
    MODEL = build_model(num_classes=len(CLASS_NAMES))
    MODEL.load_state_dict(checkpoint["model_state_dict"])
    MODEL.to(DEVICE)
    MODEL.eval()
    
    TRANSFORMS = get_inference_transforms()
    print(f"Model loaded successfully! Classes: {CLASS_NAMES}")


@app.on_event("startup")
async def startup_event():
    """Load model when server starts"""
    load_model()


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": MODEL is not None,
        "device": str(DEVICE),
        "classes": CLASS_NAMES
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Predict brain tumor type from uploaded MRI image.
    
    Args:
        file: Uploaded image file (JPG, PNG, etc.)
    
    Returns:
        JSON with prediction results including:
        - predicted_class: tumor type
        - confidence: prediction confidence (0-100)
        - probabilities: probability for each class
        - tumor_detected: boolean indicating if tumor is present
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400,
                detail="Uploaded file must be an image (JPG, PNG, etc.)"
            )
        
        # Read and process image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        image_np = np.array(image)
        
        # Apply transforms and run inference
        tensor = TRANSFORMS(image_np).unsqueeze(0).to(DEVICE)
        
        with torch.no_grad():
            logits = MODEL(tensor)
            probabilities = torch.softmax(logits, dim=1)
            confidence, pred_idx = torch.max(probabilities, dim=1)
        
        pred_idx = pred_idx.item()
        confidence_val = confidence.item() * 100
        probs = probabilities.squeeze(0).cpu().tolist()
        
        predicted_class = CLASS_NAMES[pred_idx]
        tumor_detected = predicted_class != "no_tumor"
        
        # Create probability dictionary
        prob_dict = {class_name: round(prob * 100, 2) 
                     for class_name, prob in zip(CLASS_NAMES, probs)}
        
        # Determine tumor location (simplified - would need more sophisticated detection in production)
        location = "Unknown"
        if tumor_detected:
            if predicted_class == "glioma":
                location = "Cerebral hemisphere (likely frontal or temporal lobe)"
            elif predicted_class == "meningioma":
                location = "Brain covering (meninges)"
            elif predicted_class == "pituitary":
                location = "Pituitary gland (base of brain)"
        
        return JSONResponse(content={
            "success": True,
            "predicted_class": predicted_class,
            "confidence": round(confidence_val, 2),
            "probabilities": prob_dict,
            "tumor_detected": tumor_detected,
            "location": location,
            "all_classes": CLASS_NAMES
        })
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "NeuroVision AI API",
        "version": "1.0.0",
        "endpoints": {
            "/health": "Health check",
            "/predict": "Upload image for tumor detection (POST)",
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
