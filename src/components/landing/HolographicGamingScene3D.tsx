import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Float, MeshDistortMaterial } from "@react-three/drei";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";

// Holographic Gaming Controller
const HolographicController = () => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group ref={groupRef}>
        {/* Controller Body Outline */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2, 0.8, 1]} />
          <meshBasicMaterial color="#00FFFF" wireframe opacity={0.6} transparent />
        </mesh>
        
        {/* D-Pad */}
        <mesh position={[-0.6, 0, 0.51]}>
          <boxGeometry args={[0.3, 0.3, 0.05]} />
          <meshBasicMaterial color="#FF00FF" wireframe opacity={0.8} transparent />
        </mesh>
        
        {/* Buttons */}
        {[0.3, 0.5, 0.7].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.51]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial 
              color={i % 2 === 0 ? "#00FFFF" : "#FF00FF"} 
              wireframe 
              opacity={0.7} 
              transparent 
            />
          </mesh>
        ))}
        
        {/* Glowing Core */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#00FFFF" transparent opacity={0.3} />
        </mesh>
        
        {/* Neon Glow Effect */}
        <pointLight position={[0, 0, 0]} color="#00FFFF" intensity={2} distance={5} />
        <pointLight position={[0, 0, 0]} color="#FF00FF" intensity={1.5} distance={4} />
      </group>
    </Float>
  );
};

// Orbiting Gaming Symbols
const OrbitingSymbols = () => {
  const symbolsRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (symbolsRef.current) {
      symbolsRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      
      // Update symbol positions with floating motion
      symbolsRef.current.children.forEach((child, i) => {
        child.position.y = Math.sin(state.clock.elapsedTime + i) * 0.5;
      });
    }
  });

  // Pre-calculate symbol positions to avoid any state references in render
  const symbolPositions = useMemo(() => {
    return [0, 1, 2, 3].map((i) => {
      const angle = (i / 4) * Math.PI * 2;
      const radius = 3;
      return [
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      ] as [number, number, number];
    });
  }, []);
  
  return (
    <group ref={symbolsRef}>
      {symbolPositions.map((position, i) => (
        <mesh key={i} position={position}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial 
            color={i % 2 === 0 ? "#00FFFF" : "#FF00FF"} 
            transparent 
            opacity={0.6} 
          />
        </mesh>
      ))}
    </group>
  );
};

// Particle Field
const ParticleField = () => {
  const particlesRef = useRef<THREE.Points>(null);
  
  const particles = useMemo(() => {
    const positions = new Float32Array(200 * 3);
    const colors = new Float32Array(200 * 3);
    
    for (let i = 0; i < 200; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      
      // Alternate between cyan and magenta
      const isCyan = Math.random() > 0.5;
      colors[i * 3] = isCyan ? 0 : 1;     // R
      colors[i * 3 + 1] = isCyan ? 1 : 0; // G
      colors[i * 3 + 2] = 1;              // B
    }
    
    return { positions, colors };
  }, []);
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      
      // Gentle wave motion
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(state.clock.elapsedTime + i) * 0.001;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particles.colors.length / 3}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.05} 
        transparent 
        opacity={0.6} 
        vertexColors 
        sizeAttenuation 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// Energy Beams
const EnergyBeams = () => {
  const beam1Ref = useRef<THREE.Mesh>(null);
  const beam2Ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (beam1Ref.current && beam2Ref.current) {
      beam1Ref.current.position.x = Math.sin(state.clock.elapsedTime * 0.2) * 5;
      beam2Ref.current.position.x = Math.cos(state.clock.elapsedTime * 0.2) * 5;
      
      const material1 = beam1Ref.current.material as THREE.MeshBasicMaterial;
      const material2 = beam2Ref.current.material as THREE.MeshBasicMaterial;
      
      material1.opacity = 0.1 + Math.sin(state.clock.elapsedTime) * 0.05;
      material2.opacity = 0.1 + Math.cos(state.clock.elapsedTime) * 0.05;
    }
  });
  
  return (
    <>
      <mesh ref={beam1Ref} position={[0, 0, -5]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.1, 20]} />
        <meshBasicMaterial color="#00FFFF" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={beam2Ref} position={[0, 0, -5]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[0.1, 20]} />
        <meshBasicMaterial color="#FF00FF" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
};

// HUD Elements
const HUDElements = () => {
  return (
    <>
      {/* Floating HUD frames */}
      <mesh position={[-6, 3, -3]}>
        <planeGeometry args={[2, 1.5]} />
        <meshBasicMaterial color="#00FFFF" wireframe opacity={0.2} transparent />
      </mesh>
      <mesh position={[6, -2, -3]}>
        <planeGeometry args={[2, 1.5]} />
        <meshBasicMaterial color="#FF00FF" wireframe opacity={0.2} transparent />
      </mesh>
    </>
  );
};

// Mouse parallax handler
const MouseParallax = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };
    
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);
  
  useFrame((state) => {
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, mouse.x * 0.5, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, mouse.y * 0.5, 0.05);
  });
  
  return null;
};

// Main Scene
const Scene3D = () => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={60} />
      <MouseParallax />
      
      {/* Ambient lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#00FFFF" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#FF00FF" />
      
      {/* 3D Elements */}
      <HolographicController />
      <OrbitingSymbols />
      <ParticleField />
      <EnergyBeams />
      <HUDElements />
      
      {/* Fog for depth */}
      <fog attach="fog" args={["#0A0A0F", 8, 20]} />
    </>
  );
};

// Main Component
export const HolographicGamingScene3D = () => {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={[1, 2]}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
        style={{ background: "transparent" }}
      >
        <Scene3D />
      </Canvas>
      
      {/* Subtle gradient overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/60 pointer-events-none" />
    </div>
  );
};
