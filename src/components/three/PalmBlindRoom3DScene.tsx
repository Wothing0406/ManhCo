"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  createPalmSlatReliefMaps,
  Charm3DReliefMesh,
  Text3DReliefMesh,
  type Charm3DItem,
  type Text3DItem,
} from "./PalmBlindR3FScene";

export type RoomEnvironmentType = "tea_room" | "wooden_cafe" | "atk_stilt";
export type RoomDaylightMood = "morning" | "noon" | "lantern";
export type RoomCameraPreset = "overview" | "wall" | "closeup";

export interface PalmBlindRoom3DProps {
  textureUrl?: string | null;
  charms?: Charm3DItem[];
  textLayers?: Text3DItem[];
  aspectRatio?: number;
  woodRailHex?: string;
  baseSlatHex?: string;
  roomType: RoomEnvironmentType;
  wallColor: string;
  daylightMood: RoomDaylightMood;
  cameraPreset: RoomCameraPreset;
  blindPosX: number; // -1.3 to 1.3
  blindPosY: number; // -0.45 to 0.65
  blindScale: number; // 0.65 to 1.35
  rollProgress: number; // 0 to 0.85
  showTassels?: boolean;
  showBrocade?: boolean;
  explodedTeachingView?: boolean;
}

class RoomWebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[480px] items-center justify-center rounded-xl bg-linen text-xs text-ink-earth">
          Trình duyệt chưa hỗ trợ WebGL 3D. Vui lòng dùng chế độ Bàn Chế Tác 2D hoặc Ướm Cam.
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraPresetRig({ preset }: { preset: RoomCameraPreset }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(1.9, 1.3, 4.4));

  useEffect(() => {
    if (preset === "overview") {
      targetPos.current.set(2.1, 1.35, 4.5);
    } else if (preset === "wall") {
      targetPos.current.set(0, 0.75, 4.1);
    } else {
      targetPos.current.set(0.35, 0.85, 2.55);
    }
  }, [preset]);

  useFrame((_, delta) => {
    const damp = Math.min(1, delta * 3.5);
    camera.position.lerp(targetPos.current, damp);
  });

  return null;
}

