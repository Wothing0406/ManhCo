"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { FONT_STYLES } from "@/lib/domain";
import { draw3DRaisedTextLine } from "@/lib/showcase-texture";
import { buildExtrudedCharmGeometry } from "@/lib/charm-3d-geometry";

export interface Charm3DItem {
  id: string;
  svgUrl: string;
  name?: string;
  xPct: number;
  yPct: number;
  scalePct: number;
  rotationDeg?: number;
}

export interface Text3DItem {
  id?: string;
  text: string;
  fontId?: "charm" | "dancing" | "playfair" | "cormorant" | "bevietnam";
  color: string;
  outlineColor?: string;
  xPct: number;
  yPct: number;
  fontSizePct?: number;
  rotationDeg?: number;
  orientation?: "vertical" | "horizontal";
  foamexCut?: boolean;
  hasSealStamp?: boolean;
}

export interface PalmBlind3DProps {
  textureUrl?: string | null;
  charms?: Charm3DItem[];
  textLayers?: Text3DItem[];
  aspectRatio?: number;
  baseSlatHex?: string;
  bandHex?: string;
  woodRailHex?: string;
  stitchCols?: number;
  sunlightBoost?: boolean;
  autoSway?: boolean;
  storyMode?: "exploded" | "rollup" | "lighting" | "passport" | "assembled";
  /** Continuous 0..1 explode control (blends with storyMode === "exploded") */
  explodeAmount?: number;
  /** Continuous 0..1 scroll progress for scroll-driven camera & showcase choreography */
  scrollProgress?: number;
  rollProgress?: number; // 0 = full down, 1 = rolled up
  showTassels?: boolean;
  showChimes?: boolean;
  showBrocade?: boolean;
  showQrTag?: boolean;
  showCallouts?: boolean;
  enableZoom?: boolean;
  fallbackNode?: React.ReactNode;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Generates paired procedural CanvasTextures for authentic flattened Đồng Thịnh palm-petiole slats:
 * 1) bumpMap: smooth convex ridge across each horizontal ~3mm split palm stalk + natural fiber grain
 * 2) alphaMap: razor-thin daylight gaps (~11% of pitch) between slats so real sun filters through
 */
export function createPalmSlatReliefMaps(slatCount: number) {
  if (typeof document === "undefined") {
    return { bumpMap: null, alphaMap: null };
  }
  const w = 128;
  const h = 1024;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext("2d");

  if (!bCtx || !aCtx) return { bumpMap: null, alphaMap: null };

  const pitch = h / slatCount;
  bCtx.fillStyle = "#181818";
  bCtx.fillRect(0, 0, w, h);

  aCtx.fillStyle = "#000000";
  aCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < slatCount; i++) {
    const y0 = i * pitch;
    const slatH = pitch * 0.89;
    const yMid = y0 + slatH * 0.5;

    const grad = bCtx.createLinearGradient(0, y0, 0, y0 + slatH);
    grad.addColorStop(0, "#505050");
    grad.addColorStop(0.18, "#D4D4D4");
    grad.addColorStop(0.5, "#FFFFFF");
    grad.addColorStop(0.82, "#D4D4D4");
    grad.addColorStop(1, "#484848");
    bCtx.fillStyle = grad;
    bCtx.fillRect(0, y0, w, slatH);

    const jitter = ((i * 37) % 17) - 8;
    bCtx.fillStyle = jitter > 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
    bCtx.fillRect(0, yMid - 1, w, 2);

    aCtx.fillStyle = "#FFFFFF";
    aCtx.fillRect(0, y0 + 0.3, w, Math.max(1, slatH - 0.6));
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;

  return { bumpMap, alphaMap };
}

