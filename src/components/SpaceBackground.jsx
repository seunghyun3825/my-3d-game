import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// 성운 (Nebula)
function Nebula({ position, color, size = 5 }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0002;
      groupRef.current.rotation.z += 0.0001;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* 여러 겹의 반투명 구체로 성운 표현 */}
      <mesh>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 0.7, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 0.4, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// 나선 은하 (Spiral Galaxy)
function Galaxy({ position }) {
  const pointsRef = useRef();

  const particlesGeometry = useMemo(() => {
    const count = 3000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // 나선형 분포
      const i3 = i * 3;
      const radius = Math.random() * 8;
      const spinAngle = radius * 0.5;
      const branchAngle = ((i % 6) / 6) * Math.PI * 2;

      positions[i3] = Math.cos(branchAngle + spinAngle) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 0.5;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius;

      // 색상 (중심부는 노란색, 외곽은 파란색)
      const mixedColor = new THREE.Color();
      const innerColor = new THREE.Color('#ffcc88');
      const outerColor = new THREE.Color('#6699ff');
      mixedColor.lerpColors(innerColor, outerColor, radius / 8);

      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return geometry;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0001;
    }
  });

  return (
    <points ref={pointsRef} position={position} rotation={[Math.PI / 4, 0, 0]}>
      <primitive object={particlesGeometry} />
      <pointsMaterial
        size={0.1}
        sizeAttenuation={true}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 성단 (Star Cluster)
function StarCluster({ position, count = 200, spread = 3 }) {
  const particlesGeometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // 구형 분포 (중심에 밀집)
      const radius = Math.random() * spread * (Math.random() * 0.5 + 0.5);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      // 다양한 별 색상
      const colorChoice = Math.random();
      const starColor = new THREE.Color(
        colorChoice > 0.7 ? '#ffeeaa' : // 노란색
        colorChoice > 0.4 ? '#ffffff' : // 흰색
        '#aaccff' // 푸른색
      );

      colors[i3] = starColor.r;
      colors[i3 + 1] = starColor.g;
      colors[i3 + 2] = starColor.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return geometry;
  }, [count, spread]);

  return (
    <points position={position}>
      <primitive object={particlesGeometry} />
      <pointsMaterial
        size={0.08}
        sizeAttenuation={true}
        vertexColors
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 모든 우주 배경 요소를 포함하는 컴포넌트
export default function SpaceBackground() {
  return (
    <group>
      {/* 은하계 */}
      <Galaxy position={[400, 60, -1200]} />
      <Galaxy position={[-380, -120, -1400]} />
      <Galaxy position={[300, -80, -1600]} />
      <Galaxy position={[-450, 100, -1800]} />
      <Galaxy position={[200, 150, -2000]} />
      
      {/* 성단들 */}
      <StarCluster position={[250, 200, -800]} count={300} spread={24} />
      <StarCluster position={[-300, 180, -1000]} count={250} spread={20} />
      <StarCluster position={[350, -150, -900]} count={200} spread={22} />
      <StarCluster position={[-200, -100, -1100]} count={280} spread={25} />
      <StarCluster position={[150, 250, -1300]} count={220} spread={18} />
      <StarCluster position={[-400, 50, -1500]} count={260} spread={23} />
      <StarCluster position={[450, -50, -1700]} count={240} spread={21} />
    </group>
  );
}
