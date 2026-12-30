
"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import * as THREE from "three";

const pressedKeys: Record<string, boolean> = {};

// Karakter görünümü
const TEN = "#c99274";
const SAC = "#1c120d";
const GOZ = "#4a2c17";
const SAKAL = true;

// Çarpışma kutuları: [x, z, yarı genişlik, yarı derinlik]
const ENGELLER = [
  [4, -2, 1.5, 1.5],
];

function carpiyor(x: number, z: number) {
  return ENGELLER.some(
    ([ex, ez, gx, gz]) =>
      Math.abs(x - ex) < gx + 0.4 &&
      Math.abs(z - ez) < gz + 0.4
  );
}

// Saç tutamları
const TUTAMLAR = Array.from({ length: 120 }, (_, i) => {
  const satir = Math.floor(i / 12);
  const sutun = i % 12;
  const oynama = Math.sin(i * 12.9898) * 0.04;
  const phi = -0.55 + satir * 0.135 + oynama;
  const lam = -0.8 + sutun * 0.145 + oynama;
  const r = 0.262 + (satir > 6 ? 0.025 : 0.008);

  return {
    position: [
      r * Math.sin(lam) * 0.93,
      r * Math.cos(lam) * Math.cos(phi) * 1.12,
      r * Math.cos(lam) * Math.sin(phi),
    ] as [number, number, number],
    rotation: [
      Math.PI / 2 + phi,
      0,
      -0.25,
    ] as [number, number, number],
  };
});

function Deri() {
  return <meshStandardMaterial color={TEN} roughness={0.65} />;
}

