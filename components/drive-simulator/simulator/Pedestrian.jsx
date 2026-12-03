// src/simulator/Pedestrian.jsx
//
// A simple, self-contained pedestrian built entirely from primitive
// Three.js shapes (no .glb download needed). Walks back and forth along
// one axis (matching a crosswalk), pausing briefly at each curb before
// crossing again, with a basic arm/leg swing animation.
import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { registerPedestrianPosition, unregisterPedestrian } from "./gameplay/pedestrianTracker";

const SKIN_TONES = ["#c68863", "#8d5524", "#e8b48c", "#f1c27d"];
const SHIRT_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#f59e0b", "#7c3aed", "#0891b2"];
const PANTS_COLORS = ["#1f2937", "#374151", "#111827", "#4b5563"];

let autoIdCounter = 0;

export default function Pedestrian({
  id,                  // unique id used to report this pedestrian's live position
  // for collision/violation checks (see gameplay/pedestrianLogic.js).
  // Auto-generated if not passed, so this stays optional everywhere.
  axis = "x",         // "x" = walks along X (crossing a road that runs along Z), "z" = walks along Z
  fixedCoord = 0,      // the coordinate on the OTHER axis (stays constant while crossing)
  start = -6,
  loopStart = -6,
  loopEnd = 6,
  speed = 1.4,         // walking speed, units/sec (~4-5 km/h realistic pace)
  pauseSeconds = 4,    // how long to wait at each curb (side of the road) before crossing again
  skinIndex = 0,
  shirtIndex = 0,
  pantsIndex = 0,
  scale = 2,           // 3D human size multiplier (2x the original model scale)
}) {
  const pedId = useRef(id || `ped-auto-${++autoIdCounter}`).current;

  // Stop reporting this pedestrian's position once it unmounts (e.g. leaving the scene).
  useEffect(() => {
    return () => unregisterPedestrian(pedId);
  }, [pedId]);
  const groupRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const pos = useRef(start);
  const dir = useRef(1);
  const pauseTimer = useRef(0);
  const walkClock = useRef(0);

  const skin = SKIN_TONES[skinIndex % SKIN_TONES.length];
  const shirt = SHIRT_COLORS[shirtIndex % SHIRT_COLORS.length];
  const pants = PANTS_COLORS[pantsIndex % PANTS_COLORS.length];

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Pause at the curb before crossing again
    if (pauseTimer.current > 0) {
      pauseTimer.current -= delta;
    } else {
      pos.current += speed * dir.current * delta;
      walkClock.current += delta;

      if (dir.current > 0 && pos.current >= loopEnd) {
        pos.current = loopEnd;
        dir.current = -1;
        pauseTimer.current = pauseSeconds;
      } else if (dir.current < 0 && pos.current <= loopStart) {
        pos.current = loopStart;
        dir.current = 1;
        pauseTimer.current = pauseSeconds;
      }
    }

    const currentX = axis === "x" ? pos.current : fixedCoord;
    const currentZ = axis === "x" ? fixedCoord : pos.current;

    // Report this pedestrian's live world position so the gameplay rule
    // engine (pedestrianLogic.js) can detect the car hitting it.
    registerPedestrianPosition(pedId, currentX, currentZ);

    // Distance-based culling, same pattern as OtherVehicle
    const camPos = state.camera.position;
    const dx = currentX - camPos.x;
    const dz = currentZ - camPos.z;
    const distSq = dx * dx + dz * dz;
    if (distSq > 300 * 300) {
      if (groupRef.current.visible) groupRef.current.visible = false;
      return;
    } else {
      if (!groupRef.current.visible) groupRef.current.visible = true;
    }

    groupRef.current.position.set(currentX, 0, currentZ);

    // Face the direction of travel
    const facing = axis === "x" ? (dir.current > 0 ? Math.PI / 2 : -Math.PI / 2) : dir.current > 0 ? 0 : Math.PI;
    groupRef.current.rotation.y = facing;

    // Walk-cycle animation (only while actually moving, not while paused)
    const isWalking = pauseTimer.current <= 0;
    const swing = isWalking ? Math.sin(walkClock.current * 8) * 0.55 : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing;

    // Slight up-down bob while walking
    const bob = isWalking ? Math.abs(Math.sin(walkClock.current * 8)) * 0.05 : 0;
    groupRef.current.position.y = bob;
  });

  return (
    <group ref={groupRef} scale={scale}>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color={skin} roughness={0.8} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.5, 8]} />
        <meshStandardMaterial color={shirt} roughness={0.7} />
      </mesh>

      {/* Hips */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.13, 0.14, 8]} />
        <meshStandardMaterial color={pants} roughness={0.7} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[0.2, 1.35, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.08, 0.42, 0.08]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[-0.2, 1.35, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.08, 0.42, 0.08]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>
      </group>

      {/* Left Leg */}
      <group ref={leftLegRef} position={[0.08, 0.85, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial color={pants} roughness={0.7} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[-0.08, 0.85, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial color={pants} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}
