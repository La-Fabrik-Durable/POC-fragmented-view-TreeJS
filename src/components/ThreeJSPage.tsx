'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html } from '@react-three/drei';
import { Fragmenter } from './Fragmenter';

interface ThreeJSPageProps {
  modelUrl?: string;
  pivotName?: string;
  animationSpeed?: number;
}

interface ModelProps {
  modelUrl: string;
  pivotName?: string;
  animationSpeed?: number;
}

function Model({ modelUrl, pivotName, animationSpeed = 0.03 }: ModelProps) {
  const { scene } = useGLTF(modelUrl);
  const fragmenterRef = useRef<Fragmenter | null>(null);
  const [isFragmented, setIsFragmented] = useState(false);

  useEffect(() => {
    fragmenterRef.current = new Fragmenter(scene, pivotName);
    if (animationSpeed) {
      fragmenterRef.current.setAnimationSpeed(animationSpeed);
    }
  }, [scene, pivotName, animationSpeed]);

  useFrame(() => {
    fragmenterRef.current?.update();
  });

  const handleToggle = () => {
    fragmenterRef.current?.toggle();
    setIsFragmented(!isFragmented);
  };

  return (
    <>
      <primitive object={scene} />
      <Html position={[0, 2, 0]}>
        <button
          onClick={handleToggle}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            cursor: 'pointer',
            background: isFragmented ? '#ff6b6b' : '#4ecdc4',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
          }}
        >
          {isFragmented ? 'Unfragment' : 'Fragment'}
        </button>
      </Html>
    </>
  );
}

function Loader() {
  return <Html center>Loading...</Html>;
}

export default function ThreeJSPage({ modelUrl = '/bike.glb', pivotName, animationSpeed }: ThreeJSPageProps) {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Suspense fallback={<Loader />}>
          <Model modelUrl={modelUrl} pivotName={pivotName} animationSpeed={animationSpeed} />
        </Suspense>
        <OrbitControls />
      </Canvas>
    </div>
  );
}