function RoomSceneObjects({
  textureUrl,
  charms = [],
  textLayers = [],
  aspectRatio = 1.45,
  woodRailHex = "#3D2B1F",
  baseSlatHex = "#8B935E",
  roomType,
  wallColor,
  daylightMood,
  cameraPreset,
  blindPosX,
  blindPosY,
  blindScale,
  rollProgress,
  showTassels = true,
  showBrocade = false,
  explodedTeachingView = false,
}: PalmBlindRoom3DProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const blindMeshRef = useRef<THREE.Mesh>(null);
  const bottomRailRef = useRef<THREE.Group>(null);

  const { bumpMap, alphaMap } = useMemo(() => createPalmSlatReliefMaps(104), []);

  useEffect(() => {
    return () => {
      bumpMap?.dispose();
      alphaMap?.dispose();
    };
  }, [bumpMap, alphaMap]);

  useEffect(() => {
    const src = textureUrl || "/textures/palm-slats-pure.jpg";
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(src, (loaded) => {
      if (cancelled) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 8;
      loaded.needsUpdate = true;
      setTexture((prev) => {
        prev?.dispose();
        return loaded;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [textureUrl]);

  const clampedAspect = Math.max(0.6, Math.min(1.9, aspectRatio));
  const baseW = 1.35 * blindScale;
  const fullH = baseW * clampedAspect;
  const railH = 0.026 * blindScale;

  // Smooth roll animation inside the 3D room
  useFrame((_, delta) => {
    const damp = Math.min(1, delta * 7);
    const scaleY = Math.max(0.28, 1 - rollProgress * 0.7);
    if (blindMeshRef.current) {
      blindMeshRef.current.scale.y = THREE.MathUtils.lerp(
        blindMeshRef.current.scale.y,
        scaleY,
        damp
      );
      blindMeshRef.current.position.y = THREE.MathUtils.lerp(
        blindMeshRef.current.position.y,
        (fullH / 2) * (1 - scaleY),
        damp
      );
    }
    if (bottomRailRef.current) {
      bottomRailRef.current.position.y = THREE.MathUtils.lerp(
        bottomRailRef.current.position.y,
        fullH / 2 - fullH * scaleY - railH / 2,
        damp
      );
    }
  });

  const floorColor =
    roomType === "tea_room"
      ? "#8B6847"
      : roomType === "wooden_cafe"
        ? "#6B4C35"
        : "#5A3F2B";

  const sunColor =
    daylightMood === "morning"
      ? "#FFF2D6"
      : daylightMood === "noon"
        ? "#FFFFFF"
        : "#FFB86B";
  const sunIntensity =
    daylightMood === "morning" ? 1.75 : daylightMood === "noon" ? 2.1 : 0.95;

  return (
    <>
      <CameraPresetRig preset={cameraPreset} />

      <ambientLight intensity={daylightMood === "lantern" ? 0.35 : 0.62} />
      <directionalLight
        position={daylightMood === "morning" ? [-2.5, 3.8, 3.6] : [1.8, 4.5, 3.8]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {daylightMood === "lantern" && (
        <pointLight position={[0, 1.9, 0.4]} intensity={2.6} distance={6} color="#FFAE52" />
      )}

      {/* Room Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow>
        <planeGeometry args={[7.5, 6.2]} />
        <meshStandardMaterial color={floorColor} roughness={0.82} />
      </mesh>

      {/* Back Interior Wall (Paintable via wallColor!) */}
      <mesh position={[0, 0.95, -1.45]} receiveShadow>
        <boxGeometry args={[7.5, 4.1, 0.14]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Left Interior Corner Wall */}
      <mesh position={[-3.7, 0.95, 1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[6.1, 4.1, 0.14]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Architectural Timber Window Frame & Mountain Glow behind the wall */}
      <group position={[0, 0.9, -1.35]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[2.0, 1.95]} />
          <meshBasicMaterial
            color={
              daylightMood === "lantern"
                ? "#2A3342"
                : daylightMood === "morning"
                  ? "#F9E7BE"
                  : "#DCEEFF"
            }
          />
        </mesh>
        {/* Window Wood Trim */}
        <mesh position={[0, 1.0, 0.02]}>
          <boxGeometry args={[2.16, 0.1, 0.08]} />
          <meshStandardMaterial color="#4D3526" roughness={0.7} />
        </mesh>
        <mesh position={[0, -1.0, 0.02]}>
          <boxGeometry args={[2.16, 0.1, 0.08]} />
          <meshStandardMaterial color="#4D3526" roughness={0.7} />
        </mesh>
        <mesh position={[-1.03, 0, 0.02]}>
          <boxGeometry args={[0.1, 2.08, 0.08]} />
          <meshStandardMaterial color="#4D3526" roughness={0.7} />
        </mesh>
        <mesh position={[1.03, 0, 0.02]}>
          <boxGeometry args={[0.1, 2.08, 0.08]} />
          <meshStandardMaterial color="#4D3526" roughness={0.7} />
        </mesh>
      </group>

      {/* Room Furniture Props by Selected Vietnamese Interior */}
      {roomType === "tea_room" && (
        <group position={[0, -0.78, -0.35]}>
          {/* Low Cedar Tea Table */}
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.07, 0.72]} />
            <meshStandardMaterial color="#4D3526" roughness={0.65} />
          </mesh>
          {[-0.55, 0.55].map((lx) =>
            [-0.26, 0.26].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, -0.1, lz]} castShadow>
                <boxGeometry args={[0.07, 0.42, 0.07]} />
                <meshStandardMaterial color="#3D2B1F" roughness={0.7} />
              </mesh>
            ))
          )}
          {/* Ceramic Teapot & Cups */}
          <mesh position={[-0.12, 0.23, 0]} castShadow>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color="#8B4D33" roughness={0.45} />
          </mesh>
          <mesh position={[0.16, 0.19, 0.08]} castShadow>
            <cylinderGeometry args={[0.035, 0.025, 0.05, 12]} />
            <meshStandardMaterial color="#ECE5D5" roughness={0.35} />
          </mesh>
          <mesh position={[0.26, 0.19, -0.06]} castShadow>
            <cylinderGeometry args={[0.035, 0.025, 0.05, 12]} />
            <meshStandardMaterial color="#ECE5D5" roughness={0.35} />
          </mesh>
          {/* Seated Floor Cushions */}
          <mesh position={[-0.95, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.25, 0.1, 18]} />
            <meshStandardMaterial color="#7C8456" roughness={0.9} />
          </mesh>
          <mesh position={[0.95, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.25, 0.1, 18]} />
            <meshStandardMaterial color="#7C8456" roughness={0.9} />
          </mesh>
        </group>
      )}

      {roomType === "wooden_cafe" && (
        <group position={[0, -0.68, -0.5]}>
          {/* Window Bar Counter */}
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.08, 0.55]} />
            <meshStandardMaterial color="#6E4F3A" roughness={0.55} />
          </mesh>
          {/* Cafe Wooden Stools */}
          {[-0.65, 0.65].map((sx) => (
            <group key={sx} position={[sx, -0.08, 0.25]}>
              <mesh position={[0, 0.15, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
                <meshStandardMaterial color="#3D2B1F" roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.1, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.05, 0.5, 10]} />
                <meshStandardMaterial color="#2A1C13" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {roomType === "atk_stilt" && (
        <group position={[0, -0.62, -0.9]}>
          {/* Ironwood Stilt House Pillars & Railings */}
          {[-1.55, 1.55].map((px) => (
            <mesh key={px} position={[px, 1.4, -0.3]} castShadow>
              <cylinderGeometry args={[0.11, 0.12, 4.1, 14]} />
              <meshStandardMaterial color="#3D2B1F" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, -0.15, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.09, 0.48]} />
            <meshStandardMaterial color="#78583D" roughness={0.75} />
          </mesh>
        </group>
      )}

      {/* THE DESIGNED PALM BLIND PLACED IN THE 3D ROOM */}
      <group position={[blindPosX, 0.92 + blindPosY, -1.24]}>
        {/* Slender Bamboo Top Clamp Strip (no thick box frame) */}
        <mesh position={[0, fullH / 2 + railH / 2 + (explodedTeachingView ? 0.35 : 0), (explodedTeachingView ? 0.18 : 0)]} castShadow>
          <boxGeometry args={[baseW + 0.03, railH, 0.018]} />
          <meshStandardMaterial color={woodRailHex} roughness={0.6} />
        </mesh>

        {/* Decorated Palm Blind Surface with Physical Slat Relief & Sun Slits */}
        <mesh ref={blindMeshRef} position={[0, 0, (explodedTeachingView ? -0.08 : 0)]} castShadow receiveShadow>
          <planeGeometry args={[baseW, fullH]} />
          <meshStandardMaterial
            map={texture}
            bumpMap={bumpMap}
            bumpScale={0.016}
            alphaMap={alphaMap}
            alphaTest={0.35}
            transparent
            roughness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* True 3D Extruded Relief Charms & 3D Text linked to blind rollup */}
        {(() => {
          const rScaleY = Math.max(0.28, 1 - rollProgress * 0.7);
          const roomRollCutY =
            rollProgress > 0.02 ? fullH / 2 - fullH * rScaleY : undefined;
          return (
            <>
              {charms.map((ch) => (
                <Charm3DReliefMesh
                  key={ch.id}
                  charm={ch}
                  blindWidth={baseW}
                  blindHeight={fullH}
                  explodeOffset={explodedTeachingView ? 0.16 : 0}
                  rollCutY={roomRollCutY}
                />
              ))}
              {textLayers.map((tl, idx) => (
                <Text3DReliefMesh
                  key={tl.id || `room-txt-${idx}`}
                  layer={tl}
                  blindWidth={baseW}
                  blindHeight={fullH}
                  explodeOffset={explodedTeachingView ? 0.16 : 0}
                  rollCutY={roomRollCutY}
                />
              ))}
            </>
          );
        })()}

        {/* 3D Teaching Exploded Layers: Cột chỉ dệt dọc & Hàng nan cọ phôi */}
        {explodedTeachingView && (
          <group position={[0, 0, 0.12]}>
            {[-0.6, -0.3, 0, 0.3, 0.6].map((colX) => (
              <mesh key={colX} position={[colX * baseW * 0.7, 0, 0]}>
                <cylinderGeometry args={[0.004, 0.004, fullH, 8]} />
                <meshStandardMaterial color="#F4F1EA" roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}

        {/* Slender Brocade Side Ribbon */}
        {showBrocade && (
          <>
            <mesh position={[-baseW / 2 + 0.016, 0, 0.005]}>
              <boxGeometry args={[0.028, fullH, 0.006]} />
              <meshStandardMaterial color="#8B261D" roughness={0.85} />
            </mesh>
            <mesh position={[baseW / 2 - 0.016, 0, 0.005]}>
              <boxGeometry args={[0.028, fullH, 0.006]} />
              <meshStandardMaterial color="#8B261D" roughness={0.85} />
            </mesh>
          </>
        )}

        {/* Slender Bottom Rail + Rolled Bundle + Tassels */}
        <group ref={bottomRailRef} position={[0, -fullH / 2 - railH / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[baseW + 0.03, railH, 0.018]} />
            <meshStandardMaterial color={woodRailHex} roughness={0.6} />
          </mesh>
          {rollProgress > 0.05 && (
            <mesh rotation={[0, 0, Math.PI / 2]} position={[0, railH * 0.9, 0.028]} castShadow>
              <cylinderGeometry
                args={[0.025 + rollProgress * 0.055, 0.025 + rollProgress * 0.055, baseW, 16]}
              />
              <meshStandardMaterial color={baseSlatHex} roughness={0.76} bumpMap={bumpMap} bumpScale={0.008} />
            </mesh>
          )}
          {showTassels &&
            [-0.45, -0.15, 0.15, 0.45].map((tx) => (
              <mesh key={tx} position={[tx * blindScale, -railH / 2 - 0.05, 0]}>
                <cylinderGeometry args={[0.008, 0.016, 0.1, 8]} />
                <meshStandardMaterial color="#8B261D" roughness={0.9} />
              </mesh>
            ))}
        </group>
      </group>
    </>
  );
}

export function PalmBlindRoom3DScene(props: PalmBlindRoom3DProps) {
  return (
    <RoomWebGLErrorBoundary>
      <div className="relative h-[490px] w-full overflow-hidden rounded-lg bg-[#D7CEBA]">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [2.1, 1.35, 4.5], fov: 44 }}>
          <Suspense fallback={null}>
            <RoomSceneObjects {...props} />
            <ContactShadows
              position={[0, -1.09, 0]}
              opacity={0.4}
              scale={8}
              blur={2.4}
              far={4}
              color="#241A13"
            />
          </Suspense>
          <Suspense fallback={null}>
            <Environment preset="apartment" />
          </Suspense>
          <OrbitControls
            enableZoom={true}
            enablePan={false}
            minDistance={2.2}
            maxDistance={6.2}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.85}
          />
        </Canvas>
      </div>
    </RoomWebGLErrorBoundary>
  );
}
