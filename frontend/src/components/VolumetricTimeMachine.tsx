import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text, Float, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface VolumetricProps {
    timeValue: number; // 0 to 1 (0 = baseline, 1 = predicted 24-month outcome)
    riskCategory: string;
}

const RetinalVolume: React.FC<{ timeValue: number, color: string }> = ({ timeValue, color }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    // Morph the retina base based on timeValue
    // At timeValue = 1, if it's a high risk patient, it might 'flatten' or 'bulge'
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
            // Subtle morphing of scale
            const scaleBase = 1.0 - (timeValue * 0.1);
            meshRef.current.scale.set(1.5, scaleBase, 1.5);
        }
    });

    return (
        <mesh ref={meshRef} position={[0, -0.5, 0]}>
            <cylinderGeometry args={[2, 2.2, 0.4, 64]} />
            <MeshDistortMaterial 
                color={color} 
                speed={1} 
                distort={0.4 * timeValue} 
                radius={1}
                opacity={0.6}
                transparent 
            />
        </mesh>
    );
};

const FluidPocket: React.FC<{ position: [number, number, number], scale: number, visible: boolean }> = ({ position, scale, visible }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 2) * 0.05;
        }
    });

    if (!visible) return null;

    return (
        <mesh ref={meshRef} position={position}>
            <sphereGeometry args={[scale, 32, 32]} />
            <MeshWobbleMaterial 
                color="#3B82F6" // Blue 500
                speed={2} 
                factor={0.4} 
                opacity={0.8}
                transparent
            />
        </mesh>
    );
};

const VolumetricTimeMachine: React.FC<VolumetricProps> = ({ timeValue, riskCategory }) => {
    const isHighRisk = riskCategory === 'HIGH' || riskCategory === 'CRITICAL';
    
    // Dynamic fluid pockets that shrink/grow based on timeValue and treatment prediction
    // Assuming treatment 'heals' most cases, fluid should shrink as timeValue -> 1
    const fluidPockets = useMemo(() => [
        { pos: [0.5, 0.1, 0.2] as [number, number, number], baseScale: 0.3 },
        { pos: [-0.6, 0.2, -0.4] as [number, number, number], baseScale: 0.2 },
        { pos: [0.1, 0.15, -0.7] as [number, number, number], baseScale: 0.25 },
    ], []);

    const retinaColor = isHighRisk ? "#F87171" : "#34D399"; // Red-400 vs Emerald-400

    return (
        <div className="w-full h-[500px] bg-gray-900/50 rounded-2xl border border-gray-700 overflow-hidden relative group">
            <div className="absolute top-4 left-6 z-10 pointer-events-none">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    🕹️ 4D Temporal Time Machine
                </h3>
                <p className="text-sm text-gray-400">
                    Watching predicted retinal architecture at T + {Math.round(timeValue * 24)} months
                </p>
                <div className="mt-2 flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isHighRisk ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
                        {riskCategory} PATHWAY
                    </span>
                    <span className="text-xs text-gray-500 font-mono">
                        MORPH_INDEX: {(1.0 - timeValue).toFixed(2)}
                    </span>
                </div>
            </div>

            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[0, 3, 5]} />
                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
                
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />
                <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

                <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                    <group>
                        {/* The Retinal Base Layer */}
                        <RetinalVolume timeValue={timeValue} color={retinaColor} />

                        {/* Fluid Pockets that shrink as timeValue increases (Simulating healing) */}
                        {fluidPockets.map((pocket, idx) => (
                            <FluidPocket 
                                key={idx}
                                position={pocket.pos} 
                                scale={pocket.baseScale * (1.0 - timeValue * 0.9)} // Fluid shrinks by 90% at T+24
                                visible={pocket.baseScale * (1.1 - timeValue) > 0.05}
                            />
                        ))}
                    </group>
                </Float>

                {/* Grid Helper for futuristic look */}
                <gridHelper args={[20, 20, 0x334155, 0x1e293b]} position={[0, -1, 0]} />
            </Canvas>

            {/* Futuristic UI Overlay */}
            <div className="absolute bottom-6 right-6 flex items-center gap-4 text-xs font-mono text-teal-400/60 transition-opacity">
                <span>// VOLUMETRIC_ENGINE_v4.0</span>
                <span>// TEMPORAL_MORPH_ACTIVE</span>
            </div>
        </div>
    );
};

export default VolumetricTimeMachine;
