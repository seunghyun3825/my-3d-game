import React, { useState, useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Obstacle({ startPos, onPass, difficulty = 1 }, ref) {
  const meshRef = useRef();
  const [speed, setSpeed] = useState(() => (0.1 + Math.random() * 0.2) * difficulty);
  const hasPassed = useRef(false);
  const [size, setSize] = useState(() => 0.25 + Math.random() * 0.5);
  
  // 소행성 형태를 위한 불규칙한 지오메트리 생성
  const asteroidGeometry = useMemo(() => {
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const positionAttribute = geometry.getAttribute('position');
    
    // 각 정점을 랜덤하게 변형하여 불규칙한 소행성 모양 만들기
    for (let i = 0; i < positionAttribute.count; i++) {
      const vertex = new THREE.Vector3();
      vertex.fromBufferAttribute(positionAttribute, i);
      vertex.multiplyScalar(0.8 + Math.random() * 0.4);
      positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  useEffect(() => {
    if (ref) {
      if (typeof ref === 'function') ref(meshRef.current);
      else ref.current = meshRef.current;
    }
  }, [ref]);

  useFrame(() => {
    const prevZ = meshRef.current.position.z;
    meshRef.current.position.z += speed;
    
    // 소행성 회전 효과
    meshRef.current.rotation.x += 0.01;
    meshRef.current.rotation.y += 0.015;
    
    // 플레이어를 지나쳤는지 확인 (z = 0 기준)
    if (prevZ < 0 && meshRef.current.position.z >= 0 && !hasPassed.current) {
      hasPassed.current = true;
      if (onPass) onPass();
    }
    
    if (meshRef.current.position.z > 5) {
      meshRef.current.position.z = -25;
      meshRef.current.position.x = (Math.random() - 0.5) * 8;
      hasPassed.current = false;
      setSize(0.25 + Math.random() * 0.5);
      setSpeed((0.1 + Math.random() * 0.2) * difficulty);
    }
  });

  return (
    <mesh ref={meshRef} position={startPos} scale={[size, size, size]} geometry={asteroidGeometry}>
      <meshStandardMaterial 
        color="#888888" 
        roughness={0.9}
        metalness={0.1}
        emissive="#442200"
        emissiveIntensity={0.1}
      />
    </mesh>
  );
}

export default React.forwardRef(Obstacle);
