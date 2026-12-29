"use client";

// Review page for the avatar alone (not linked anywhere): the book's lights and tone mapping, a paper floor, and two
// references at world scale: a doorway 2.1 high and a chair with a 0.48 seat. ?view=front|threeq|side|full|back|scale|compare|compare3q|compareClose and
// ?act=idle|wave choose the shot.

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Bartender } from "../worlds/tequila";
import { Avatar, idle, wave, type Action, type Outfit } from "./avatar";

/** The rest pose, held: square to the camera, for the turnaround views. */
const still: Action = () => ({ ...idle(0), blink: false });

const VIEWS: Record<string, { pos: [number, number, number]; look: [number, number, number]; fov: number }> = {
  front: { pos: [0, 1.6, 1.3], look: [0, 1.55, 0], fov: 26 },
  threeq: { pos: [0.9, 1.65, 1.05], look: [0, 1.52, 0], fov: 28 },
  side: { pos: [1.4, 1.55, 0], look: [0, 1.5, 0], fov: 28 },
  full: { pos: [1.2, 1.4, 4.2], look: [0, 0.9, 0], fov: 30 },
  back: { pos: [-0.6, 1.7, -1.4], look: [0, 1.5, 0], fov: 28 },
  scale: { pos: [2.4, 3.2, 7.5], look: [0.6, 1.0, 0], fov: 30 },
  // beside the Tequila bartender, at the same scale he has in his world (1.3 × his 1.46-tall card ≈ 1.9)
  compare: { pos: [0.25, 1.25, 4.6], look: [0.25, 0.95, 0], fov: 30 },
  compare3q: { pos: [1.9, 1.35, 3.9], look: [0.25, 0.98, 0], fov: 30 },
  compareClose: { pos: [0.1, 1.5, 2.2], look: [0.1, 1.3, 0], fov: 38 },
};

export default function Lab({ view, act, outfit }: { view: string; act: string; outfit: string }) {
  const v = VIEWS[view] ?? VIEWS.full;
  return (
    <div style={{ position: "fixed", inset: 0, background: "#CFC5B5" }}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={2}
        camera={{ fov: v.fov, near: 0.05, far: 100, position: v.pos }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          camera.lookAt(...v.look);
        }}
      >
        <color attach="background" args={["#CFC5B5"]} />
        <hemisphereLight args={["#D3C6DE", "#B8946C", 1.25]} />
        <directionalLight color="#FFE6C4" intensity={2.5} position={[-6, 8, 4]} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.012}>
          <orthographicCamera attach="shadow-camera" args={[-4, 4, 4, -4, 0.1, 30]} />
        </directionalLight>
        <directionalLight color="#FFF3E2" intensity={0.55} position={[2, 6, 12]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshLambertMaterial color="#E9E0D2" />
        </mesh>
        <group position={[view.startsWith("compare") ? -0.3 : 0, 0, 0]}>
          <Avatar height={1.8} outfit={outfit as Outfit} action={act === "wave" ? wave : act === "still" ? still : idle} />
        </group>
        {view.startsWith("compare") && (
          <group position={[0.85, 0, 0]} scale={1.3}>
            <Bartender />
          </group>
        )}
        {view === "scale" && (
          <>
            {/* a doorway, 2.1 high and 0.9 wide */}
            <group position={[1.6, 0, -0.4]}>
              <mesh position={[0, 1.05, 0]} castShadow>
                <boxGeometry args={[0.9, 2.1, 0.05]} />
                <meshLambertMaterial color="#8C6A4E" />
              </mesh>
              <mesh position={[0, 1.05, 0.03]}>
                <boxGeometry args={[0.76, 1.98, 0.01]} />
                <meshLambertMaterial color="#5E4634" />
              </mesh>
            </group>
            {/* a chair, seat at 0.48 */}
            <group position={[-0.9, 0, 0.2]}>
              <mesh position={[0, 0.46, 0]} castShadow>
                <boxGeometry args={[0.45, 0.04, 0.45]} />
                <meshLambertMaterial color="#B07A4E" />
              </mesh>
              <mesh position={[0, 0.7, -0.21]} castShadow>
                <boxGeometry args={[0.45, 0.5, 0.04]} />
                <meshLambertMaterial color="#B07A4E" />
              </mesh>
              {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 0.22, z]} castShadow>
                  <boxGeometry args={[0.04, 0.44, 0.04]} />
                  <meshLambertMaterial color="#8C5E3A" />
                </mesh>
              ))}
            </group>
          </>
        )}
      </Canvas>
    </div>
  );
}
