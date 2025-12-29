# 🧠 NeuroVision AI - AI-Powered Brain Tumor Detection

<div align="center">

![NeuroVision AI](https://img.shields.io/badge/AI-Powered-00FFFF?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![PyTorch](https://img.shields.io/badge/PyTorch-2.1-EE4C2C?style=for-the-badge&logo=pytorch)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=for-the-badge&logo=fastapi)

**Advanced deep learning platform for automated brain tumor detection and visualization**

[Live Demo](#) • [Documentation](#features) • [Report Bug](#) • [Request Feature](#)

</div>

---

## � Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Model Information](#model-information)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

NeuroVision AI is a cutting-edge web application that leverages deep learning to detect and classify brain tumors from MRI scans. Built with modern technologies and featuring an immersive 3D brain visualization, it provides medical professionals and researchers with a powerful, intuitive tool for brain tumor analysis.

### 🌟 Key Highlights

- **AI-Powered Detection**: EfficientNet-B0 model trained on medical imaging datasets
- **Real-Time Analysis**: Instant tumor classification with confidence scores
- **3D Visualization**: Interactive brain models with tumor localization
- **4 Tumor Types**: Glioma, Meningioma, Pituitary, and No Tumor detection
- **Professional UI**: Sleek, modern interface with glassmorphism and smooth animations

---

## ✨ Features

### 🔬 AI Analysis
- ✅ Upload MRI scans (JPG, PNG, DICOM)
- ✅ Instant tumor detection and classification
- ✅ Confidence scoring and probability distribution
- ✅ Anatomical location identification

### 🎨 3D Visualization
- ✅ **Hero Display**: AI-generated brain model with subtle cyan edges
- ✅ **Analysis Display**: Translucent brain with highlighted tumor markers
- ✅ Interactive rotation and zoom
- ✅ Low-poly, optimized for web performance

### 💻 Modern Web App
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Fast, optimized Next.js application
- ✅ Real-time API integration
- ✅ Beautiful UI with Tailwind CSS

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **3D Graphics**: Three.js, React Three Fiber
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Language**: TypeScript

### Backend
- **Framework**: FastAPI
- **ML Framework**: PyTorch 2.1
- **Medical Imaging**: MONAI
- **Model**: EfficientNet-B0

### DevOps
- **Version Control**: Git
- **Deployment**: Vercel (Frontend), Render/HF Spaces (Backend)
- **CI/CD**: Automated deployments

---

## � Getting Started

### Prerequisites

```bash
Node.js >= 18.0.0
Python >= 3.10
npm or yarn
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/neurovision-ai.git
cd neurovision-ai
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install backend dependencies**
```bash
pip install -r requirements.txt
```

4. **Start the development servers**

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
python api_server.py
# Or use mock server for testing:
python api_server_mock.py
```

5. **Open your browser**
```
http://localhost:3003
```

---

## 📖 Usage

### Upload and Analyze

1. Navigate to the **"Try the AI"** section
2. Drag & drop or click to upload an MRI scan
3. Wait for processing (2-5 seconds)
4. View results:
   - Tumor detection status
   - Classification (Glioma/Meningioma/Pituitary)
   - Confidence percentage
   - Anatomical location

### 3D Visualization

- **Hero Section**: View the anatomically accurate brain model
- **Analysis Section**: Examine the translucent brain with tumor highlights
- **Controls**: Click and drag to rotate, scroll to zoom

---

## 📁 Project Structure

```
neurovision-ai/
├── app/                      # Next.js app directory
├── components/               # React components
│   ├── Brain3D.tsx          # Hero brain visualization
│   ├── Brain3DTumor.tsx     # Analysis brain with tumor
│   ├── DemoSection.tsx      # Upload and results
│   └── ...
├── lib/                      # Utilities
│   └── api.ts               # Backend API client
├── public/
│   └── models/
│       └── brain.glb        # AI-generated brain model
├── models/                   # ML models
│   └── brain_tumor_classifier.pth
├── api_server.py            # FastAPI backend (real ML)
├── api_server_mock.py       # Mock server (for testing)
├── train_model.py           # Model training script
├── predict.py               # CLI prediction tool
└── requirements.txt         # Python dependencies
```

---

## 🌐 Deployment

### Frontend (Vercel)
```bash
git push origin main
# Auto-deploys on Vercel
```

### Backend (Render/Hugging Face)
See [DEPLOYMENT.md](./BACKEND_SETUP.md) for detailed instructions.

---

## 🧬 Model Information

- **Architecture**: EfficientNet-B0
- **Input Size**: 224x224 RGB
- **Training Dataset**: Brain MRI Images
- **Classes**: 4 (Glioma, Meningioma, Pituitary, No Tumor)
- **Framework**: PyTorch + MONAI
- **Model Size**: 16.4 MB

### Performance
- **Accuracy**: ~95%+ (on test set)
- **Inference Time**: < 1 second
- **Device**: CPU/GPU compatible

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## � License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

---

## � Acknowledgments

- Brain model generated using AI image-to-3D tools
- Medical imaging processing powered by MONAI
- UI inspired by modern medical interfaces
- Built with ❤️ using Next.js and PyTorch

---

<div align="center">

**⭐ Star this repo if you find it helpful! ⭐**

Made with 🧠 by [Your Name](https://github.com/yourusername)

</div>
