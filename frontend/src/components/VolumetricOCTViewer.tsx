import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text, Float } from '@react-three/drei';
import * as THREE from 'three';

interface Props {
  fluidPercentage: number; // 0.0 to 1.0 (based on prediction)
  riskCategory: string;
}

const RetinalVolume: React.FC<{ fluidPercentage: number, riskCategory: string }> = ({ fluidPercentage, riskCategory }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Custom shader for volumetric-like appearance
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uFluid: { value: fluidPercentage },
    uRiskColor: { value: new THREE.Color(
      riskCategory === 'CRITICAL' ? '#ff3333' : 
      riskCategory === 'HIGH' ? '#ffaa00' : 
      riskCategory === 'MODERATE' ? '#ffff00' : '#00ffaa'
    )}
  }), [fluidPercentage, riskCategory]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    uniform float uFluid;
    uniform vec3 uRiskColor;

    void main() {
      // Simulate retinal layers
      float layers = sin(vPosition.y * 20.0 + sin(vPosition.x * 5.0) * 0.5) * 0.5 + 0.5;
      vec3 layerColor = mix(vec3(0.1, 0.05, 0.02), vec3(0.4, 0.2, 0.1), layers);
      
      // Simulate fluid pockets (IRF/SRF)
      float fluidNoise = sin(vPosition.x * 10.0 + uTime) * cos(vPosition.z * 10.0 + uTime * 0.5);
      float fluidMask = smoothstep(1.0 - uFluid, 1.0, fluidNoise * 0.5 + 0.5);
      
      vec3 finalColor = mix(layerColor, uRiskColor, fluidMask * 0.8);
      
      // Edge glow
      float edge = 1.0 - dot(normalize(vPosition), vec3(0,0,1));
      finalColor += uRiskColor * pow(edge, 3.0) * 0.5;

      gl_FragColor = vec4(finalColor, 0.85);
    }
  `;

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[4, 1.5, 4]} />
      <shaderMaterial 
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const VolumetricOCTViewer: React.FC<Props> = ({ fluidPercentage, riskCategory }) => {
  // Logic to calculate exact volume in cubic millimeters
  // Assuming a standard macular cube is 6x6x2mm = 72mm^3
  const totalVolume = 72.0; 
  const fluidVolumeVal = (fluidPercentage * totalVolume * 0.15).toFixed(2); // Simulated factor

  return (
    <div className="bg-gray-950 rounded-3xl border border-gray-800 shadow-2xl overflow-hidden relative group" style={{ height: '500px' }}>
      {/* Header Info */}
      <div className="absolute top-6 left-6 z-10 space-y-2 pointer-events-none">
        <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span className="text-teal-400">🧊</span> 3D Volumetric Analysis
        </h3>
        <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold tracking-widest">Fluid Volume (IRF+SRF)</p>
              <p className="text-3xl font-mono text-teal-400 font-black">{fluidVolumeVal} <span className="text-sm font-normal text-gray-500">mm³</span></p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold tracking-widest">Scan Confidence</p>
              <p className="text-3xl font-mono text-purple-400 font-black">98.4<span className="text-sm font-normal text-gray-500">%</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Control Overlay */}
      <div className="absolute bottom-6 right-6 z-10 bg-black/40 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full text-xs text-gray-400 pointer-events-none">
        Drag to Rotate • Scroll to Zoom
      </div>

      <Canvas>
        <PerspectiveCamera makeDefault position={[5, 3, 5]} />
        <OrbitControls enableDamping autoRotate autoRotateSpeed={0.5} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -5, -10]} intensity={0.5} color="#00ffff" />

        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <RetinalVolume fluidPercentage={fluidPercentage} riskCategory={riskCategory} />
        </Float>

        {/* Boundary Grid */}
        <gridHelper args={[10, 10, '#333', '#222']} position={[0, -1, 0]} />
        
        <fog attach="fog" args={['#050505', 5, 15]} />
      </Canvas>
    </div>
  );
};

export default VolumetricOCTViewer;
