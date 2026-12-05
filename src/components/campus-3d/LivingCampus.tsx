'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CAMPUS_BUILDINGS } from '@/lib/constants';
import {
  RotateCcw,
  Droplets,
  Zap,
  ShieldCheck,
  Wifi,
  X,
  ArrowRight,
  Building2,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';

type BeaconCategory = 'plumbing' | 'electricity' | 'cleanliness' | 'internet';

interface IncidentBeacon {
  id: string;
  buildingName: string;
  category: BeaconCategory;
  position: [number, number, number];
  ticketCount: number;
  priority: 'Urgent' | 'High' | 'Normal';
  headline: string;
}

const DEMO_BEACONS: IncidentBeacon[] = [
  {
    id: 'beacon-1',
    buildingName: 'Tagore Hostel (Block C)',
    category: 'plumbing',
    position: [-3.5, 4.4, 2.5],
    ticketCount: 3,
    priority: 'Urgent',
    headline: 'Continuous freshwater leak under washroom sink',
  },
  {
    id: 'beacon-2',
    buildingName: 'APJ Abdul Kalam Engineering Quad',
    category: 'electricity',
    position: [2.8, 5.4, 2.2],
    ticketCount: 2,
    priority: 'Urgent',
    headline: 'Lab 204 breaker tripped with intermittent voltage drops',
  },
  {
    id: 'beacon-3',
    buildingName: 'Central Knowledge Commons (Library)',
    category: 'internet',
    position: [0.0, 4.0, 0.0],
    ticketCount: 2,
    priority: 'High',
    headline: 'Wi-Fi AP dropouts in 2nd Floor Study Pods',
  },
  {
    id: 'beacon-4',
    buildingName: 'Student Dining & Recreational Center',
    category: 'cleanliness',
    position: [-0.2, 3.3, -3.5],
    ticketCount: 1,
    priority: 'Normal',
    headline: 'Spill hazard reported near north entrance cafeteria',
  },
  {
    id: 'beacon-5',
    buildingName: 'Raman Science & Innovation Tower',
    category: 'electricity',
    position: [3.2, 5.1, -2.4],
    ticketCount: 1,
    priority: 'High',
    headline: 'Corridor emergency lighting failure on 3rd floor',
  },
];

const CATEGORY_META: Record<
  BeaconCategory,
  { label: string; colorHex: number; dotClass: string; pillClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  plumbing: {
    label: 'Plumbing',
    colorHex: 0x38bdf8,
    dotClass: 'bg-sky-400',
    pillClass: 'bg-sky-500/15 text-sky-200 border-sky-400/35 hover:bg-sky-500/25',
    icon: Droplets,
  },
  electricity: {
    label: 'Electrical',
    colorHex: 0xfbbf24,
    dotClass: 'bg-amber-400',
    pillClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35 hover:bg-amber-500/25',
    icon: Zap,
  },
  cleanliness: {
    label: 'Sanitation',
    colorHex: 0x34d399,
    dotClass: 'bg-emerald-400',
    pillClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35 hover:bg-emerald-500/25',
    icon: ShieldCheck,
  },
  internet: {
    label: 'Wi-Fi Network',
    colorHex: 0xa78bfa,
    dotClass: 'bg-violet-400',
    pillClass: 'bg-violet-500/15 text-violet-200 border-violet-400/35 hover:bg-violet-500/25',
    icon: Wifi,
  },
};

export default function LivingCampus() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [activeBeacon, setActiveBeacon] = useState<IncidentBeacon | null>(null);
  const [activeCategory, setActiveCategory] = useState<BeaconCategory | 'all'>('all');
  const [isAutoOrbit, setIsAutoOrbit] = useState(true);
  const [webGlSupported, setWebGlSupported] = useState(true);

  const resetCameraRef = useRef<() => void>(() => {});
  const zoomCameraRef = useRef<(delta: number) => void>(() => {});
  const autoOrbitRef = useRef<boolean>(true);
  const activeCategoryRef = useRef<BeaconCategory | 'all'>('all');
  const selectedBuildingRef = useRef<string | null>(null);

  useEffect(() => {
    autoOrbitRef.current = isAutoOrbit;
  }, [isAutoOrbit]);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    selectedBuildingRef.current = selectedBuilding;
  }, [selectedBuilding]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGlSupported(false);
        return;
      }
    } catch {
      setWebGlSupported(false);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    // 1. Scene: Deep Twilight Architectural Cyber-Twin
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09111e);
    scene.fog = new THREE.FogExp2(0x09111e, 0.022);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    camera.position.set(14, 13, 16);
    camera.lookAt(0, 1.0, 0);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 4. Multi-Layer Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xe0f2fe, 1.85);
    sunLight.position.set(14, 22, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 60;
    sunLight.shadow.camera.left = -16;
    sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 16;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 0.85);
    rimLight.position.set(-14, 9, -12);
    scene.add(rimLight);

    // 5. Architectural Ground Plane & Illuminated Grid
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({
        color: 0x0d1726,
        roughness: 0.85,
        metalness: 0.15,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(32, 32, 0x10b981, 0x172538);
    grid.position.y = 0.015;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.45;
    scene.add(grid);

    // Campus Lawn Quadrants
    const lawnMat = new THREE.MeshStandardMaterial({
      color: 0x102826,
      roughness: 0.9,
      metalness: 0.05,
    });
    const lawnOffsets: [number, number][] = [
      [-5.2, 5.2],
      [5.2, 5.2],
      [-5.2, -5.2],
      [5.2, -5.2],
    ];
    lawnOffsets.forEach(([lx, lz]) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 6.8), lawnMat);
      pad.position.set(lx, 0.025, lz);
      pad.receiveShadow = true;
      scene.add(pad);
    });

    // 6. Connecting Walkways & Glowing Data Spine
    const walkwayMat = new THREE.MeshStandardMaterial({
      color: 0x1a2639,
      roughness: 0.7,
      metalness: 0.25,
    });
    const pathX = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 28), walkwayMat);
    pathX.position.y = 0.02;
    pathX.receiveShadow = true;
    scene.add(pathX);

    const pathZ = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 1.7), walkwayMat);
    pathZ.position.y = 0.02;
    pathZ.receiveShadow = true;
    scene.add(pathZ);

    // Fiber-optic glowing walkway center lines
    const spineMat = new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.45 });
    const spineX = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 26), spineMat);
    spineX.position.y = 0.025;
    scene.add(spineX);

    const spineZ = new THREE.Mesh(new THREE.BoxGeometry(26, 0.05, 0.06), spineMat);
    spineZ.position.y = 0.025;
    scene.add(spineZ);

    // Animated Data Pulse Shuttles along walkways
    const pulseNodes: { mesh: THREE.Mesh; axis: 'x' | 'z'; dir: number; speed: number; offset: number }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.1, 10, 10);
    for (let i = 0; i < 6; i++) {
      const pMesh = new THREE.Mesh(
        pulseGeo,
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x34d399 : 0x38bdf8 })
      );
      pMesh.position.y = 0.08;
      scene.add(pMesh);
      pulseNodes.push({
        mesh: pMesh,
        axis: i % 2 === 0 ? 'x' : 'z',
        dir: i < 3 ? 1 : -1,
        speed: 2.2 + (i % 3) * 0.6,
        offset: i * 4.5,
      });
    }

    // Central Plaza Octagon + Holographic Ring
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.85, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.35 })
    );
    plaza.position.y = 0.04;
    plaza.receiveShadow = true;
    scene.add(plaza);

    const plazaRing = new THREE.Mesh(
      new THREE.RingGeometry(2.35, 2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    plazaRing.rotation.x = -Math.PI / 2;
    plazaRing.position.y = 0.09;
    scene.add(plazaRing);

    // Stylized Low-Poly Trees for Campus Warmth
    const treePositions: [number, number][] = [
      [-6.5, 1.5],
      [-6.8, -4.5],
      [6.4, 4.6],
      [6.6, -1.4],
      [-1.8, 6.4],
      [1.8, -6.2],
      [-5.6, 5.6],
      [5.8, -5.6],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.75 });
    treePositions.forEach(([tx, tz], idx) => {
      const tree = new THREE.Group();
      const scale = 0.85 + (idx % 3) * 0.18;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.5, 6), trunkMat);
      trunk.position.y = 0.25;
      trunk.castShadow = true;
      tree.add(trunk);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.42 * scale, 1.05 * scale, 7), foliageMat);
      crown.position.y = 0.88 * scale;
      crown.castShadow = true;
      tree.add(crown);

      tree.position.set(tx, 0.04, tz);
      scene.add(tree);
    });

    // 7. Architectural Buildings with Luminous Facades & Selection Halos
    const buildingGroup = new THREE.Group();
    const buildingVisuals: {
      buildingName: string;
      mesh: THREE.Mesh;
      halo: THREE.Mesh;
      baseEmissive: number;
    }[] = [];

    CAMPUS_BUILDINGS.forEach((b) => {
      let bHeight = 3.0;
      let bWidth = 2.8;
      let bDepth = 2.4;
      let wallColor = 0xd8e0e8;
      let windowColor = 0x38bdf8;
      let roofColor = 0x1e293b;
      let solarColor = 0x0284c7;

      if (b.type === 'hostel') {
        bHeight = 3.8;
        bWidth = 3.2;
        bDepth = 2.6;
        wallColor = 0xe4dccb; // warm limestone facade
        windowColor = 0xfbbf24; // warm amber dorm glow
        roofColor = 0x1e293b; // deep charcoal parapet
        solarColor = 0x0284c7; // sapphire solar array
      } else if (b.type === 'academic') {
        bHeight = 4.7;
        bWidth = 3.5;
        bDepth = 3.0;
        wallColor = 0xcbd5e1; // crisp pearl-silver concrete
        windowColor = 0x38bdf8; // vibrant sky-cyan glass
        roofColor = 0x0f172a; // deep slate trim
        solarColor = 0x0369a1; // deep blue solar array
      } else if (b.type === 'library') {
        bHeight = 3.0;
        bWidth = 3.8;
        bDepth = 3.8;
        wallColor = 0xe2e8f0; // alabaster pearl rotunda
        windowColor = 0x10b981; // emerald glass rings
        roofColor = 0x0f766e; // brushed teal dome cap
        solarColor = 0x14b8a6;
      } else if (b.type === 'dining') {
        bHeight = 2.3;
        bWidth = 3.3;
        bDepth = 2.9;
        wallColor = 0xdccbb6; // warm sandstone pavilion
        windowColor = 0xfb923c; // warm coral-amber glow
        roofColor = 0x334155; // slate trim
        solarColor = 0x0d9488; // teal solar array
      }

      let bMesh: THREE.Mesh;
      if (b.type === 'library') {
        // Architectural Rotunda for Central Library
        const libGeo = new THREE.CylinderGeometry(1.9, 2.05, bHeight, 12);
        const libMat = new THREE.MeshStandardMaterial({
          color: wallColor,
          metalness: 0.18,
          roughness: 0.42,
          emissive: 0x065f46,
          emissiveIntensity: 0.04,
        });
        bMesh = new THREE.Mesh(libGeo, libMat);

        // Glowing glass rings
        for (let f = 1; f < b.floors.length; f++) {
          const ringWin = new THREE.Mesh(
            new THREE.CylinderGeometry(1.97, 1.97, 0.18, 12),
            new THREE.MeshBasicMaterial({ color: windowColor, transparent: true, opacity: 0.88 })
          );
          ringWin.position.set(b.coordinates.x, (bHeight / b.floors.length) * f, b.coordinates.z);
          buildingGroup.add(ringWin);
        }

        // Dome cap
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(1.5, 1.85, 0.35, 12),
          new THREE.MeshStandardMaterial({ color: roofColor, metalness: 0.45, roughness: 0.32 })
        );
        cap.position.set(b.coordinates.x, bHeight + 0.17, b.coordinates.z);
        buildingGroup.add(cap);
      } else {
        const bGeo = new THREE.BoxGeometry(bWidth, bHeight, bDepth);
        const bMat = new THREE.MeshStandardMaterial({
          color: wallColor,
          metalness: 0.15,
          roughness: 0.48,
          emissive: 0x0f766e,
          emissiveIntensity: 0.03,
        });
        bMesh = new THREE.Mesh(bGeo, bMat);

        // Architectural Rooftop Parapet & Solar Array
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(bWidth * 0.9, 0.28, bDepth * 0.9),
          new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.55, metalness: 0.35 })
        );
        roof.position.set(b.coordinates.x, bHeight + 0.14, b.coordinates.z);
        roof.castShadow = true;
        buildingGroup.add(roof);

        const solar = new THREE.Mesh(
          new THREE.BoxGeometry(bWidth * 0.66, 0.08, bDepth * 0.66),
          new THREE.MeshStandardMaterial({ color: solarColor, roughness: 0.25, metalness: 0.78 })
        );
        solar.position.set(b.coordinates.x, bHeight + 0.31, b.coordinates.z);
        buildingGroup.add(solar);

        // Illuminated Floor Ribbon Windows
        const winMat = new THREE.MeshBasicMaterial({ color: windowColor, transparent: true, opacity: 0.86 });
        const winGeo = new THREE.BoxGeometry(bWidth + 0.06, 0.15, bDepth + 0.06);
        for (let f = 1; f < b.floors.length; f++) {
          const win = new THREE.Mesh(winGeo, winMat);
          win.position.set(b.coordinates.x, (bHeight / b.floors.length) * f, b.coordinates.z);
          buildingGroup.add(win);
        }
      }

      bMesh.position.set(b.coordinates.x, bHeight / 2, b.coordinates.z);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      bMesh.userData = { buildingName: b.building, id: b.id };
      buildingGroup.add(bMesh);

      // Selection ground halo around each building
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(bWidth, bDepth) * 0.62, Math.max(bWidth, bDepth) * 0.72, 24),
        new THREE.MeshBasicMaterial({
          color: 0x34d399,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.0,
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(b.coordinates.x, 0.07, b.coordinates.z);
      buildingGroup.add(halo);

      buildingVisuals.push({
        buildingName: b.building,
        mesh: bMesh,
        halo,
        baseEmissive: 0.03,
      });
    });

    scene.add(buildingGroup);

    // 8. Glowing Incident Beacons, Point Lights & Dual Holographic Rings
    const beaconGroup = new THREE.Group();
    const beaconObjects: {
      group: THREE.Group;
      beacon: IncidentBeacon;
      ringMesh: THREE.Mesh;
      outerRing: THREE.Mesh;
      wireframe: THREE.Mesh;
      light: THREE.PointLight;
    }[] = [];

    DEMO_BEACONS.forEach((b) => {
      const bObj = new THREE.Group();
      bObj.position.set(b.position[0], b.position[1], b.position[2]);

      const glowColor = CATEGORY_META[b.category].colorHex;

      // Inner crystal
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.34, 0),
        new THREE.MeshStandardMaterial({
          color: glowColor,
          emissive: glowColor,
          emissiveIntensity: 0.9,
          roughness: 0.15,
          metalness: 0.3,
        })
      );
      crystal.userData = { isBeacon: true, beaconData: b };
      bObj.add(crystal);

      // Outer wireframe cage
      const wireframe = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.48, 0),
        new THREE.MeshBasicMaterial({
          color: glowColor,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        })
      );
      wireframe.userData = { isBeacon: true, beaconData: b };
      bObj.add(wireframe);

      // Pulsing holographic rings
      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.48, 0.62, 28),
        new THREE.MeshBasicMaterial({
          color: glowColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      ringMesh.rotation.x = Math.PI / 2;
      bObj.add(ringMesh);

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.72, 0.8, 28),
        new THREE.MeshBasicMaterial({
          color: glowColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        })
      );
      outerRing.rotation.x = Math.PI / 2;
      bObj.add(outerRing);

      // Vertical laser line down to rooftop
      const laser = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8),
        new THREE.MeshBasicMaterial({
          color: glowColor,
          transparent: true,
          opacity: 0.65,
        })
      );
      laser.position.y = -0.75;
      bObj.add(laser);

      // Local rooftop glow light
      const light = new THREE.PointLight(glowColor, 2.2, 5.5);
      light.position.y = -0.2;
      bObj.add(light);

      beaconGroup.add(bObj);
      beaconObjects.push({ group: bObj, beacon: b, ringMesh, outerRing, wireframe, light });
    });

    scene.add(beaconGroup);

    // 9. Atmospheric Star / Telemetry Particle Field
    const particleCount = 120;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 28;
      pPos[i + 1] = Math.random() * 9 + 0.6;
      pPos[i + 2] = (Math.random() - 0.5) * 28;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0x34d399,
        size: 0.12,
        transparent: true,
        opacity: 0.45,
      })
    );
    scene.add(particles);

    // 10. Interactive Drag Orbit, Touch & Zoom Controls
    let isDragging = false;
    let pointerMoved = false;
    let prevX = 0;
    let prevY = 0;
    let cameraAngle = 0.75;
    let cameraElevation = 0.62;
    let cameraDistance = 23.5;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevX;
      const deltaY = e.clientY - prevY;
      if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
        pointerMoved = true;
        autoOrbitRef.current = false;
        setIsAutoOrbit(false);
      }
      cameraAngle -= deltaX * 0.007;
      cameraElevation = Math.max(0.25, Math.min(1.28, cameraElevation + deltaY * 0.005));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraDistance = Math.max(12, Math.min(34, cameraDistance + e.deltaY * 0.02));
    };

    // Raycaster for click inspections
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      if (pointerMoved) return;
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      for (const hit of intersects) {
        if (hit.object.userData?.isBeacon) {
          const b = hit.object.userData.beaconData as IncidentBeacon;
          setActiveBeacon(b);
          setSelectedBuilding(b.buildingName);
          return;
        }
        if (hit.object.userData?.buildingName) {
          const bName = hit.object.userData.buildingName as string;
          setSelectedBuilding(bName);
          const matchingBeacon = DEMO_BEACONS.find((b) => b.buildingName === bName);
          setActiveBeacon(matchingBeacon || null);
          return;
        }
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('click', onClick);

    resetCameraRef.current = () => {
      cameraAngle = 0.75;
      cameraElevation = 0.62;
      cameraDistance = 23.5;
      setSelectedBuilding(null);
      setActiveBeacon(null);
      setActiveCategory('all');
      setIsAutoOrbit(true);
    };

    zoomCameraRef.current = (delta: number) => {
      cameraDistance = Math.max(12, Math.min(34, cameraDistance + delta));
    };

    // 11. Animation Loop (using performance.now() to avoid deprecated THREE.Clock)
    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;

      if (autoOrbitRef.current && !isDragging && !selectedBuildingRef.current) {
        cameraAngle += 0.0018;
      }

      const targetX = Math.sin(cameraAngle) * Math.cos(cameraElevation) * cameraDistance;
      const targetY = Math.sin(cameraElevation) * cameraDistance;
      const targetZ = Math.cos(cameraAngle) * Math.cos(cameraElevation) * cameraDistance;

      camera.position.x += (targetX - camera.position.x) * 0.08;
      camera.position.y += (targetY - camera.position.y) * 0.08;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.lookAt(0, 1.1, 0);

      // Pulse shuttles along walkway spines
      pulseNodes.forEach((node) => {
        const travel = (((elapsedTime * node.speed + node.offset) % 24) - 12) * node.dir;
        if (node.axis === 'x') {
          node.mesh.position.x = 0;
          node.mesh.position.z = travel;
        } else {
          node.mesh.position.x = travel;
          node.mesh.position.z = 0;
        }
      });

      // Plaza ring rotation
      plazaRing.rotation.z = elapsedTime * 0.25;

      // Building selection highlight
      buildingVisuals.forEach((bv) => {
        const isSelected = selectedBuildingRef.current === bv.buildingName;
        const mat = bv.mesh.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isSelected ? 0.24 : bv.baseEmissive;
        const haloMat = bv.halo.material as THREE.MeshBasicMaterial;
        haloMat.opacity = isSelected ? 0.65 + Math.sin(elapsedTime * 4) * 0.2 : 0;
      });

      // Animate Beacons & Respect Category Filter
      const filterCat = activeCategoryRef.current;
      beaconObjects.forEach(({ group, beacon, ringMesh, outerRing, wireframe, light }, i) => {
        const isVisible = filterCat === 'all' || beacon.category === filterCat;
        group.visible = isVisible;
        if (!isVisible) {
          light.intensity = 0;
          return;
        }

        const isFocused = selectedBuildingRef.current === beacon.buildingName;
        light.intensity = isFocused ? 3.5 : 2.1;

        group.position.y = beacon.position[1] + Math.sin(elapsedTime * 2.5 + i) * 0.16;
        group.rotation.y = elapsedTime * 1.1 + i;
        wireframe.rotation.y = -elapsedTime * 1.6;

        const pulse = (Math.sin(elapsedTime * 3.5 + i) + 1) / 2;
        const scaleMult = isFocused ? 1.25 : 1;
        ringMesh.scale.set((1 + pulse * 0.45) * scaleMult, (1 + pulse * 0.45) * scaleMult, 1);
        (ringMesh.material as THREE.MeshBasicMaterial).opacity = 0.85 - pulse * 0.5;

        const outerPulse = (Math.sin(elapsedTime * 3.5 + i + 1.4) + 1) / 2;
        outerRing.scale.set((1 + outerPulse * 0.6) * scaleMult, (1 + outerPulse * 0.6) * scaleMult, 1);
        (outerRing.material as THREE.MeshBasicMaterial).opacity = 0.45 - outerPulse * 0.35;
      });

      particles.rotation.y = elapsedTime * 0.025;

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const filteredBeacons =
    activeCategory === 'all'
      ? DEMO_BEACONS
      : DEMO_BEACONS.filter((b) => b.category === activeCategory);

  const totalOpenTickets = filteredBeacons.reduce((sum, b) => sum + b.ticketCount, 0);

  if (!webGlSupported) {
    return (
      <div className="relative w-full min-h-[480px] bg-slate-950 text-white p-6 flex flex-col justify-between gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
            <Building2 className="w-4 h-4" />
            <span>2D FALLBACK • LIVE CAMPUS INCIDENTS</span>
          </div>
          <span className="text-xs font-mono text-slate-400">{totalOpenTickets} Active Incidents</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_BEACONS.map((b) => (
            <div key={b.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-300 font-bold">{b.priority}</span>
                <span className="text-slate-400">{b.ticketCount} ticket(s)</span>
              </div>
              <div className="text-sm font-bold text-white">{b.buildingName}</div>
              <div className="text-xs text-slate-400">{b.headline}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] sm:h-[560px] select-none overflow-hidden bg-[#09111E]">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating HUD Bar */}
      <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
        <div className="flex items-center gap-2.5 bg-slate-900/80 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/15 shadow-lg pointer-events-auto">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="font-mono text-[11px] font-bold text-white tracking-wider uppercase whitespace-nowrap">
            Digital Twin
          </span>
          <span className="text-slate-500">•</span>
          <span className="font-mono text-[11px] text-emerald-300 font-semibold whitespace-nowrap">
            {totalOpenTickets} Active Alerts
          </span>
        </div>

        {/* Camera & Orbit Controls */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsAutoOrbit((prev) => !prev)}
            title={isAutoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/15 hover:bg-slate-800 text-[11px] font-mono font-semibold text-slate-200 transition-colors shadow-lg cursor-pointer"
          >
            {isAutoOrbit ? <Pause className="w-3 h-3 text-emerald-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
            <span className="hidden sm:inline">{isAutoOrbit ? 'Orbiting' : 'Orbit'}</span>
          </button>

          <button
            type="button"
            onClick={() => zoomCameraRef.current(-3)}
            title="Zoom in"
            className="p-1.5 rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/15 hover:bg-slate-800 text-slate-200 transition-colors shadow-lg cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => zoomCameraRef.current(3)}
            title="Zoom out"
            className="p-1.5 rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/15 hover:bg-slate-800 text-slate-200 transition-colors shadow-lg cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => resetCameraRef.current()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/15 hover:bg-slate-800 text-[11px] font-mono font-semibold text-white transition-colors shadow-lg whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-emerald-400" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Bottom Interactive Category Filter Legend */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto z-10 bg-slate-900/80 backdrop-blur-xl p-2.5 sm:p-3 rounded-2xl border border-white/15 shadow-xl flex flex-col gap-2 pointer-events-auto">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Filter Holograms • Drag to Rotate • Click Building
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-white text-slate-900 border-white shadow-xs'
                : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
            }`}
          >
            All ({DEMO_BEACONS.length})
          </button>

          {(Object.keys(CATEGORY_META) as BeaconCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.icon;
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(isSelected ? 'all' : cat)}
                className={`flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-900 border-white shadow-xs'
                    : meta.pillClass
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                <Icon className="w-3 h-3" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Facility Telemetry Drawer */}
      {selectedBuilding && (
        <div className="absolute top-16 right-3.5 w-72 sm:w-80 bg-slate-900/92 backdrop-blur-xl rounded-2xl border border-emerald-400/30 p-4 shadow-2xl z-20 space-y-3 text-white">
          <div className="flex items-start justify-between pb-2.5 border-b border-white/10">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                Facility Telemetry
              </span>
              <h4 className="text-sm font-bold text-white leading-snug">
                {selectedBuilding}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedBuilding(null);
                setActiveBeacon(null);
              }}
              aria-label="Close inspector"
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {activeBeacon ? (
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2.5">
              <div className="flex items-center justify-between font-mono">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${
                    activeBeacon.priority === 'Urgent'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-400/35'
                      : activeBeacon.priority === 'High'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                  }`}
                >
                  <AlertTriangle className="w-3 h-3" />
                  {activeBeacon.priority}
                </span>
                <span className="text-[11px] text-slate-300 font-bold">
                  {activeBeacon.ticketCount} Open Ticket(s)
                </span>
              </div>
              <p className="text-slate-100 font-medium leading-snug">
                {activeBeacon.headline}
              </p>
              <div className="pt-1 flex items-center justify-between gap-2">
                <Link
                  href="/staff/dispatch"
                  className="font-mono text-[11px] font-bold text-emerald-300 hover:text-emerald-200 hover:underline flex items-center gap-1"
                >
                  <span>Smart Dispatch</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <Link
                  href="/student/report"
                  className="font-mono text-[11px] font-semibold text-slate-300 hover:text-white"
                >
                  Report Here →
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-300 font-mono leading-relaxed">
              All infrastructure nominal in this facility. Zero unresolved emergency incidents.
            </p>
          )}

          <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-1.5 border-t border-white/10">
            <span>STATUS: MONITORED</span>
            <span className="text-emerald-400 font-bold">SLA: 94.2%</span>
          </div>
        </div>
      )}
    </div>
  );
}
