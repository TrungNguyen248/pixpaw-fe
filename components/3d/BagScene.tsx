"use client";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useScroll,
  ScrollControls,
  Scroll,
  Environment,
  Float,
} from "@react-three/drei";
import * as THREE from "three";

// --- MÔ HÌNH TÚI (CÓ THỂ THAY BẰNG FILE .GLB) ---
function BagModel() {
  const scroll = useScroll(); // Hook lấy dữ liệu cuộn

  // Refs cho từng bộ phận của túi
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const handleRef = useRef<THREE.Group>(null);
  const labelRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    // scroll.offset = giá trị từ 0 (đầu trang) đến 1 (cuối trang)
    const offset = scroll.offset;

    // 1. XOAY TOÀN BỘ TÚI (Mượt mà)
    // Túi sẽ xoay 360 độ (Math.PI * 2) trong suốt quá trình cuộn
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -Math.PI / 4 + offset * Math.PI * 2, // Xoay từ góc -45 độ
        4, // Độ trễ (Damping)
        delta,
      );
    }

    // 2. HIỆU ỨNG "RÃ MÁY" (EXPLODED VIEW)
    // Khi cuộn qua 1/3 trang, quai túi sẽ bay lên
    if (handleRef.current) {
      // scroll.range(start, distance): Trả về 0->1 trong khoảng range
      const handleLift = scroll.range(0.2, 0.5);
      handleRef.current.position.y = THREE.MathUtils.damp(
        handleRef.current.position.y,
        1.5 + handleLift * 1, // Bay lên 1 đơn vị
        4,
        delta,
      );
    }

    // Logo bay ra phía trước ở cuối trang
    if (labelRef.current) {
      const labelPop = scroll.range(0.6, 0.4);
      labelRef.current.position.z = THREE.MathUtils.damp(
        labelRef.current.position.z,
        0.51 + labelPop * 0.5,
        4,
        delta,
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* 1. Thân túi */}
      <mesh ref={bodyRef} castShadow receiveShadow>
        <boxGeometry args={[2, 2.5, 1]} /> {/* Hình hộp chữ nhật */}
        <meshStandardMaterial color="#111" roughness={0.3} />
      </mesh>

      {/* 2. Quai túi (Group con) */}
      <group ref={handleRef} position={[0, 1.5, 0]}>
        {/* Quai trái */}
        <mesh position={[-0.6, 0, 0]} castShadow>
          <torusGeometry args={[0.3, 0.05, 16, 32, Math.PI]} />
          <meshStandardMaterial color="#D4AF37" metalness={1} roughness={0.2} />
        </mesh>
        {/* Quai phải */}
        <mesh position={[0.6, 0, 0]} castShadow>
          <torusGeometry args={[0.3, 0.05, 16, 32, Math.PI]} />
          <meshStandardMaterial color="#D4AF37" metalness={1} roughness={0.2} />
        </mesh>
        {/* Dây nối */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <torusGeometry args={[0.8, 0.08, 16, 50, Math.PI]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>

      {/* 3. Logo Brand */}
      <mesh ref={labelRef} position={[0, 0.5, 0.51]}>
        <planeGeometry args={[0.8, 0.3]} />
        <meshStandardMaterial color="#D4AF37" metalness={1} roughness={0.1} />
      </mesh>
    </group>
  );
}

// --- COMPONENT CHÍNH ---
export default function BagScene() {
  return (
    <div className="h-screen w-full bg-[#EAEAEA]">
      <Canvas shadows camera={{ position: [0, 0, 5], fov: 40 }}>
        {/* Ánh sáng Studio Luxury */}
        <ambientLight intensity={0.5} />
        <spotLight
          position={[10, 10, 10]}
          angle={0.15}
          penumbra={1}
          intensity={1}
          castShadow
        />
        <Environment preset="city" />

        {/* ScrollControls: Tạo ra thanh cuộn ảo
            pages={3}: Độ dài trang web bằng 3 lần chiều cao màn hình
            damping={0.2}: Độ mượt khi cuộn dừng lại
        */}
        <ScrollControls pages={3} damping={0.2}>
          {/* Lớp 3D trôi nổi */}
          <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
            <BagModel />
          </Float>

          {/* Lớp HTML đè lên trên (Nội dung Text) */}
          <Scroll html style={{ width: "100%" }}>
            <Section
              text="THE ESSENTIAL"
              subtitle="Thiết kế tối giản"
              top="10vh"
              align="left"
            />
            <Section
              text="CẤU TRÚC VỮNG CHẮC"
              subtitle="Linh kiện tách rời"
              top="110vh"
              align="right"
            />
            <Section
              text="ĐỘC BẢN"
              subtitle="Logo khắc kim loại"
              top="210vh"
              align="left"
            />
          </Scroll>
        </ScrollControls>
      </Canvas>
    </div>
  );
}

// Helper Component cho Text HTML
function Section({
  text,
  subtitle,
  top,
  align,
}: {
  text: string;
  subtitle: string;
  top: string;
  align: "left" | "right";
}) {
  return (
    <div
      className={`absolute top-0 w-full px-12 md:px-24 flex ${align === "left" ? "justify-start" : "justify-end"}`}
      style={{ top: top }}
    >
      <div className="max-w-lg">
        <h2 className="text-6xl font-black text-black tracking-tighter mix-blend-overlay">
          {text}
        </h2>
        <p className="text-xl font-serif italic text-stone-500 mt-4">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
