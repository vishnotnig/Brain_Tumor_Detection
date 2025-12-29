/**
 * API Client for NeuroVision AI Backend
 * Handles all communication with the FastAPI server
 */

const API_BASE_URL = 'http://localhost:8000';

export interface PredictionResult {
    success: boolean;
    predicted_class: string;
    confidence: number;
    probabilities: Record<string, number>;
    tumor_detected: boolean;
    location: string;
    all_classes: string[];
}

export interface HealthCheck {
    status: string;
    model_loaded: boolean;
    device: string;
    classes: string[];
}

/**
 * Check if the API server is healthy and ready
 */
export async function checkHealth(): Promise<HealthCheck> {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            throw new Error(`Health check failed: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Health check error:', error);
        throw error;
    }
}

/**
 * Upload an MRI image and get tumor prediction
 */
export async function predictTumor(file: File): Promise<PredictionResult> {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Prediction failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Prediction error:', error);
        throw error;
    }
}

/**
 * Format tumor class name for display
 */
export function formatClassName(className: string): string {
    if (className === 'no_tumor') {
        return 'No Tumor Detected';
    }
    return className.charAt(0).toUpperCase() + className.slice(1);
}

/**
 * Get color for tumor type
 */
export function getTumorColor(className: string): string {
    switch (className) {
        case 'glioma':
            return '#FF3B3F'; // Red
        case 'meningioma':
            return '#FF8C00'; // Orange
        case 'pituitary':
            return '#FFD700'; // Gold
        case 'no_tumor':
            return '#00FF00'; // Green
        default:
            return '#00FFFF'; // Cyan
    }
}
