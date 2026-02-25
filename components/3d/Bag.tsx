// useGLTF.preload("/3D/bag.glb");
import * as THREE from "three";
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { GLTF } from "three-stdlib";
import { useFrame, useThree } from "@react-three/fiber";

// --- Types cho GLTF Model (Cập nhật theo Bag_1.tsx) ---
type GLTFResult = GLTF & {
  nodes: {
    body_bag: THREE.Mesh;
    strap_bag: THREE.Mesh;
    front_bag: THREE.Mesh;
    back_bag: THREE.Mesh;
  };
  materials: {
    // Theo file Bag_1.tsx mới, chỉ có 1 material tên là 'body_bag'
    body_bag: THREE.MeshStandardMaterial;
  };
};

interface BagProps {
  bagColor: string;
  frontTexture?: HTMLCanvasElement | null;
  backTexture?: HTMLCanvasElement | null;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  textureVersion?: number;
}

export function Bag({
  bagColor,
  frontTexture,
  backTexture,
  textureVersion,
  ...props
}: BagProps) {
  const { invalidate } = useThree();
  // Load model
  const { nodes, materials } = useGLTF("/3D/bag.glb") as GLTFResult;

  // 1. Lấy Material gốc
  // Trong model mới, body và strap dùng chung material 'body_bag'
  const baseMaterial = materials.body_bag;

  // 2. Refs cho vùng in
  const frontMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const backMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const frontTexRef = useRef<THREE.CanvasTexture | null>(null);
  const backTexRef = useRef<THREE.CanvasTexture | null>(null);

  // 3. Hàm khởi tạo Texture (Logic giữ nguyên để tối ưu mobile)
  const initTexture = (
    matRef: React.RefObject<THREE.MeshStandardMaterial>,
    texRef: React.MutableRefObject<THREE.CanvasTexture | null>,
    canvas: HTMLCanvasElement | null | undefined,
  ) => {
    if (matRef.current && canvas) {
      if (!texRef.current || texRef.current.image !== canvas) {
        const texture = new THREE.CanvasTexture(canvas);
        texture.flipY = false;
        texture.colorSpace = THREE.SRGBColorSpace;

        // Tối ưu hiệu năng: Tắt mipmap để nhẹ RAM
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;

        texRef.current = texture;
        matRef.current.map = texture;
        matRef.current.transparent = true;
        matRef.current.opacity = 1;
        matRef.current.needsUpdate = true;
      }
    } else if (matRef.current) {
      matRef.current.opacity = 0; // Ẩn nếu không có hình
    }
  };

  useLayoutEffect(() => {
    initTexture(frontMatRef, frontTexRef, frontTexture);
  }, [frontTexture]);

  useLayoutEffect(() => {
    initTexture(backMatRef, backTexRef, backTexture);
  }, [backTexture]);

  useEffect(() => {
    if (frontTexRef.current && frontTexture) {
      frontTexRef.current.needsUpdate = true;
    }
    if (backTexRef.current && backTexture) {
      backTexRef.current.needsUpdate = true;
    }
    // Quan trọng: Ép Three.js vẽ lại 1 khung hình mới
    invalidate();
  }, [textureVersion, frontTexture, backTexture]);

  // Thông số Transform chung từ Bag_1.tsx
  const commonPosition: [number, number, number] = [-0.14, 0.497, 0];
  const commonRotation: [number, number, number] = [0, 0, 0];

  return (
    <group {...props} dispose={null}>
      {/* 1. THÂN TÚI */}
      <mesh
        geometry={nodes.body_bag.geometry}
        position={commonPosition}
        rotation={commonRotation}
      >
        {/* Clone material để đổi màu mà không ảnh hưởng quai túi */}
        <meshStandardMaterial
          {...baseMaterial}
          color={bagColor}
          map={baseMaterial.map}
        />
      </mesh>

      {/* 2. QUAI TÚI */}
      <mesh
        geometry={nodes.strap_bag.geometry}
        material={baseMaterial} // Giữ nguyên màu gốc của material
        position={commonPosition}
        rotation={commonRotation}
      />

      {/* 3. VÙNG IN MẶT TRƯỚC */}
      <mesh
        geometry={nodes.front_bag.geometry}
        position={commonPosition}
        rotation={commonRotation}
      >
        <meshStandardMaterial
          ref={frontMatRef}
          transparent={true}
          polygonOffset={true}
          polygonOffsetFactor={-1} // Đẩy lớp in lên trên bề mặt thân túi
          depthTest={true}
          roughness={0.8}
        />
      </mesh>

      {/* 4. VÙNG IN MẶT SAU */}
      <mesh
        geometry={nodes.back_bag.geometry}
        position={commonPosition}
        rotation={commonRotation}
      >
        <meshStandardMaterial
          ref={backMatRef}
          transparent={true}
          polygonOffset={true}
          polygonOffsetFactor={-1} // Đẩy lớp in lên trên bề mặt thân túi
          depthTest={true}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

useGLTF.preload("/3D/bag.glb");
