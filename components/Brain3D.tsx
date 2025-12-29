'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Brain Model Component with GLTF loading
 * Loads and renders the 3D brain model with rotation animation
 * 
 * NOTE: To use your own brain model:
 * 1. Place brain.glb in /public/models/brain.glb
 * 2. Uncomment the useGLTF line below
 * 3. Comment out or remove the BrainModelFallback usage
 */
function BrainModelGLTF() {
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

  // Render the brain model with cyan edge lines
  if (brainModel && brainModel.scene) {
    const clonedScene = brainModel.scene.clone();

    // Add cyan edge lines to all meshes while keeping original materials
    clonedScene.traverse((child: any) => {
      if (child.isMesh) {
        // Keep original material for the surface
        // Create edge geometry for cyan outlines
        const edges = new THREE.EdgesGeometry(child.geometry, 15); // threshold angle for edges
        const edgeMaterial = new THREE.LineBasicMaterial({
          color: 0x00FFFF, // Cyan color
          linewidth: 1,
          transparent: true,
          opacity: 0.15  // Very subtle, barely visible
        });
        const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
        child.add(edgeLines);
      }
    });

    return (
      <primitive
        ref={meshRef}
        object={clonedScene}
        scale={[2.5, 2.5, 2.5]}
        position={[0, 0, 0]}
      />
    );
  }

  return null;
}

/**
 * Fallback Brain Model Component
 * Creates a brain-like shape using wireframe network of vertices and edges
 * This creates a neural network aesthetic with glowing dots connected by lines
 */