function ScrollCameraRig({
  scrollProgress = 0,
  storyMode = "assembled",
  explodeAmount = 0,
  userInteractive = false,
}: {
  scrollProgress?: number;
  storyMode?: PalmBlind3DProps["storyMode"];
  explodeAmount?: number;
  userInteractive?: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.04, 3.65));

  useFrame((_, delta) => {
    // Do NOT override camera position when user has OrbitControls zoom enabled (Studio mode)!
    if (userInteractive) return;
    const damp = 1 - Math.exp(-4.5 * delta);
    const exp = Math.max(explodeAmount, storyMode === "exploded" ? 1 : 0);

    const baseZ = 3.98 - Math.sin(scrollProgress * Math.PI) * 0.28 + exp * 0.32;
    const baseX =
      storyMode === "passport"
        ? 0.45
        : exp > 0.25
          ? 0.85 * exp
          : 0.14 - scrollProgress * 0.28;
    const baseY = storyMode === "passport" ? -0.45 : 0.08 - scrollProgress * 0.1;

    targetPos.current.set(baseX, baseY, baseZ);
    camera.position.lerp(targetPos.current, damp);
  });

  return null;
}

/**
 * True Multi-Part 3D Model of Đồng Thịnh Palm-Petiole Blind:
 * - 84 thin flattened beveled palm-petiole strips (realistic ~3mm split stalks, NOT bamboo pipes!)
 * - Crisp Studio artwork surface placed strictly in front with matching 84-slat bump + alpha gaps
 *   so 100% of brushstrokes, motifs, and calligraphy stay crisp while sunlight shines between slats!
 * - Fine vertical woven cotton threads (#F4F1EA) + top/bottom beveled wood clamp rails + QR wooden tag
 */
export function Charm3DReliefMesh({
  charm,
  blindWidth,
  blindHeight,
  explodeOffset,
  rollCutY,
}: {
  charm: Charm3DItem;
  blindWidth: number;
  blindHeight: number;
  explodeOffset: number;
  rollCutY?: number;
}) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [aspect, setAspect] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 240;
      const h = img.naturalHeight || 240;
      setAspect(h / Math.max(1, w));
      setSourceImg(img);
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = Math.max(96, Math.round(512 * (h / Math.max(1, w))));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const cTex = new THREE.CanvasTexture(canvas);
      cTex.colorSpace = THREE.SRGBColorSpace;
      cTex.anisotropy = 4;
      cTex.needsUpdate = true;
      setTex(cTex);
    };
    img.src = charm.svgUrl;
    return () => {
      cancelled = true;
    };
  }, [charm.svgUrl]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  const w3d = Math.max(0.14, (charm.scalePct / 100) * blindWidth);
  const h3d = w3d * aspect;

  const extrudedGeo = useMemo(() => {
    if (!sourceImg) return null;
    return buildExtrudedCharmGeometry(sourceImg, w3d, h3d, 0.011);
  }, [sourceImg, w3d, h3d]);

  useEffect(() => {
    return () => {
      extrudedGeo?.dispose();
    };
  }, [extrudedGeo]);

  const materials = useMemo(() => {
    if (!tex) return null;
    const frontMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.28,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: "#F7F2E7",
      roughness: 0.48,
      metalness: 0.03,
    });
    return [frontMat, sideMat] as [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial];
  }, [tex]);

  useEffect(() => {
    return () => {
      if (materials) {
        materials[0].dispose();
        materials[1].dispose();
      }
    };
  }, [materials]);

  if (!tex || !materials) return null;

  const px = -blindWidth / 2 + (charm.xPct / 100) * blindWidth;
  const py = blindHeight / 2 - (charm.yPct / 100) * blindHeight;
  const pz = 0.012 + explodeOffset;
  const rotZ = -((charm.rotationDeg || 0) * Math.PI) / 180;

  if (rollCutY !== undefined && py < rollCutY + 0.02) return null;
  const rollFadeScale =
    rollCutY !== undefined
      ? Math.max(0, Math.min(1, (py - (rollCutY + 0.02)) / 0.12))
      : 1;

  return (
    <group position={[px, py, pz]} rotation={[0, 0, rotZ]} scale={rollFadeScale}>
      {/* Soft cast shadow onto the horizontal palm slats right behind */}
      <mesh position={[0.008, -0.011, -0.008]}>
        <planeGeometry args={[w3d, h3d]} />
        <meshBasicMaterial
          map={tex}
          color="#160F0B"
          transparent
          alphaTest={0.14}
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>
      {extrudedGeo ? (
        <mesh geometry={extrudedGeo} material={materials} castShadow receiveShadow />
      ) : (
        <mesh position={[0, 0, 0.001]} material={materials[0]} castShadow>
          <planeGeometry args={[w3d, h3d]} />
        </mesh>
      )}
    </group>
  );
}

