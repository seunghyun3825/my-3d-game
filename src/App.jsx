import React, { useState, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Text, Float } from "@react-three/drei";
import * as THREE from "three";
import Particle from "./components/Particle";
import Player from "./components/Player";
import Obstacle from "./components/Obstacle";
import Comet from "./components/Comet";
import SpaceBackground from "./components/SpaceBackground";

export default function App() {
  const [particles, setParticles] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const obstacleRefs = useRef([]);
  const [restartKey, setRestartKey] = useState(0);
  
  // 점수에 따른 난이도 계산 (100점당 1 레벨 상승)
  const difficulty = 1 + Math.floor(score / 100) * 0.3;

  const handleCollision = (position) => {
    if (gameOver) return;
    
    setGameOver(true);
    
    // 파티클 생성
    const newParticles = [];
    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: Math.random(),
        position: position.clone(),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.3,
          Math.random() * 0.3,
          (Math.random() - 0.5) * 0.3
        ),
        color: "#ff0077"
      });
    }
    setParticles(newParticles);
  };

  const handleObstaclePassed = () => {
    if (!gameOver) {
      setScore((s) => s + 10);
    }
  };

  const handleRestart = () => {
    setGameOver(false);
    setScore(0);
    setParticles([]);
    obstacleRefs.current = [];
    setRestartKey(prev => prev + 1); // key를 변경하여 소행성 재생성
  };

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#050505" }}>
      <Canvas camera={{ position: [0, 5, 10], fov: 60 }}>
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#ff00ff", 5, 30]} />
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, 5, -10]} intensity={0.5} color="#00ffff" />
        <pointLight position={[10, 5, -10]} intensity={0.5} color="#ff00ff" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* 우주 배경 (은하계, 성운, 성단) */}
        <SpaceBackground />
        
        {/* 혜성 */}
        <Comet />
        
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Text position={[0, 6, -5]} fontSize={1} color="white">
            VIBE RUNNER
          </Text>
        </Float>

        {!gameOver && <Player obstacles={obstacleRefs} onCollision={handleCollision} />}
        
        {particles.map((p) => (
          <Particle key={p.id} position={p.position} velocity={p.velocity} color={p.color} />
        ))}
        
        <Obstacle key={`obs-0-${restartKey}`} startPos={[0, 0.5, -10]} onPass={handleObstaclePassed} difficulty={difficulty} ref={(el) => (obstacleRefs.current[0] = el)} />
        <Obstacle key={`obs-1-${restartKey}`} startPos={[2, 0.5, -15]} onPass={handleObstaclePassed} difficulty={difficulty} ref={(el) => (obstacleRefs.current[1] = el)} />
        <Obstacle key={`obs-2-${restartKey}`} startPos={[-3, 0.5, -20]} onPass={handleObstaclePassed} difficulty={difficulty} ref={(el) => (obstacleRefs.current[2] = el)} />
        <Obstacle key={`obs-3-${restartKey}`} startPos={[1, 0.5, -25]} onPass={handleObstaclePassed} difficulty={difficulty} ref={(el) => (obstacleRefs.current[3] = el)} />

        {/* 바닥 가이드 라인 */}
        <gridHelper args={[10, 10, "#444", "#222"]} position={[0, 0, 0]} />
        
        <OrbitControls enableZoom={false} />
      </Canvas>
      <div style={{ position: "absolute", top: 20, left: 20, color: "white", fontFamily: "sans-serif" }}>
        방향키 (← →) 로 조종하세요!
      </div>
      <div style={{ position: "absolute", top: 20, right: 20, color: "#00ffcc", fontFamily: "sans-serif", fontSize: "24px", fontWeight: "bold" }}>
        점수: {score}
      </div>
      {gameOver && (
        <div style={{ 
          position: "absolute", 
          top: "50%", 
          left: "50%", 
          transform: "translate(-50%, -50%)",
          color: "#ff0077",
          fontFamily: "sans-serif",
          fontSize: "48px",
          fontWeight: "bold",
          textAlign: "center"
        }}>
          GAME OVER
          <div style={{ fontSize: "24px", marginTop: "20px", color: "white" }}>
            최종 점수: {score}
          </div>
          <button
            onClick={handleRestart}
            style={{
              marginTop: "30px",
              padding: "15px 40px",
              fontSize: "20px",
              fontWeight: "bold",
              color: "white",
              background: "linear-gradient(45deg, #ff0077, #00ffcc)",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              boxShadow: "0 4px 15px rgba(255, 0, 119, 0.5)",
              transition: "transform 0.2s"
            }}
            onMouseOver={(e) => e.target.style.transform = "scale(1.1)"}
            onMouseOut={(e) => e.target.style.transform = "scale(1)"}
          >
            다시 시작
          </button>
        </div>
      )}
    </div>
  );
}