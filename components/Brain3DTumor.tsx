'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Translucent Brain Model with Tumor Visualization
 * Shows a ghosted/translucent brain with clearly visible tumor markers
 * Used for patient analysis and tumor localization
 */
function BrainModelTumor() {
    const meshRef = useRef<THREE.Group>(null);

    // Load the AI-generated brain model
    const brainModel = useGLTF('/models/brain.glb', true);

    // Rotate the brain slowly
    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 0.2;
            meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
        }
    });

    // Render the brain model with translucency
    if (brainModel && brainModel.scene) {
        const clonedScene = brainModel.scene.clone();

        // Make brain translucent while keeping original colors
        clonedScene.traverse((child: any) => {
            if (child.isMesh) {
                // Clone the original material and make it translucent
                if (child.material) {
                    child.material = child.material.clone();
                    child.material.transparent = true;
                    child.material.opacity = 0.15; // Very translucent (ghosted effect)
                    child.material.depthWrite = false; // Prevent z-fighting with transparent objects
                }
            }
        });

        return (
            <group ref={meshRef}>
                {/* Translucent brain */}
                <primitive
                    object={clonedScene}
                    scale={[2.5, 2.5, 2.5]}
                    position={[0, 0, 0]}
                />

                {/* Tumor markers - clearly visible */}
                <TumorMarkers />
            </group>
        );
    }

    return null;
}

/**
 * Tumor Markers Component
 * Renders bright, glowing tumor visualization spheres
 */
function TumorMarkers() {
    return (
        <>
            {/* Main tumor location */}
            <mesh position={[0.8, 0.3, 0.5]}>
                <sphereGeometry args={[0.2, 32, 32]} />
                <meshStandardMaterial
                    color="#FF3B3F"
                    emissive="#FF3B3F"
                    emissiveIntensity={0.8}
                    transparent={true}
                    opacity={0.95}
                />
            </mesh>

            {/* Tumor glow effect */}
            <mesh position={[0.8, 0.3, 0.5]}>
                <sphereGeometry args={[0.28, 32, 32]} />
                <meshBasicMaterial
                    color="#FF3B3F"
                    transparent={true}
                    opacity={0.3}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            {/* Additional tumor marker (example - can be removed or positioned based on actual data) */}
            <mesh position={[-0.6, 0.5, 0.2]}>
                <sphereGeometry args={[0.15, 32, 32]} />
                <meshStandardMaterial
                    color="#FF3B3F"
                    emissive="#FF3B3F"
                    emissiveIntensity={0.7}
                    transparent={true}
                    opacity={0.9}
                />
            </mesh>

            {/* Glow for second tumor */}
            <mesh position={[-0.6, 0.5, 0.2]}>
                <sphereGeometry args={[0.22, 32, 32]} />
                <meshBasicMaterial
                    color="#FF3B3F"
                    transparent={true}
                    opacity={0.25}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </>
    );
}

/**
 * Fallback component while brain loads
 */
function LoadingFallback() {
    return (
        <group>
            <mesh>
                <sphereGeometry args={[1, 32, 32]} />
                <meshBasicMaterial color="#00FFFF" opacity={0.1} transparent wireframe />
            </mesh>
        </group>
    );
}

/**
 * Brain3DTumor Component
 * Main wrapper for the tumor-focused brain visualization
 */
export default function Brain3DTumor() {
    return (
        <div className="w-full h-full">
            <Canvas className="w-full h-full">
                <Suspense fallback={<LoadingFallback />}>
                    {/* Ambient light for overall illumination */}
                    <ambientLight intensity={0.4} />

                    {/* Key light */}
                    <directionalLight position={[10, 10, 5]} intensity={0.6} />

                    {/* Fill light */}
                    <directionalLight position={[-5, 5, -5]} intensity={0.3} />

                    {/* Camera */}
                    <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />

                    {/* Tumor-focused Brain Model */}
                    <BrainModelTumor />

                    {/* Controls */}
                    <OrbitControls
                        enableZoom={true}
                        enablePan={false}
                        autoRotate={true}
                        autoRotateSpeed={0.3}
                        minPolarAngle={Math.PI / 3}
                        maxPolarAngle={Math.PI / 1.5}
                        minDistance={3}
                        maxDistance={8}
                    />

                    {/* Environment for subtle reflections */}
                    <Environment preset="city" />
                </Suspense>
            </Canvas>
        </div>
    );
}

// Preload the brain model for faster loading
useGLTF.preload('/models/brain.glb');