/**
 * True 3D Extruded Vietnamese Lettering (Foamex cut letters / Carved wood calligraphy)
 * rendered from loaded Google Fonts at 1024px high-DPI and extruded along Z directly onto the palm slats.
 */
export function Text3DReliefMesh({
  layer,
  blindWidth,
  blindHeight,
  explodeOffset,
  rollCutY,
}: {
  layer: Text3DItem;
  blindWidth: number;
  blindHeight: number;
  explodeOffset: number;
  rollCutY?: number;
}) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [aspect, setAspect] = useState(0.45);

  useEffect(() => {
    const trimmed = layer.text?.trim();
    if (!trimmed) {
      setTex(null);
      return;
    }
    let cancelled = false;
    const fontMeta =
      FONT_STYLES.find((f) => f.id === layer.fontId) || FONT_STYLES[0];

    async function build() {
      if (typeof document === "undefined") return;
      if (document.fonts) {
        await Promise.allSettled([
          document.fonts.ready,
          document.fonts.load(`700 72px ${fontMeta.cssFamily}`),
          document.fonts.load(`800 72px ${fontMeta.cssFamily}`),
        ]);
      }
      if (cancelled) return;

      const cw = 1024;
      const isVertical = layer.orientation === "vertical";
      const ch = isVertical ? 1024 : 512;
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const fontSizePct = layer.fontSizePct || (layer.foamexCut ? 8.2 : 8.4);
      const basePx = Math.round(cw * (fontSizePct / 100) * 1.15);
      const fontSize = Math.max(46, Math.min(118, basePx));
      ctx.font = `${layer.foamexCut ? "800" : "700"} ${fontSize}px ${fontMeta.cssFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (isVertical) {
        const words = trimmed.split(/\s+/).filter(Boolean);
        const step = fontSize * 1.18;
        const startY = ch * 0.45 - ((words.length - 1) * step) / 2;
        words.forEach((word, idx) => {
          draw3DRaisedTextLine(ctx, word, cw / 2, startY + idx * step, fontSize, {
            fillHex: layer.color || "#8B261D",
            outlineHex: layer.outlineColor,
            foamexCut: Boolean(layer.foamexCut),
            withBackingOutline: true,
            castShadow: false,
          });
        });

        if (layer.hasSealStamp) {
          const sealY = Math.min(ch - 80, startY + words.length * step + 28);
          ctx.fillStyle = "#9B3528";
          ctx.fillRect(cw / 2 - 28, sealY, 56, 56);
          ctx.strokeStyle = "#F5F1E8";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(cw / 2 - 22, sealY + 6, 44, 44);
          ctx.fillStyle = "#F5F1E8";
          ctx.font = "700 13px sans-serif";
          ctx.fillText("ĐỒNG", cw / 2, sealY + 21);
          ctx.fillText("THỊNH", cw / 2, sealY + 38);
        }
      } else {
        const lines = trimmed
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const step = fontSize * 1.28;
        const startY = ch / 2 - ((lines.length - 1) * step) / 2;
        lines.forEach((line, idx) => {
          draw3DRaisedTextLine(ctx, line, cw / 2, startY + idx * step, fontSize, {
            fillHex: layer.foamexCut ? "#FFD629" : layer.color || "#8B261D",
            outlineHex: layer.foamexCut ? layer.color || "#D61A16" : layer.outlineColor,
            foamexCut: Boolean(layer.foamexCut),
            withBackingOutline: true,
            castShadow: false,
          });
        });
      }

      setAspect(ch / cw);
      const cTex = new THREE.CanvasTexture(canvas);
      cTex.colorSpace = THREE.SRGBColorSpace;
      cTex.anisotropy = 4;
      cTex.needsUpdate = true;
      setTex((prev) => {
        prev?.dispose();
        return cTex;
      });
    }

    void build();
    return () => {
      cancelled = true;
    };
  }, [
    layer.text,
    layer.fontId,
    layer.color,
    layer.outlineColor,
    layer.fontSizePct,
    layer.orientation,
    layer.foamexCut,
    layer.hasSealStamp,
  ]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  if (!tex) return null;

  const w3d = blindWidth * (layer.orientation === "vertical" ? 0.56 : 0.92);
  const h3d = w3d * aspect;
  const px = -blindWidth / 2 + (layer.xPct / 100) * blindWidth;
  const py = blindHeight / 2 - (layer.yPct / 100) * blindHeight;
  const pz = 0.016 + explodeOffset;
  const rotZ = -((layer.rotationDeg || 0) * Math.PI) / 180;

  if (rollCutY !== undefined && py < rollCutY + 0.02) return null;
  const rollFadeScale =
    rollCutY !== undefined
      ? Math.max(0, Math.min(1, (py - (rollCutY + 0.02)) / 0.12))
      : 1;

  return (
    <group position={[px, py, pz]} rotation={[0, 0, rotZ]} scale={rollFadeScale}>
      <mesh position={[0.008, -0.01, -0.01]}>
        <planeGeometry args={[w3d, h3d]} />
        <meshBasicMaterial
          map={tex}
          color="#160F0B"
          transparent
          alphaTest={0.22}
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
      {[-0.0055, -0.0036, -0.0018].map((zOff, idx) => (
        <mesh key={zOff} position={[0, 0, zOff]} castShadow={idx === 0}>
          <planeGeometry args={[w3d, h3d]} />
          <meshStandardMaterial
            map={tex}
            color="#F5EFE0"
            transparent
            alphaTest={0.38}
            roughness={0.5}
            metalness={0.04}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.001]} castShadow>
        <planeGeometry args={[w3d, h3d]} />
        <meshStandardMaterial
          map={tex}
          transparent
          alphaTest={0.25}
          roughness={0.22}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function DetailedPalmBlindAssembly({
  textureUrl,
  charms = [],
  textLayers = [],
  aspectRatio = 1.45,
  baseSlatHex = "#8E9663",
  bandHex = "#D6C38B",
  woodRailHex = "#3D2B1F",
  stitchCols = 5,
  autoSway = true,
  storyMode = "assembled",
  explodeAmount = 0,
  scrollProgress = 0,
  rollProgress = 0,
  showTassels = true,
  showChimes = false,
  showBrocade = false,
  showQrTag = true,
  showCallouts = false,
}: Omit<PalmBlind3DProps, "sunlightBoost" | "fallbackNode" | "enableZoom">) {
  const pivotRef = useRef<THREE.Group>(null);
  const slatsGroupRef = useRef<THREE.Group>(null);
  const stitchesGroupRef = useRef<THREE.Group>(null);
  const artworkPlaneRef = useRef<THREE.Mesh>(null);
  const railsTopRef = useRef<THREE.Mesh>(null);
  const bottomRailGroupRef = useRef<THREE.Group>(null);
  const instancedSlatsRef = useRef<THREE.InstancedMesh>(null);

  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [palmBaseTex, setPalmBaseTex] = useState<THREE.Texture | null>(null);

  const clampedAspect = Math.max(0.55, Math.min(2.0, aspectRatio));
  const width = 2.05;
  const fullHeight = width * clampedAspect;
  const railHeight = 0.032;
  const slatCount3D = 104;

  const { bumpMap, alphaMap } = useMemo(
    () => createPalmSlatReliefMaps(slatCount3D),
    [slatCount3D]
  );

  useEffect(() => {
    return () => {
      bumpMap?.dispose();
      alphaMap?.dispose();
    };
  }, [bumpMap, alphaMap]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load("/textures/palm-slats-pure.jpg", (loaded) => {
      if (cancelled) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      setPalmBaseTex(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      palmBaseTex?.dispose();
    };
  }, [palmBaseTex]);

  useEffect(() => {
    const src = textureUrl || "/textures/palm-slats-pure.jpg";
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      src,
      (loaded) => {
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
      },
      undefined,
      () => {}
    );
    return () => {
      cancelled = true;
    };
  }, [textureUrl]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useEffect(() => {
    const mesh = instancedSlatsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const baseC = new THREE.Color(baseSlatHex);
    const bandC = new THREE.Color(bandHex);

    const stepY = fullHeight / slatCount3D;
    for (let i = 0; i < slatCount3D; i++) {
      const y = fullHeight / 2 - stepY * (i + 0.5);
      dummy.position.set(0, y, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const isBand =
        (i >= 11 && i <= 18) ||
        (i >= slatCount3D - 19 && i <= slatCount3D - 12);
      const jitter = (((i * 19) % 9) - 4) * 0.008;
      color.copy(isBand ? bandC : baseC).offsetHSL(0, 0, jitter);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [fullHeight, baseSlatHex, bandHex, rollProgress]);

  const ropeGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, fullHeight / 2 + railHeight / 2, 0),
      new THREE.Vector3(0, fullHeight / 2 + 0.36, 0),
      new THREE.Vector3(0.56, fullHeight / 2 + railHeight / 2, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.011, 8, false);
  }, [fullHeight, railHeight]);

  useEffect(() => {
    return () => ropeGeometry.dispose();
  }, [ropeGeometry]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-5.5 * delta);
    const exp = Math.max(explodeAmount, storyMode === "exploded" ? 1 : 0);

    if (pivotRef.current) {
      const scrollTurn =
        scrollProgress > 0.01
          ? Math.sin(scrollProgress * Math.PI * 1.15) * 0.42
          : 0;
      const targetRotY =
        storyMode === "passport"
          ? -0.26
          : exp > 0.05
            ? 0.46 * exp + (autoSway ? Math.sin(t * 0.55) * 0.05 : 0)
            : scrollTurn + (autoSway ? Math.sin(t * 0.65) * 0.14 : 0);
      const targetRotX =
        exp > 0.05
          ? 0.09 * exp
          : scrollProgress * 0.08 + (autoSway ? Math.cos(t * 0.45) * 0.03 : 0);

      pivotRef.current.rotation.y = THREE.MathUtils.lerp(
        pivotRef.current.rotation.y,
        targetRotY,
        damp
      );
      pivotRef.current.rotation.x = THREE.MathUtils.lerp(
        pivotRef.current.rotation.x,
        targetRotX,
        damp
      );
    }

    if (slatsGroupRef.current) {
      slatsGroupRef.current.position.z = THREE.MathUtils.lerp(
        slatsGroupRef.current.position.z,
        -0.28 * exp,
        damp
      );
    }
    if (stitchesGroupRef.current) {
      stitchesGroupRef.current.position.z = THREE.MathUtils.lerp(
        stitchesGroupRef.current.position.z,
        0.0022 + 0.04 * exp,
        damp
      );
    }
    if (artworkPlaneRef.current) {
      artworkPlaneRef.current.position.z = THREE.MathUtils.lerp(
        artworkPlaneRef.current.position.z,
        0.0042 + 0.24 * exp,
        damp
      );
    }
    if (railsTopRef.current) {
      railsTopRef.current.position.z = THREE.MathUtils.lerp(
        railsTopRef.current.position.z,
        0.1 * exp,
        damp
      );
    }

    if (bottomRailGroupRef.current && slatsGroupRef.current && artworkPlaneRef.current) {
      const targetBottomY =
        -fullHeight / 2 - railHeight / 2 + rollProgress * (fullHeight * 0.68);
      bottomRailGroupRef.current.position.y = THREE.MathUtils.lerp(
        bottomRailGroupRef.current.position.y,
        targetBottomY,
        damp
      );
      bottomRailGroupRef.current.position.z = THREE.MathUtils.lerp(
        bottomRailGroupRef.current.position.z,
        0.1 * exp,
        damp
      );

      const scaleY = Math.max(0.32, 1 - rollProgress * 0.68);
      const liftY = (fullHeight / 2) * (1 - scaleY);

      slatsGroupRef.current.scale.y = THREE.MathUtils.lerp(
        slatsGroupRef.current.scale.y,
        scaleY,
        damp
      );
      slatsGroupRef.current.position.y = THREE.MathUtils.lerp(
        slatsGroupRef.current.position.y,
        liftY,
        damp
      );

      if (stitchesGroupRef.current) {
        stitchesGroupRef.current.scale.y = THREE.MathUtils.lerp(
          stitchesGroupRef.current.scale.y,
          scaleY,
          damp
        );
        stitchesGroupRef.current.position.y = THREE.MathUtils.lerp(
          stitchesGroupRef.current.position.y,
          liftY,
          damp
        );
      }

      artworkPlaneRef.current.scale.y = THREE.MathUtils.lerp(
        artworkPlaneRef.current.scale.y,
        scaleY,
        damp
      );
      artworkPlaneRef.current.position.y = THREE.MathUtils.lerp(
        artworkPlaneRef.current.position.y,
        liftY,
        damp
      );
    }
  });

  const stitchPositions = useMemo(() => {
    const arr: number[] = [];
    for (let c = 1; c <= stitchCols; c++) {
      arr.push(-width / 2 + (c / (stitchCols + 1)) * width);
    }
    return arr;
  }, [stitchCols, width]);

  const slatFlatH = (fullHeight / slatCount3D) * 0.85;
  const effectiveExplode = Math.max(explodeAmount, storyMode === "exploded" ? 1 : 0);
  const currentScaleY = Math.max(0.32, 1 - rollProgress * 0.68);
  const rollCutY =
    rollProgress > 0.02 ? fullHeight / 2 - fullHeight * currentScaleY : undefined;

  return (
    <group ref={pivotRef} position={[0, -0.09, 0]}>
      <mesh geometry={ropeGeometry}>
        <meshStandardMaterial color="#8B6F47" roughness={0.95} />
      </mesh>
      <mesh position={[0, fullHeight / 2 + 0.36, 0]}>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshStandardMaterial color="#3D2B1F" roughness={0.7} />
      </mesh>

      {/* Slender twin split-bamboo clamp strips + knotted stitch bindings */}
      <group ref={railsTopRef as unknown as React.RefObject<THREE.Group>} position={[0, fullHeight / 2 + railHeight / 2, 0]}>
        <mesh position={[0, 0, 0.0055]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.03, railHeight, 0.01]} />
          <meshStandardMaterial color={woodRailHex} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, -0.0055]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.03, railHeight, 0.01]} />
          <meshStandardMaterial color={woodRailHex} roughness={0.62} />
        </mesh>
        {stitchPositions.map((sx, idx) => (
          <mesh key={`top-knot-${idx}`} position={[sx, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.011, 0.0032, 8, 14]} />
            <meshStandardMaterial color="#F4F1EA" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* LAYER 1: 104 Flattened Split Palm-Petiole Slats (~3mm light-filtering stalks) */}
      <group ref={slatsGroupRef}>
        <instancedMesh
          ref={instancedSlatsRef}
          args={[undefined, undefined, slatCount3D]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, slatFlatH, 0.0055]} />
          <meshStandardMaterial
            map={palmBaseTex}
            roughness={0.78}
            metalness={0.02}
          />
        </instancedMesh>
      </group>

      {/* LAYER 2: Slender Braided Vertical Cotton Stitch Columns (woven strictly WITH slats & BEHIND 3D ornaments) */}
      <group ref={stitchesGroupRef}>
        {stitchPositions.map((sx, idx) => (
          <mesh key={idx} position={[sx, 0, 0.0022]} castShadow>
            <cylinderGeometry args={[0.0035, 0.0035, fullHeight, 8]} />
            <meshStandardMaterial color="#F4F1EA" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* LAYER 3: Woven Palm Face Texture with Micro-Gap Alpha Slits (charms & text live as extruded 3D layers above!) */}
      <mesh
        ref={artworkPlaneRef}
        position={[0, 0, 0.0042]}
        castShadow
        receiveShadow
        visible={Boolean(textureUrl) || effectiveExplode > 0.15}
      >
        <planeGeometry args={[width, fullHeight]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={bumpMap}
          bumpScale={0.014}
          alphaMap={alphaMap}
          alphaTest={0.35}
          transparent
          opacity={textureUrl ? 1 : 0.85}
          roughness={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>

      {charms.map((ch) => (
        <Charm3DReliefMesh
          key={ch.id}
          charm={ch}
          blindWidth={width}
          blindHeight={fullHeight}
          explodeOffset={effectiveExplode * 0.24}
          rollCutY={rollCutY}
        />
      ))}

      {textLayers.map((tl, idx) => (
        <Text3DReliefMesh
          key={tl.id || `txt3d-${idx}`}
          layer={tl}
          blindWidth={width}
          blindHeight={fullHeight}
          explodeOffset={effectiveExplode * 0.24}
          rollCutY={rollCutY}
        />
      ))}

      {showBrocade && (
        <>
          <mesh position={[-width / 2 + 0.02, 0, 0.006]}>
            <boxGeometry args={[0.036, fullHeight, 0.006]} />
            <meshStandardMaterial color="#8B261D" roughness={0.85} />
          </mesh>
          <mesh position={[width / 2 - 0.02, 0, 0.006]}>
            <boxGeometry args={[0.036, fullHeight, 0.006]} />
            <meshStandardMaterial color="#8B261D" roughness={0.85} />
          </mesh>
        </>
      )}

      {/* LAYER 4: Slender Bottom Wood Clamp Strip + Rolled Palm Bundle + Accessories */}
      <group ref={bottomRailGroupRef} position={[0, -fullHeight / 2 - railHeight / 2, 0]}>
        <mesh position={[0, 0, 0.0055]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.03, railHeight, 0.011]} />
          <meshStandardMaterial color={woodRailHex} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, -0.0055]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.03, railHeight, 0.011]} />
          <meshStandardMaterial color={woodRailHex} roughness={0.62} />
        </mesh>

        {rollProgress > 0.04 && (
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, railHeight * 0.9, 0.032]} castShadow>
            <cylinderGeometry
              args={[0.028 + rollProgress * 0.06, 0.028 + rollProgress * 0.06, width, 18]}
            />
            <meshStandardMaterial color={baseSlatHex} roughness={0.76} bumpMap={bumpMap} bumpScale={0.008} />
          </mesh>
        )}

        {showTassels &&
          [-0.68, -0.34, 0, 0.34, 0.68].map((tx) => (
            <group key={tx} position={[tx, -railHeight / 2 - 0.075, 0]}>
              <mesh>
                <cylinderGeometry args={[0.0075, 0.016, 0.14, 8]} />
                <meshStandardMaterial color="#8B261D" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.07, 0]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshStandardMaterial color="#D6C38B" roughness={0.7} />
              </mesh>
            </group>
          ))}

        {showChimes &&
          [-width / 2 + 0.12, width / 2 - 0.12].map((cx) => (
            <mesh key={cx} position={[cx, -railHeight / 2 - 0.13, 0.01]}>
              <cylinderGeometry args={[0.022, 0.022, 0.22, 12]} />
              <meshStandardMaterial color="#C8AC6B" roughness={0.55} />
            </mesh>
          ))}

        {showQrTag && (
          <group position={[width / 2 - 0.18, -railHeight / 2 - 0.068, 0.006]}>
            <mesh position={[0, 0.048, 0]}>
              <torusGeometry args={[0.012, 0.0025, 8, 14]} />
              <meshStandardMaterial color="#B89B5E" roughness={0.5} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.085, 0.008]} />
              <meshStandardMaterial color="#D6C38B" roughness={0.65} />
            </mesh>
          </group>
        )}
      </group>

      {showCallouts && effectiveExplode > 0.35 && (
        <>
          <Html position={[-0.95, 0.65, -0.28]} center>
            <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-paper/30 bg-ink-wood/95 px-2.5 py-1 text-[10px] font-bold text-paper shadow-lg">
              <span className="h-2 w-2 rounded-full bg-palm-gold" />
              Nan cật cuống cọ phơi nắng
            </div>
          </Html>
          <Html position={[0.92, 0.12, 0.06]} center>
            <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-ink-wood/25 bg-paper/95 px-2.5 py-1 text-[10px] font-bold text-ink-wood shadow-lg">
              <span className="h-2 w-2 rounded-full bg-palm-deep" />
              Chỉ cotton đan dọc bền bỉ
            </div>
          </Html>
          <Html position={[-0.1, -0.58, 0.32]} center>
            <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-paper/30 bg-seal-red/95 px-2.5 py-1 text-[10px] font-bold text-paper shadow-lg">
              <span className="h-2 w-2 rounded-full bg-palm-gold" />
              Phụ kiện Decor 3D &amp; Nẹp gỗ
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export function PalmBlindR3FScene(props: PalmBlind3DProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const fallback = props.fallbackNode ?? (
    <div className="flex h-full min-h-[400px] items-center justify-center rounded-xl bg-linen text-xs text-ink-earth">
      Đang tải mô hình 3D…
    </div>
  );

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="relative h-[470px] w-full sm:h-[520px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.06, props.enableZoom ? 3.35 : 3.95], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={props.sunlightBoost ? 0.8 : 0.62} />
          <directionalLight
            position={[3.5, 4.5, 4.5]}
            intensity={props.sunlightBoost ? 1.8 : 1.15}
            color={props.sunlightBoost ? "#FFF3D1" : "#FFFFFF"}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-3, 1, -2]} intensity={0.45} color="#D6C38B" />

          <ScrollCameraRig
            scrollProgress={props.scrollProgress}
            storyMode={props.storyMode}
            explodeAmount={props.explodeAmount}
            userInteractive={Boolean(props.enableZoom)}
          />

          <Suspense fallback={null}>
            <DetailedPalmBlindAssembly
              {...props}
              autoSway={Boolean(props.autoSway && !prefersReducedMotion)}
            />
            <ContactShadows
              position={[0, -2.05, 0]}
              opacity={0.32}
              scale={6.5}
              blur={2.4}
              far={4}
              color="#3D2B1F"
            />
          </Suspense>
          <Suspense fallback={null}>
            <Environment preset="apartment" />
          </Suspense>

          <OrbitControls
            enableZoom={props.enableZoom ?? false}
            enablePan={false}
            minDistance={1.6}
            maxDistance={5.2}
            minPolarAngle={Math.PI / 3.5}
            maxPolarAngle={Math.PI / 1.45}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
