# Backend Setup and Running Guide

## Quick Start

### 1. Install Dependencies (Already Done! ✅)
```bash
pip install -r requirements.txt
```

### 2. Start the Backend Server
```bash
python api_server.py
```

The API server will start on **http://localhost:8000**

## Testing the API

### Health Check
Visit: http://localhost:8000/health

Should return:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda" or "cpu",
  "classes": ["glioma", "meningioma", "pituitary", "no_tumor"]
}
```

### API Documentation
Visit: http://localhost:8000/docs
- Interactive API documentation (Swagger UI)

## Running Both Frontend and Backend

### Terminal 1 - Frontend (Next.js)
```bash
npm run dev
```
Running on: http://localhost:3003

### Terminal 2 - Backend (FastAPI)
```bash
python api_server.py
```
Running on: http://localhost:8000

## Model Information

- **Model File**: `models/brain_tumor_classifier.pth` (16.4 MB)
- **Architecture**: EfficientNet-B0
- **Input Size**: 224x224 RGB images
- **Classes**: 4 tumor types
  1. Glioma
  2. Meningioma
  3. Pituitary
  4. No Tumor

## Endpoints

### POST /predict
Upload MRI image for tumor detection

**Request**:
- multipart/form-data with image file

**Response**:
```json
{
  "success": true,
  "predicted_class": "glioma",
  "confidence": 95.2,
  "probabilities": {
    "glioma": 95.2,
    "meningioma": 2.3,
    "pituitary": 1.5,
    "no_tumor": 1.0
  },
  "tumor_detected": true,
  "location": "Cerebral hemisphere (likely frontal or temporal lobe)"
}
```

## Troubleshooting

### Error: "Model not found"
- Ensure `models/brain_tumor_classifier.pth` exists
- Run `python train_model.py` if needed to train model

### Error: "Port 8000 already in use"
- Change port in `api_server.py`: `uvicorn.run(app, port=8001)`

### CORS Errors
- Frontend is configured for ports 3000 and 3003
- Add more origins in `api_server.py` if needed
