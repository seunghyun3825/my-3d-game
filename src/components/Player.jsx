import { useState, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Cone, Cylinder, Box } from "@react-three/drei";

export default function Player({ obstacles, onCollision }) {
  const groupRef = useRef();
  const [pos, setPos] = useState(0);
  const flame1Ref = useRef();
  const flame2Ref = useRef();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") setPos((p) => Math.max(p - 2, -4));
      if (e.key === "ArrowRight") setPos((p) => Math.min(p + 2, 4));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.x += (pos - groupRef.current.position.x) * 0.15;
      groupRef.current.rotation.z = (pos - groupRef.current.position.x) * -0.1; // 기울기 효과
      
      // 엔진 불꽃 애니메이션
      const time = state.clock.elapsedTime;
      const flicker = 0.8 + Math.sin(time * 30) * 0.2;
      if (flame1Ref.current) {
        flame1Ref.current.scale.z = flicker;
      }
      if (flame2Ref.current) {
        flame2Ref.current.scale.z = flicker;
      }
      
      // 충돌 감지
      obstacles.current.forEach((obstacle) => {
        if (obstacle && obstacle.position) {
          const distance = groupRef.current.position.distanceTo(obstacle.position);
          if (distance < 1) {
            onCollision(groupRef.current.position.clone());
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.5, 4]} rotation={[0, Math.PI, 0]}>
      {/* 우주선 앞부분 (원뿔) */}
      <Cone args={[0.3, 0.8, 8]} position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#ff0077" emissive="#ff0077" emissiveIntensity={0.5} metalness={0.8} roughness={0.2} />
      </Cone>
      
      {/* 우주선 몸체 */}
      <Cylinder args={[0.3, 0.35, 0.8, 8]} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#ff0077" emissive="#ff0077" emissiveIntensity={0.3} metalness={0.7} roughness={0.3} />
      </Cylinder>
      
      {/* 좌측 날개 */}
      <Box args={[0.8, 0.05, 0.4]} position={[-0.5, 0, -0.1]}>
        <meshStandardMaterial color="#ff0077" emissive="#ff0055" emissiveIntensity={0.4} metalness={0.6} roughness={0.4} />
      </Box>
      
      {/* 우측 날개 */}
      <Box args={[0.8, 0.05, 0.4]} position={[0.5, 0, -0.1]}>
        <meshStandardMaterial color="#ff0077" emissive="#ff0055" emissiveIntensity={0.4} metalness={0.6} roughness={0.4} />
      </Box>
      
      {/* 엔진 발광부 (좌) */}
      <Cylinder args={[0.08, 0.08, 0.2, 6]} position={[-0.2, 0, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} />
      </Cylinder>
      
      {/* 엔진 불꽃 (좌) */}
      <Cone ref={flame1Ref} args={[0.1, 0.4, 6]} position={[-0.2, 0, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial 
          color="#ff6600" 
          emissive="#ff3300" 
          emissiveIntensity={3}
          transparent
          opacity={0.8}
        />
      </Cone>
      
      {/* 엔진 발광부 (우) */}
      <Cylinder args={[0.08, 0.08, 0.2, 6]} position={[0.2, 0, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} />
      </Cylinder>
      
      {/* 엔진 불꽃 (우) */}
      <Cone ref={flame2Ref} args={[0.1, 0.4, 6]} position={[0.2, 0, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial 
          color="#ff6600" 
          emissive="#ff3300" 
          emissiveIntensity={3}
          transparent
          opacity={0.8}
        />
      </Cone>
    </group>
  );
}
