import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sphere } from "@react-three/drei";

export default function Particle({ position, velocity, color }) {
  const ref = useRef();
  const lifespan = useRef(60);

  useFrame(() => {
    if (lifespan.current > 0) {
      ref.current.position.add(velocity);
      velocity.y -= 0.01; // 중력
      ref.current.scale.multiplyScalar(0.95);
      lifespan.current--;
    }
  });

  return (
    <Sphere ref={ref} args={[0.1, 8, 8]} position={position}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
    </Sphere>
  );
}
