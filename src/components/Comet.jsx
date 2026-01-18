import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Sphere } from "@react-three/drei";
import * as THREE from "three";

function generateRandomPath() {
  // 랜덤 시작 위치 (화면 밖쪽 영역)
  const startX = Math.random() > 0.5 ? -15 - Math.random() * 10 : 15 + Math.random() * 10;
  const startY = 5 + Math.random() * 15;
  const startZ = -20 - Math.random() * 30;
  
  // 랜덤 방향 벡터 (대각선 방향으로 이동)
  const dirX = (Math.random() - 0.5) * 0.8;
  const dirY = -0.05 - Math.random() * 0.2;
  const dirZ = 0.3 + Math.random() * 0.3;
  
  return {
    position: [startX, startY, startZ],
    direction: [dirX, dirY, dirZ],
    speed: 0.2 + Math.random() * 0.2
  };
}

export default function Comet() {
  const groupRef = useRef();
  const lifetime = useRef(0);
  const maxLifetime = 200;
  const [path, setPath] = useState(() => generateRandomPath());

  useFrame(() => {
    if (groupRef.current) {
      // 혜성 이동
      groupRef.current.position.x += path.direction[0] * path.speed;
      groupRef.current.position.y += path.direction[1] * path.speed;
      groupRef.current.position.z += path.direction[2] * path.speed;

      lifetime.current += 1;

      // 수명이 다하면 새로운 랜덤 경로로 리셋
      if (lifetime.current > maxLifetime) {
        const newPath = generateRandomPath();
        setPath(newPath);
        groupRef.current.position.set(...newPath.position);
        lifetime.current = 0;
      }
    }
  });

  return (
    <group ref={groupRef} position={path.position}>
      {/* 혜성 핵 (작고 밝은 중심부) */}
      <Sphere args={[0.15, 16, 16]}>
        <meshStandardMaterial 
          color="#ffffee" 
          emissive="#ffffee" 
          emissiveIntensity={4}
        />
      </Sphere>

      {/* 코마 (핵을 감싸는 밝은 가스 구름) */}
      <Sphere args={[0.4, 16, 16]}>
        <meshStandardMaterial 
          color="#ddffff"
          emissive="#aaddff"
          emissiveIntensity={1.5}
          transparent
          opacity={0.6}
        />
      </Sphere>
      
      <Sphere args={[0.7, 16, 16]}>
        <meshStandardMaterial 
          color="#ccddff"
          emissive="#88bbff"
          emissiveIntensity={0.8}
          transparent
          opacity={0.3}
        />
      </Sphere>

      {/* 이온 꼬리 (푸른빛, 가늘고 길게) */}
      {[...Array(25)].map((_, i) => {
        const scale = 1 - (i / 25);
        const baseSize = 0.3;
        const size = baseSize * (0.5 + scale * 0.5);
        const opacity = 0.25 * scale;
        const emissiveIntensity = 0.5 * scale;
        
        return (
          <Sphere 
            key={`ion-${i}`}
            args={[size, 6, 6]} 
            position={[
              -path.direction[0] * (i + 1) * 2,
              -path.direction[1] * (i + 1) * 2,
              -path.direction[2] * (i + 1) * 2
            ]}
          >
            <meshStandardMaterial 
              color="#88ccff"
              emissive="#6699ff"
              emissiveIntensity={emissiveIntensity}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </Sphere>
        );
      })}

      {/* 먼지 꼬리 (약간 노란빛, 좀 더 넓고 짧음) */}
      {[...Array(15)].map((_, i) => {
        const scale = 1 - (i / 15);
        const baseSize = 0.4;
        const size = baseSize * (0.6 + scale * 0.4);
        const opacity = 0.15 * scale;
        const offset = i * 0.1;
        
        return (
          <Sphere 
            key={`dust-${i}`}
            args={[size, 6, 6]} 
            position={[
              -path.direction[0] * (i + 1) * 1.3 + offset * path.direction[1],
              -path.direction[1] * (i + 1) * 1.3 - offset * 0.3,
              -path.direction[2] * (i + 1) * 1.3 + offset * path.direction[0]
            ]}
          >
            <meshStandardMaterial 
              color="#ffeecc"
              emissive="#ffddaa"
              emissiveIntensity={0.3 * scale}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </Sphere>
        );
      })}
    </group>
  );
}