function BrainModelFallback() {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  // Rotate the brain slowly
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
    }
  });

  // Create low-poly brain matching reference images
  const createBrainVertices = () => {
    const vertices: number[] = [];

    // Brain parameters based on reference images
    const segments = 20;  // Angular segments for smoothness
    const heightLevels = 12; // Vertical divisions

    // Define brain profile based on reference images
    // Each level has: y-position, base radius, front extension, back curve, side width
    const profile = [
      // Top (crown) - narrow and rounded
      { y: 1.0, r: 0.15, front: 1.0, back: 0.9, side: 0.95 },
      { y: 0.85, r: 0.65, front: 1.05, back: 0.92, side: 1.0 },

      // Upper brain (parietal lobe)
      { y: 0.7, r: 0.92, front: 1.08, back: 0.95, side: 1.0 },
      { y: 0.55, r: 1.0, front: 1.15, back: 0.98, side: 0.98 },

      // Middle (widest part - frontal/temporal)
      { y: 0.35, r: 1.05, front: 1.25, back: 0.95, side: 1.02 },
      { y: 0.15, r: 1.0, front: 1.18, back: 0.9, side: 1.05 },

      // Lower middle (temporal lobes prominent)
      { y: 0.0, r: 0.95, front: 1.05, back: 0.85, side: 1.1 },
      { y: -0.2, r: 0.85, front: 0.9, back: 0.78, side: 1.05 },

      // Lower (temporal to brain stem transition)
      { y: -0.35, r: 0.7, front: 0.7, back: 0.65, side: 0.95 },
      { y: -0.5, r: 0.5, front: 0.5, back: 0.52, side: 0.75 },

      // Brain stem / cerebellum area
      { y: -0.65, r: 0.35, front: 0.35, back: 0.4, side: 0.6 },
      { y: -0.75, r: 0.2, front: 0.25, back: 0.3, side: 0.4 },
    ];

    // Add top center vertex
    vertices.push(0, 1.05, 0);

    // Generate vertices for each height level
    for (let level = 0; level < profile.length; level++) {
      const p = profile[level];
      const y = p.y;

      for (let seg = 0; seg < segments; seg++) {
        const angle = (seg / segments) * Math.PI * 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // Determine position factors
        const isFront = cos > 0;
        const isBack = cos < 0;
        const frontAmount = Math.max(0, cos);
        const backAmount = Math.max(0, -cos);
        const sideAmount = Math.abs(sin);

        // Calculate radius based on direction
        let radius;
        if (isFront) {
          radius = p.r * (1 + (p.front - 1) * frontAmount);
        } else {
          radius = p.r * (1 + (p.back - 1) * backAmount);
        }

        // Apply side bulging (temporal lobes)
        radius *= (1 + (p.side - 1) * sideAmount * sideAmount);

        // Calculate base position
        let x = cos * radius;
        let z = sin * radius;

        // Make brain oval (narrower width, longer depth)
        x *= 0.78;
        z *= 1.12;

        // Deep longitudinal fissure (hemisphere separation)
        let yPos = y;
        if (y > 0.1 && Math.abs(x) < 0.12) {
          const fissureDepth = (0.12 - Math.abs(x)) / 0.12;
          const fissureAmount = fissureDepth * Math.pow((y - 0.1) / 0.95, 0.7);
          yPos -= fissureAmount * 0.15;
        }

        // Enhance frontal lobe forward projection
        if (cos > 0.35 && y > -0.1 && y < 0.7) {
          const frontalBoost = Math.pow((cos - 0.35) / 0.65, 1.0) * 0.25;
          const heightMod = 1 - Math.abs(y - 0.3) / 0.8;
          z += frontalBoost * heightMod;
        }

        // Occipital lobe roundness
        if (cos < -0.25 && y > -0.15 && y < 0.75) {
          const occipitalCurve = Math.pow((-cos - 0.25) / 0.75, 0.9) * 0.18;
          const heightMod = 1 - Math.abs(y - 0.3) / 0.85;
          z -= occipitalCurve * heightMod;
        }

        // Brain stem narrowing (back-bottom)
        if (y < -0.35 && cos < -0.2) {
          const stemNarrow = (-0.35 - y) / 0.4;
          x *= (1 - stemNarrow * 0.7);
          z *= (1 - stemNarrow * 0.55);
        }

        // Cerebellum bulge (back-lower, but not stem)
        if (y > -0.6 && y < -0.25 && cos < -0.4) {
          const cerebellumBulge = ((-cos - 0.4) / 0.6) * ((y + 0.25) / -0.35) * 0.15;
          z -= cerebellumBulge;
        }

        vertices.push(x * 1.3, yPos * 1.0, z * 1.3);
      }
    }

    // Add bottom center vertex for closure
    vertices.push(0, -0.78, -0.05);

    return new Float32Array(vertices);
  };

  // Create edges between nearby vertices
  const createBrainEdges = (vertices: Float32Array) => {
    const edges: number[] = [];
    const threshold = 0.6; // Distance threshold for connecting vertices

    for (let i = 0; i < vertices.length; i += 3) {
      const x1 = vertices[i];
      const y1 = vertices[i + 1];
      const z1 = vertices[i + 2];

      // Only connect to nearby vertices
      for (let j = i + 3; j < vertices.length; j += 3) {
        const x2 = vertices[j];
        const y2 = vertices[j + 1];
        const z2 = vertices[j + 2];

        const distance = Math.sqrt(
          Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2) + Math.pow(z2 - z1, 2)
        );

        if (distance < threshold) {
          edges.push(x1, y1, z1, x2, y2, z2);
        }
      }
    }

    return new Float32Array(edges);
  };

  const vertices = createBrainVertices();
  const edges = createBrainEdges(vertices);

  return (
    <group ref={groupRef}>
      {/* Wireframe lines connecting vertices */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={edges.length / 3}
            array={edges}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00FFFF" opacity={0.6} transparent linewidth={2} />
      </lineSegments>



      {/* Optional: Add a subtle tumor highlight */}
      <mesh position={[0.8, 0.3, 0.5]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial
          color="#FF3B3F"
          transparent={true}
          opacity={0.6}
        />
      </mesh>

      {/* Tumor glow effect */}
      <mesh position={[0.8, 0.3, 0.5]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial
          color="#FF3B3F"
          transparent={true}
          opacity={0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/**
 * Brain Model Component
 * By default shows the fallback brain. 
 * When you add brain.glb, uncomment the GLTF loading code above.
 */
function BrainModel() {
  // Use the AI-generated GLB model with Suspense fallback
  return (
    <Suspense fallback={<BrainModelFallback />}>
      <BrainModelGLTF />
    </Suspense>
  );
}

/**
 * Brain3D Component
 * Main wrapper for the Three.js brain visualization
 */
export default function Brain3D() {
  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden border border-neuro-cyan/30 bg-gradient-to-br from-neuro-dark/50 to-neuro-dark">
      <Canvas
        gl={{ antialias: true, alpha: true }}
        className="bg-transparent"
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#00FFFF" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00CCFF" />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />

          {/* Camera */}
          <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />

          {/* Brain Model */}
          <BrainModel />

          {/* Controls - optional, can be disabled for auto-rotate only */}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={true}
            autoRotateSpeed={0.5}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.5}
          />

          {/* Environment for reflections */}
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
}

// Preload the AI-generated brain model for faster loading
useGLTF.preload('/models/brain.glb');
