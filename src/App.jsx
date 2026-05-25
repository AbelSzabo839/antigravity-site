import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';

// ─── Mouse tracker ───
const mouse = new THREE.Vector2(9999, 9999);
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });
  window.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    mouse.x = (t.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(t.clientY / window.innerHeight) * 2 + 1;
  });
}

// ─── Antigravity Floating Object ───
function FloatingShape({ position, color, shape, speed = 0.5, floatIntensity = 1.5 }) {
  const ref = useRef();
  const target = useMemo(() => new THREE.Vector3(...position), [position]);
  const startPos = useMemo(() => new THREE.Vector3(...position), [position]);

  useFrame((state, delta) => {
    if (!ref.current) return;

    // Antigravity mouse repulsion
    const dx = mouse.x * 3;
    const dy = mouse.y * 2;
    const repulsion = new THREE.Vector3(dx, dy, 0).multiplyScalar(0.4);

    // Float toward target with mouse influence
    ref.current.position.lerp(
      new THREE.Vector3(
        target.x + repulsion.x,
        target.y + repulsion.y + Math.sin(state.clock.elapsedTime * speed + startPos.x) * floatIntensity * 0.3,
        target.z + repulsion.z + Math.cos(state.clock.elapsedTime * speed * 0.7 + startPos.y) * 0.15
      ),
      0.05
    );

    // Slow rotation
    ref.current.rotation.x += delta * 0.15;
    ref.current.rotation.y += delta * 0.2;
  });

  const props = {
    ref,
    position,
    scale: 1,
  };

  return (
    <Float speed={speed} rotationIntensity={0.3} floatIntensity={floatIntensity}>
      <mesh ref={ref} position={position} castShadow>
        {shape === 'icosahedron' && <icosahedronGeometry args={[1.2, 0]} />}
        {shape === 'torus' && <torusGeometry args={[1, 0.4, 16, 32]} />}
        {shape === 'octahedron' && <octahedronGeometry args={[1.3, 0]} />}
        {shape === 'dodecahedron' && <dodecahedronGeometry args={[1.1, 0]} />}
        {shape === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
        <MeshDistortMaterial
          color={color}
          roughness={0.2}
          metalness={0.8}
          distort={0.3}
          speed={2}
          envMapIntensity={1.5}
        />
      </mesh>
    </Float>
  );
}

// ─── Particles ───
function ParticleField() {
  const count = 800;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 30;
    return pos;
  }, []);
  const ref = useRef();

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} itemSize={3} array={positions} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#8888ff" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

// ─── Scene ───
function Scene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-5, -5, -5]} intensity={0.8} color="#4466ff" />

      <Environment preset="night" />
      <ContactShadows position={[0, -4, 0]} opacity={0.5} blur={2} far={8} />

      {/* Antigravity floating shapes */}
      <FloatingShape position={[-2.5, 1.5, -1]} color="#ff4488" shape="icosahedron" speed={0.4} />
      <FloatingShape position={[2.2, -0.5, -1.5]} color="#44aaff" shape="torus" speed={0.6} />
      <FloatingShape position={[0, 2.8, -2]} color="#ffaa44" shape="octahedron" speed={0.5} />
      <FloatingShape position={[-1.8, -1.2, -0.5]} color="#aa66ff" shape="dodecahedron" speed={0.35} />
      <FloatingShape position={[2.8, 1.8, -3]} color="#44ffaa" shape="sphere" speed={0.55} />
      <FloatingShape position={[-3, -2, -1.8]} color="#ff6644" shape="torus" speed={0.45} />

      <ParticleField />

      <EffectComposer>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={0.6} />
        <ChromaticAberration offset={[0.002, 0.002]} />
      </EffectComposer>
    </>
  );
}

// ─── Overlay UI ───
function Overlay() {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
    }}>
      <div style={{
        textAlign: 'center',
        padding: 40,
        background: 'rgba(10,10,15,0.3)',
        backdropFilter: 'blur(8px)',
        borderRadius: 24,
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <h1 style={{
          fontSize: 'clamp(3rem, 8vw, 7rem)',
          fontWeight: 900,
          background: 'linear-gradient(135deg, #ff4488, #44aaff, #aa66ff)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.03em',
          marginBottom: 8,
        }}>
          ANTIGRAVITY
        </h1>
        <p style={{
          fontSize: 'clamp(0.9rem, 2vw, 1.3rem)',
          fontWeight: 300,
          color: 'rgba(255,255,255,0.7)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
        }}>
          Move your mouse · Watch them float
        </p>
        <div style={{
          marginTop: 32,
          display: 'flex',
          gap: 12,
          justifyContent: 'center',
          pointerEvents: 'auto',
        }}>
          <a href="https://www.spline.design" target="_blank" rel="noopener noreferrer" style={{
            padding: '12px 28px',
            borderRadius: 50,
            background: 'linear-gradient(135deg, #ff4488, #aa66ff)',
            color: '#fff',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
            transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: '0 0 30px rgba(170,102,255,0.3)',
          }}
          onMouseEnter={e => { e.target.style.transform = 'scale(1.05)'; e.target.style.boxShadow = '0 0 50px rgba(170,102,255,0.5)'; }}
          onMouseLeave={e => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 0 30px rgba(170,102,255,0.3)'; }}>
            ⚡ Explore Spline
          </a>
        </div>
      </div>
      <div style={{
        position: 'absolute',
        bottom: 30,
        fontSize: '0.75rem',
        color: 'rgba(255,255,255,0.2)',
        letterSpacing: '0.1em',
      }}>
        crafted by Agent 777 🕶️
      </div>
    </div>
  );
}

// ─── App ───
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Overlay />
      <Canvas
        shadows
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#0a0a0f' }}
      >
        <Scene />
        <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
      </Canvas>
    </div>
  );
}