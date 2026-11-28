import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Layers } from 'lucide-react';

interface VolumetricProps {
    timeValue: number; // 0 to 1 (0 = baseline, 1 = predicted 24-month outcome)
    riskCategory: string;
}

const RetinalVolume: React.FC<{ timeValue: number, color: string }> = ({ timeValue, color }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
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
                color="#3B82F6"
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
    
    const fluidPockets = useMemo(() => [
        { pos: [0.5, 0.1, 0.2] as [number, number, number], baseScale: 0.3 },
        { pos: [-0.6, 0.2, -0.4] as [number, number, number], baseScale: 0.2 },
        { pos: [0.1, 0.15, -0.7] as [number, number, number], baseScale: 0.25 },
    ], []);

    const retinaColor = isHighRisk ? "#F87171" : "#34D399";

    return (
        <div className="w-full h-[380px] bg-slate-900/60 rounded-2xl border border-white/5 overflow-hidden relative group">
            {/* Top Info Overlay */}
            <div className="absolute top-4 left-5 z-10 pointer-events-none space-y-1">
                <p className="text-xs font-medium text-gray-300">
                    Predicted architecture at <span className="text-teal-400 font-mono font-bold">T + {Math.round(timeValue * 24)} months</span>
                </p>
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${isHighRisk ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}`}>
                        {riskCategory} PATHWAY
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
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
                        <RetinalVolume timeValue={timeValue} color={retinaColor} />

                        {fluidPockets.map((pocket, idx) => (
                            <FluidPocket 
                                key={idx}
                                position={pocket.pos} 
                                scale={pocket.baseScale * (1.0 - timeValue * 0.9)}
                                visible={pocket.baseScale * (1.1 - timeValue) > 0.05}
                            />
                        ))}
                    </group>
                </Float>

                <gridHelper args={[20, 20, 0x334155, 0x1e293b]} position={[0, -1, 0]} />
            </Canvas>

            {/* Bottom HUD indicator */}
            <div className="absolute bottom-4 right-5 flex items-center gap-3 text-[10px] font-mono text-teal-400/70 pointer-events-none">
                <span>// VOLUMETRIC_ENGINE_v4.0</span>
                <span>// TEMPORAL_MORPH_ACTIVE</span>
            </div>
        </div>
    );
};

export default VolumetricTimeMachine;