function Kafa() {
  return (
    <group>
      {/* Kafatası */}
      <mesh scale={[0.92, 1.12, 0.98]} castShadow>
        <sphereGeometry args={[0.25, 48, 48]} />
        <Deri />
      </mesh>

      {/* Çene ve sakal */}
      <mesh position={[0, -0.12, 0.045]} scale={[1, 0.7, 0.95]}>
        <sphereGeometry args={[0.17, 32, 32]} />
        <meshStandardMaterial
          color={SAKAL ? "#8a6655" : TEN}
          roughness={0.8}
        />
      </mesh>

      {/* Saç */}
      <mesh
        rotation={[-0.6, 0, 0]}
        scale={[0.93, 1.12, 1]}
        castShadow
      >
        <sphereGeometry
          args={[0.263, 48, 32, 0, Math.PI * 2, 0, 1.75]}
        />
        <meshStandardMaterial color={SAC} roughness={0.8} />
      </mesh>

      {TUTAMLAR.map((t, i) => (
        <mesh key={i} position={t.position} rotation={t.rotation}>
          <capsuleGeometry args={[0.017, 0.085, 4, 8]} />
          <meshStandardMaterial color={SAC} roughness={0.55} />
        </mesh>
      ))}

      {/* Gözler, kaşlar ve kulaklar */}
      {[-1, 1].map((y) => (
        <group key={y}>
          <mesh
            position={[y * 0.085, 0.015, 0.213]}
            scale={[1.25, 0.75, 1]}
          >
            <sphereGeometry args={[0.024, 24, 24]} />
            <meshStandardMaterial color="#e9e4df" roughness={0.3} />
          </mesh>

          {/* İris */}
          <mesh
            position={[y * 0.085, 0.015, 0.24]}
            scale={[1, 1, 0.4]}
          >
            <sphereGeometry args={[0.013, 20, 20]} />
            <meshStandardMaterial color={GOZ} roughness={0.2} />
          </mesh>

          {/* Göz bebeği */}
          <mesh position={[y * 0.085, 0.015, 0.247]}>
            <sphereGeometry args={[0.007, 12, 12]} />
            <meshBasicMaterial color="black" />
          </mesh>

          {/* Kirpik */}
          <mesh
            position={[y * 0.085, 0.037, 0.236]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <capsuleGeometry args={[0.005, 0.055, 4, 8]} />
            <meshStandardMaterial color="#3a241b" />
          </mesh>

          {/* Kaş */}
          <mesh
            position={[y * 0.088, 0.07, 0.235]}
            rotation={[0, y * 0.3, Math.PI / 2 + y * 0.08]}
          >
            <capsuleGeometry args={[0.009, 0.07, 4, 8]} />
            <meshStandardMaterial color={SAC} />
          </mesh>

          {/* Kulak */}
          <mesh
            position={[y * 0.232, -0.005, -0.01]}
            scale={[0.45, 1.25, 0.85]}
          >
            <sphereGeometry args={[0.05, 24, 24]} />
            <Deri />
          </mesh>
        </group>
      ))}

      {/* Burun */}
      <mesh position={[0, -0.025, 0.245]} rotation={[-0.3, 0, 0]}>
        <capsuleGeometry args={[0.018, 0.06, 8, 16]} />
        <Deri />
      </mesh>

      <mesh
        position={[0, -0.058, 0.25]}
        scale={[1.4, 0.8, 1]}
      >
        <sphereGeometry args={[0.024, 20, 20]} />
        <Deri />
      </mesh>

      {/* Dudak */}
      <mesh
        position={[0, -0.112, 0.222]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <capsuleGeometry args={[0.011, 0.06, 8, 12]} />
        <meshStandardMaterial color="#9c5a50" roughness={0.45} />
      </mesh>
    </group>
  );
}

function Player() {
  const player = useRef<THREE.Group>(null);

  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftKnee = useRef<THREE.Group>(null);
  const rightKnee = useRef<THREE.Group>(null);

  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftElbow = useRef<THREE.Group>(null);
  const rightElbow = useRef<THREE.Group>(null);

  const govde = useRef<THREE.Group>(null);

  const guc = useRef(0);
  const kosu = useRef(0);

  const { camera } = useThree();

  const yaw = useRef(0);
  const animationTime = useRef(0);
  const cameraFront = useRef(false);
  const dikeyHiz = useRef(0);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      pressedKeys[e.code] = true;

      if (e.code === "Space") e.preventDefault();

      if (e.code === "KeyC" && !e.repeat) {
        cameraFront.current = !cameraFront.current;
      }
    };

    const up = (e: KeyboardEvent) => {
      pressedKeys[e.code] = false;
    };

    const clear = () => {
      Object.keys(pressedKeys).forEach(
        (key) => (pressedKeys[key] = false)
      );
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useFrame((_, delta) => {
    if (!player.current) return;

    const p = player.current.position;
    const keys = pressedKeys;

    // A ve D ile karakteri döndür
    const turn =
      Number(!!keys.KeyD) - Number(!!keys.KeyA);

    yaw.current -= turn * 2.5 * delta;
    player.current.rotation.y = yaw.current;

    // W ileri, S geri
    const forward =
      Number(!!keys.KeyS) - Number(!!keys.KeyW);

    const running = !!(
      keys.ShiftLeft || keys.ShiftRight
    );

    const moving = forward !== 0;
    const speed = (running ? 5 : 2) * delta;

    if (moving) {
      const nx =
        p.x - Math.sin(yaw.current) * forward * speed;

      if (!carpiyor(nx, p.z)) p.x = nx;

      const nz =
        p.z - Math.cos(yaw.current) * forward * speed;

      if (!carpiyor(p.x, nz)) p.z = nz;
    }

    // Zıplama ve yer çekimi
    if (keys.Space && p.y === 0) {
      dikeyHiz.current = 6;
    }

    dikeyHiz.current -= 18 * delta;
    p.y = Math.max(0, p.y + dikeyHiz.current * delta);

    if (p.y === 0) {
      dikeyHiz.current = 0;
    }

    // Yürüme animasyonu
    const ileri = -forward;

    animationTime.current +=
      delta * (running ? 10.5 : 7.5) * ileri;

    const t = animationTime.current;

    guc.current = THREE.MathUtils.damp(
      guc.current,
      moving ? 1 : 0,
      8,
      delta
    );

    kosu.current = THREE.MathUtils.damp(
      kosu.current,
      moving && running ? 1 : 0,
      6,
      delta
    );

    const g = guc.current;
    const k = kosu.current;
    const havada = p.y > 0;

    const adim = THREE.MathUtils.lerp(0.45, 0.75, k) * g;

    const bacaklar = [
      [leftLeg, leftKnee, leftArm, leftElbow, 0],
      [rightLeg, rightKnee, rightArm, rightElbow, Math.PI],
    ] as const;

    for (const [leg, knee, arm, elbow, faz] of bacaklar) {
      if (
        !leg.current ||
        !knee.current ||
        !arm.current ||
        !elbow.current
      ) continue;

      const aci = Math.sin(t + faz) * adim;

      const savurma = Math.max(
        0,
        -Math.cos(t + faz) * (ileri || 1)
      );

      const diz =
        0.06 +
        g * savurma * THREE.MathUtils.lerp(1.1, 1.7, k);

      const kol = -aci * THREE.MathUtils.lerp(0.7, 1.1, k);

      const dirsek =
        -(0.18 + k * 1.2 + g * Math.max(0, -kol) * 0.6);

      const eklemler = [
        [leg.current, havada ? -0.5 : aci - k * 0.1],
        [knee.current, havada ? 0.9 : diz],
        [arm.current, havada ? -0.4 : kol],
        [elbow.current, havada ? -0.7 : dirsek],
      ] as const;

      for (const [eklem, hedef] of eklemler) {
        eklem.rotation.x = THREE.MathUtils.damp(
          eklem.rotation.x,
          hedef,
          18,
          delta
        );
      }
    }

    // Gövde hareketi
    if (govde.current) {
      govde.current.position.y =
        (Math.cos(2 * t) - 1) *
        THREE.MathUtils.lerp(0.025, 0.05, k) *
        g;

      govde.current.rotation.x =
        THREE.MathUtils.lerp(0.04, 0.18, k) * g * ileri;

      govde.current.rotation.y = Math.sin(t) * 0.07 * g;
      govde.current.rotation.z = Math.cos(t) * 0.02 * g;
    }

    // Kamera: normalde arkada, C ile önde
    const direction = cameraFront.current ? 1 : -1;
    const distance = 4.5;

    const targetCamera = new THREE.Vector3(
      p.x + Math.sin(yaw.current) * distance * direction,
      p.y + 2.1,
      p.z + Math.cos(yaw.current) * distance * direction
    );

    camera.position.lerp(
      targetCamera,
      1 - Math.exp(-5 * delta)
    );

    camera.lookAt(p.x, p.y + 1.1, p.z);
  });

  return (
    <group ref={player}>
      <group ref={govde}>
        {/* Boyun */}
        <mesh position={[0, 1.55, -0.005]} castShadow>
          <cylinderGeometry args={[0.06384, 0.07752, 0.13, 32]} />
          <Deri />
        </mesh>

        {/* Kafa */}
        <group position={[0, 1.7, 0]} scale={0.46}>
          <Kafa />
        </group>

        {/* Gövde */}
        <mesh
          position={[0, 1.25, 0]}
          scale={[1, 1, 0.7]}
          castShadow
        >
          <cylinderGeometry args={[0.2451, 0.1767, 0.4, 32]} />
          <meshStandardMaterial color="#2b2f36" roughness={0.8} />
        </mesh>

        <mesh
          position={[0, 1.45, 0]}
          scale={[1, 0.34, 0.7]}
          castShadow
        >
          <sphereGeometry args={[0.2451, 32, 24]} />
          <meshStandardMaterial color="#2b2f36" roughness={0.8} />
        </mesh>

        {/* Kalça */}
        <mesh
          position={[0, 1.01, 0]}
          scale={[1, 1, 0.76]}
          castShadow
        >
          <cylinderGeometry args={[0.179, 0.1881, 0.1, 32]} />
          <meshStandardMaterial color="#242b38" roughness={0.8} />
        </mesh>

        <mesh
          position={[0, 0.96, 0]}
          scale={[1, 0.5, 0.76]}
          castShadow
        >
          <sphereGeometry args={[0.1881, 32, 24]} />
          <meshStandardMaterial color="#242b38" roughness={0.8} />
        </mesh>

        {/* SOL KOL */}
        <group
          ref={leftArm}
          position={[-0.29, 1.45, 0]}
          rotation={[0, 0, -0.07]}
        >
          {/* Sol omuz: gövdeye yumuşak geçiş */}
          <mesh
            position={[0.025, -0.015, 0]}
            scale={[1.28, 0.92, 1.08]}
            castShadow
          >
            <sphereGeometry args={[0.095, 32, 24]} />
            <meshStandardMaterial color="#2b2f36" roughness={0.8} />
          </mesh>

          {/* Sol üst kol */}
          <mesh
            position={[0.035, -0.13, 0]}
            rotation={[0, 0, -0.06]}
            castShadow
          >
            <capsuleGeometry args={[0.067, 0.19, 8, 20]} />
            <meshStandardMaterial color="#2b2f36" roughness={0.8} />
          </mesh>

          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.059, 0.14, 8, 16]} />
            <Deri />
          </mesh>

          {/* Sol dirsek */}
          <group
            ref={leftElbow}
            position={[0, -0.31, 0]}
            rotation={[-0.18, 0, 0]}
          >
            <group position={[0, 0.04, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.05472, 0.0342, 0.27, 32]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.315, 0]} castShadow>
                <boxGeometry args={[0.045, 0.09, 0.11]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.383, 0.042]} castShadow>
                <capsuleGeometry args={[0.012, 0.057, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.389, 0.014]} castShadow>
                <capsuleGeometry args={[0.012, 0.071, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.387, -0.014]} castShadow>
                <capsuleGeometry args={[0.012, 0.067, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.379, -0.042]} castShadow>
                <capsuleGeometry args={[0.012, 0.048, 8, 16]} />
                <Deri />
              </mesh>

              <mesh
                position={[0, -0.32, 0.07]}
                rotation={[-0.5, 0, 0]}
                castShadow
              >
                <capsuleGeometry args={[0.016, 0.05, 8, 16]} />
                <Deri />
              </mesh>
            </group>
          </group>
        </group>

        {/* SAĞ KOL */}
        <group
          ref={rightArm}
          position={[0.29, 1.45, 0]}
          rotation={[0, 0, 0.07]}
        >
          {/* Sağ omuz: gövdeye yumuşak geçiş */}
          <mesh
            position={[-0.025, -0.015, 0]}
            scale={[1.28, 0.92, 1.08]}
            castShadow
          >
            <sphereGeometry args={[0.095, 32, 24]} />
            <meshStandardMaterial color="#2b2f36" roughness={0.8} />
          </mesh>

          {/* Sağ üst kol */}
          <mesh
            position={[-0.035, -0.13, 0]}
            rotation={[0, 0, 0.06]}
            castShadow
          >
            <capsuleGeometry args={[0.067, 0.19, 8, 20]} />
            <meshStandardMaterial color="#2b2f36" roughness={0.8} />
          </mesh>

          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.059, 0.14, 8, 16]} />
            <Deri />
          </mesh>

          {/* Sağ dirsek */}
          <group
            ref={rightElbow}
            position={[0, -0.31, 0]}
            rotation={[-0.18, 0, 0]}
          >
            <group position={[0, 0.04, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.05472, 0.0342, 0.27, 32]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.315, 0]} castShadow>
                <boxGeometry args={[0.045, 0.09, 0.11]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.383, 0.042]} castShadow>
                <capsuleGeometry args={[0.012, 0.057, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.389, 0.014]} castShadow>
                <capsuleGeometry args={[0.012, 0.071, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.387, -0.014]} castShadow>
                <capsuleGeometry args={[0.012, 0.067, 8, 16]} />
                <Deri />
              </mesh>

              <mesh position={[0, -0.379, -0.042]} castShadow>
                <capsuleGeometry args={[0.012, 0.048, 8, 16]} />
                <Deri />
              </mesh>

              <mesh
                position={[0, -0.32, 0.07]}
                rotation={[-0.5, 0, 0]}
                castShadow
              >
                <capsuleGeometry args={[0.016, 0.05, 8, 16]} />
                <Deri />
              </mesh>
            </group>
          </group>
        </group>

        {/* SOL BACAK */}
        <group ref={leftLeg} position={[-0.115, 0.95, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.1026, 0.0741, 0.45, 32]} />
            <meshStandardMaterial color="#242b38" roughness={0.8} />
          </mesh>

          <group ref={leftKnee} position={[0, -0.45, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.07524, 32, 24]} />
              <meshStandardMaterial color="#242b38" roughness={0.8} />
            </mesh>

            <mesh position={[0, -0.21, 0]} castShadow>
              <cylinderGeometry args={[0.07296, 0.05472, 0.42, 32]} />
              <meshStandardMaterial color="#242b38" roughness={0.8} />
            </mesh>

            <mesh
              position={[0, -0.45, 0.05]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[1, 1, 0.8]}
              castShadow
            >
              <capsuleGeometry args={[0.07316, 0.14, 8, 16]} />
              <meshStandardMaterial color="#e8e8e8" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* SAĞ BACAK */}
        <group ref={rightLeg} position={[0.115, 0.95, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.1026, 0.0741, 0.45, 32]} />
            <meshStandardMaterial color="#242b38" roughness={0.8} />
          </mesh>

          <group ref={rightKnee} position={[0, -0.45, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.07524, 32, 24]} />
              <meshStandardMaterial color="#242b38" roughness={0.8} />
            </mesh>

            <mesh position={[0, -0.21, 0]} castShadow>
              <cylinderGeometry args={[0.07296, 0.05472, 0.42, 32]} />
              <meshStandardMaterial color="#242b38" roughness={0.8} />
            </mesh>

            <mesh
              position={[0, -0.45, 0.05]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[1, 1, 0.8]}
              castShadow
            >
              <capsuleGeometry args={[0.07316, 0.14, 8, 16]} />
              <meshStandardMaterial color="#e8e8e8" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function Home() {
  return (
    <main style={{ width: "100%", height: "100vh" }}>
      <Canvas shadows camera={{ position: [0, 5, 10], fov: 60 }}>
        <color attach="background" args={["#87ceeb"]} />

        <ambientLight intensity={0.7} />

        <directionalLight
          position={[5, 10, 5]}
          intensity={2}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />

        {/* ZEMİN */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#397b35" />
        </mesh>

        {/* BİNA */}
        <mesh position={[4, 2, -2]}>
          <boxGeometry args={[3, 4, 3]} />
          <meshStandardMaterial color="#d18b52" />
        </mesh>

        <Player />
      </Canvas>
    </main>
  );
}

