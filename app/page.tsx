
"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const pressedKeys: Record<string, boolean> = {};

const TEN = "#c99274";
const SAC = "#1c120d";
const GOZ = "#4a2c17";
const SAKAL = true;

type V3 = [number, number, number];

const TUTAMLAR = Array.from({ length: 120 }, (_, i) => {
  const satir = Math.floor(i / 12);
  const oynama = Math.sin(i * 12.9898) * 0.04;
  const phi = -0.55 + satir * 0.135 + oynama;
  const lam = -0.8 + (i % 12) * 0.145 + oynama;
  const r = 0.262 + (satir > 6 ? 0.025 : 0.008);

  return {
    position: [
      r * Math.sin(lam) * 0.93,
      r * Math.cos(lam) * Math.cos(phi) * 1.12,
      r * Math.cos(lam) * Math.sin(phi),
    ] as V3,
    rotation: [Math.PI / 2 + phi, 0, -0.25] as V3,
  };
});

const PLATFORMS = [
  { x: 0, z: 0, y: 0, w: 16, d: 9, color: "#4f9b50" },
  { x: 0, z: -9, y: 1.3, w: 4.5, d: 4.5, color: "#68ad58" },
  { x: 4, z: -15, y: 2.5, w: 4, d: 4, color: "#d6a84f" },
  { x: 8, z: -21, y: 3.7, w: 4, d: 4, color: "#68ad58" },
  { x: 4, z: -27, y: 4.9, w: 4.5, d: 4.5, color: "#4f9b50" },
  { x: -2, z: -33, y: 6.1, w: 4, d: 4, color: "#d6a84f" },
  { x: -7, z: -39, y: 7.3, w: 5, d: 5, color: "#68ad58" },

  ...Array.from({ length: 60 }, (_, k) => {
    const i = k + 1;
    const son = i === 60;
    const boy = son ? 7 : 3.8 - 1.2 * (i / 60);

    return {
      x: -5 * Math.cos(i * 0.6),
      z: -39 - 6 * i,
      y: 7.3 + 1.8 * Math.sin(i * 0.7),
      w: boy,
      d: boy,
      color: ["#4f9b50", "#d6a84f", "#68ad58"][i % 3],
    };
  }),
];

const TOPLAR = PLATFORMS.map((q, i) => ({ q, i })).filter(
  ({ i }) => i > 7 && i % 3 === 0 && i < PLATFORMS.length - 1
);

const topX = (q: { x: number; w: number }, i: number, t: number) =>
  q.x + Math.sin(t * (1.6 + i / 40) + i) * (q.w / 2);

function Top({ q, i }: { q: (typeof PLATFORMS)[number]; i: number }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.x = topX(q, i, clock.elapsedTime);
    }
  });

  return (
    <mesh ref={ref} position={[q.x, q.y + 0.45, q.z]} castShadow>
      <sphereGeometry args={[0.45, 24, 24]} />
      <meshStandardMaterial color="#d7263d" roughness={0.35} />
    </mesh>
  );
}

const ENGELLER = [
  [-5.6, 0.5, 1.6, 1.4],
  [5.8, 2.2, 0.25, 0.25],
  [6.4, -2.4, 0.25, 0.25],
  [3.6, -3.2, 0.25, 0.25],
];

const ALTINLAR = PLATFORMS.slice(1).map(
  (p) => new THREE.Vector3(p.x, p.y + 1, p.z)
);

const SON = PLATFORMS[PLATFORMS.length - 1];

const GOK = ["#91c9ed", "#f3a77c", "#3b3f72"].map(
  (c) => new THREE.Color(c)
);

function Gokyuzu() {
  useFrame(({ camera, scene }) => {
    const o = THREE.MathUtils.clamp(-camera.position.z / 400, 0, 1) * 2;
    const i = Math.min(Math.floor(o), 1);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerpColors(GOK[i], GOK[i + 1], o - i);
      scene.fog?.color.copy(scene.background);
    }
  });

  return null;
}

function Manzara() {
  return (
    <group>
      {Array.from({ length: 24 }, (_, i) => {
        const taraf = i % 2 ? 1 : -1;
        const z = 10 - i * 18;
        const boy = 14 + ((i * 7) % 11);

        return (
          <group key={i}>
            <mesh position={[taraf * (34 + (i % 5) * 3), boy / 2 - 5, z]}>
              <coneGeometry args={[boy * 0.7, boy, 6]} />
              <meshStandardMaterial color="#4d6a73" flatShading />
            </mesh>

            <group position={[-taraf * (14 + (i % 4) * 4), 14 + (i % 3) * 3, z]}>
              {[-1.6, 0, 1.6].map((x) => (
                <mesh key={x} position={[x, x ? 0 : 0.5, 0]}>
                  <sphereGeometry args={[x ? 1.2 : 1.7, 12, 12]} />
                  <meshStandardMaterial color="white" />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </group>
  );
}

function Mat({ c, r = 0.75 }: { c: string; r?: number }) {
  return <meshStandardMaterial color={c} roughness={r} />;
}

function Kutu({ p, s, c }: { p: V3; s: V3; c: string }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <Mat c={c} />
    </mesh>
  );
}

function Kapsul({ p, a, c }: { p: V3; a: [number, number]; c: string }) {
  return (
    <mesh position={p} castShadow>
      <capsuleGeometry args={[a[0], a[1], 6, 12]} />
      <Mat c={c} />
    </mesh>
  );
}

function Kafa() {
  return (
    <group>
      <mesh scale={[0.92, 1.12, 0.98]} castShadow>
        <sphereGeometry args={[0.25, 48, 48]} />
        <Mat c={TEN} r={0.65} />
      </mesh>

      <mesh position={[0, -0.12, 0.045]} scale={[1, 0.7, 0.95]}>
        <sphereGeometry args={[0.17, 32, 32]} />
        <Mat c={SAKAL ? "#8a6655" : TEN} r={0.8} />
      </mesh>

      <mesh rotation={[-0.6, 0, 0]} scale={[0.93, 1.12, 1]} castShadow>
        <sphereGeometry args={[0.263, 48, 32, 0, Math.PI * 2, 0, 1.75]} />
        <Mat c={SAC} r={0.8} />
      </mesh>

      {TUTAMLAR.map((t, i) => (
        <mesh key={i} position={t.position} rotation={t.rotation}>
          <capsuleGeometry args={[0.017, 0.085, 4, 8]} />
          <Mat c={SAC} r={0.55} />
        </mesh>
      ))}

      {[-1, 1].map((y) => (
        <group key={y}>
          <mesh position={[y * 0.085, 0.015, 0.213]} scale={[1.25, 0.75, 1]}>
            <sphereGeometry args={[0.024, 24, 24]} />
            <Mat c="#e9e4df" r={0.3} />
          </mesh>

          <mesh position={[y * 0.085, 0.015, 0.24]} scale={[1, 1, 0.4]}>
            <sphereGeometry args={[0.013, 20, 20]} />
            <Mat c={GOZ} r={0.2} />
          </mesh>

          <mesh position={[y * 0.085, 0.015, 0.247]}>
            <sphereGeometry args={[0.007, 12, 12]} />
            <meshBasicMaterial color="black" />
          </mesh>

          <mesh position={[y * 0.085, 0.037, 0.236]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.005, 0.055, 4, 8]} />
            <Mat c="#3a241b" />
          </mesh>

          <mesh
            position={[y * 0.088, 0.07, 0.235]}
            rotation={[0, y * 0.3, Math.PI / 2 + y * 0.08]}
          >
            <capsuleGeometry args={[0.009, 0.07, 4, 8]} />
            <Mat c={SAC} />
          </mesh>

          <mesh position={[y * 0.232, -0.005, -0.01]} scale={[0.45, 1.25, 0.85]}>
            <sphereGeometry args={[0.05, 24, 24]} />
            <Mat c={TEN} r={0.65} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.025, 0.245]} rotation={[-0.3, 0, 0]}>
        <capsuleGeometry args={[0.018, 0.06, 8, 16]} />
        <Mat c={TEN} r={0.65} />
      </mesh>

      <mesh position={[0, -0.058, 0.25]} scale={[1.4, 0.8, 1]}>
        <sphereGeometry args={[0.024, 20, 20]} />
        <Mat c={TEN} r={0.65} />
      </mesh>

      <mesh position={[0, -0.112, 0.222]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.011, 0.06, 8, 12]} />
        <Mat c="#9c5a50" r={0.45} />
      </mesh>
    </group>
  );
}

function Tabela({ p, yazi }: { p: V3; yazi: string }) {
  const doku = useMemo(() => {
    const tuval = document.createElement("canvas");
    tuval.width = 1024;
    tuval.height = 256;

    const c = tuval.getContext("2d")!;
    c.fillStyle = "#14213d";
    c.fillRect(0, 0, 1024, 256);
    c.fillStyle = "#ffd23f";
    c.font = "bold 110px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(yazi, 512, 128, 960);

    const t = new THREE.CanvasTexture(tuval);
    t.colorSpace = THREE.SRGBColorSpace;

    return t;
  }, [yazi]);

  return (
    <group position={p}>
      <mesh position={[0, 3.4, 0]}>
        <planeGeometry args={[4.8, 1.2]} />
        <meshBasicMaterial map={doku} />
      </mesh>

      <Kutu p={[-2.5, 2, 0]} s={[0.15, 4, 0.15]} c="#6b4a2f" />
      <Kutu p={[2.5, 2, 0]} s={[0.15, 4, 0.15]} c="#6b4a2f" />
    </group>
  );
}

function Gunes() {
  const isik = useRef<THREE.DirectionalLight>(null);

  useFrame(({ camera, scene }) => {
    const l = isik.current;
    if (!l) return;

    if (!l.target.parent) scene.add(l.target);

    l.position.set(12, 30, camera.position.z);
    l.target.position.set(0, 0, camera.position.z - 8);
  });

  return (
    <directionalLight
      ref={isik}
      intensity={2.2}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-30}
      shadow-camera-right={30}
      shadow-camera-top={30}
      shadow-camera-bottom={-30}
      shadow-camera-far={90}
    />
  );
}

function Platforms({ checkpointIndex }: { checkpointIndex: number }) {
  return (
    <group>
      {PLATFORMS.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <Kutu
            p={[0, p.y - 0.35, 0]}
            s={[p.w, 0.7, p.d]}
            c={p.color}
          />

          <mesh position={[0, p.y - 0.02, 0]} receiveShadow>
            <boxGeometry args={[p.w * 0.96, 0.05, p.d * 0.96]} />
            <Mat c={checkpointIndex === i ? "#27bfff" : "#91d36b"} />
          </mesh>

          {p.y > 0 && (
            <Kutu
              p={[0, (p.y - 5.7) / 2, 0]}
              s={[p.w * 0.65, p.y + 4.3, p.d * 0.65]}
              c="#536b42"
            />
          )}
        </group>
      ))}

      <mesh
        position={[0, -5, -200]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 900]} />
        <Mat c="#233c59" r={1} />
      </mesh>
    </group>
  );
}

function Agac({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.6, 10]} />
        <Mat c="#6b4a2f" />
      </mesh>

      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 1.8 + i * 0.6, 0]} castShadow>
          <coneGeometry args={[1.1 - i * 0.25, 1.2, 10]} />
          <Mat c="#2f6b3a" />
        </mesh>
      ))}
    </group>
  );
}

function Bina() {
  return (
    <group position={[-5.6, 0, 0.5]}>
      <Kutu p={[0, 1.5, 0]} s={[3.2, 3, 2.8]} c="#d9cdb8" />

      <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.4, 1.2, 4]} />
        <Mat c="#9b4a3c" />
      </mesh>

      <Kutu p={[0, 1.05, 1.41]} s={[0.9, 2.1, 0.04]} c="#5a3b28" />
      <Kutu p={[-1.05, 1.9, 1.41]} s={[0.7, 0.7, 0.04]} c="#5d86a8" />
      <Kutu p={[1.05, 1.9, 1.41]} s={[0.7, 0.7, 0.04]} c="#5d86a8" />
    </group>
  );
}

function Altin({ konum }: { konum: THREE.Vector3 }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 2.5;
  });

  return (
    <group ref={ref} position={konum}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.08, 24]} />
        <meshStandardMaterial
          color="#ffd23f"
          metalness={0.4}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

type PlayerProps = {
  alinan: number[];
  altinAl: (i: number) => void;
  canKaybet: () => void;
  indi: (i: number) => void;
  checkpointAl: (i: number) => void;
};

function Player({
  alinan,
  altinAl,
  canKaybet,
  indi,
  checkpointAl,
}: PlayerProps) {
  const player = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);

  const { camera } = useThree();

  const verticalSpeed = useRef(0);
  const yaw = useRef(Math.PI);
  const grounded = useRef(true);
  const elapsed = useRef(0);
  const kayit = useRef(new THREE.Vector3(0, 0, 0));
  const altinSerisi = useRef(0);
  const kameraYaw = useRef(Math.PI);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      pressedKeys[e.code] = true;

      if (e.code === "Space" || e.code.startsWith("Arrow")) {
        e.preventDefault();
      }
    };

    const up = (e: KeyboardEvent) => {
      pressedKeys[e.code] = false;
    };

    const clear = () => {
      Object.keys(pressedKeys).forEach((k) => {
        pressedKeys[k] = false;
      });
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

  useFrame(({ clock }, delta) => {
    if (!player.current) return;

    const dt = Math.min(delta, 0.035);
    const p = player.current.position;
    const onceki = p.clone();

    const forward =
      Number(!!pressedKeys.KeyW || !!pressedKeys.ArrowUp) -
      Number(!!pressedKeys.KeyS || !!pressedKeys.ArrowDown);

    const side =
      Number(!!pressedKeys.KeyD || !!pressedKeys.ArrowRight) -
      Number(!!pressedKeys.KeyA || !!pressedKeys.ArrowLeft);

    const moving = forward !== 0;
    const running = !!(
      pressedKeys.ShiftLeft || pressedKeys.ShiftRight
    );

    const speed = running ? 8 : 5.2;

    // A/D karakteri döndürür, W/S ileri geri yürütür
    yaw.current -= side * 2.4 * dt;
    p.x += Math.sin(yaw.current) * forward * speed * dt;
    p.z += Math.cos(yaw.current) * forward * speed * dt;
    player.current.rotation.y = yaw.current;

    // Duvar ve engel çarpışması
    const carpiyor = (x: number, z: number) =>
      PLATFORMS.some(
        (q) =>
          onceki.y < q.y - 0.05 &&
          Math.abs(x - q.x) < q.w / 2 + 0.2 &&
          Math.abs(z - q.z) < q.d / 2 + 0.2
      ) ||
      (onceki.y < 3 &&
        onceki.y > -1 &&
        ENGELLER.some(
          ([ex, ez, w, d]) =>
            Math.abs(x - ex) < w + 0.25 &&
            Math.abs(z - ez) < d + 0.25
        ));

    if (carpiyor(p.x, onceki.z)) p.x = onceki.x;
    if (carpiyor(p.x, p.z)) p.z = onceki.z;

    // Zıplama ve yerçekimi
    if (pressedKeys.Space && grounded.current) {
      verticalSpeed.current = 10.5;
    }

    grounded.current = false;
    verticalSpeed.current -= 25 * dt;
    p.y += verticalSpeed.current * dt;

    // Platformlara iniş
    for (const [i, q] of PLATFORMS.entries()) {
      if (
        Math.abs(p.x - q.x) <= q.w / 2 + 0.1 &&
        Math.abs(p.z - q.z) <= q.d / 2 + 0.1 &&
        verticalSpeed.current <= 0 &&
        onceki.y >= q.y &&
        p.y <= q.y
      ) {
        p.y = q.y;
        verticalSpeed.current = 0;
        grounded.current = true;
        indi(i);
        break;
      }
    }

    // Her 4 altın toplandığında checkpoint oluştur
    ALTINLAR.forEach((a, i) => {
      const uzaklik = Math.hypot(
        p.x - a.x,
        p.y + 1 - a.y,
        p.z - a.z
      );

      if (!alinan.includes(i) && uzaklik < 0.9) {
        altinAl(i);
        altinSerisi.current += 1;

        if (altinSerisi.current >= 4) {
          const platform = PLATFORMS[i + 1];

          kayit.current.set(
            platform.x,
            platform.y,
            platform.z
          );

          checkpointAl(i + 1);
          altinSerisi.current = 0;
        }
      }
    });

    // Topa çarpınca ya da düşünce kayıt noktasına dön
    const carpti = TOPLAR.some(
      ({ q, i }) =>
        Math.hypot(
          p.x - topX(q, i, clock.elapsedTime),
          p.z - q.z
        ) < 0.7 &&
        p.y < q.y + 0.8 &&
        p.y > q.y - 1
    );

    if (carpti || p.y < -4.5) {
      p.copy(kayit.current);
      verticalSpeed.current = 0;
      yaw.current = Math.PI;
      kameraYaw.current = Math.PI;
      altinSerisi.current = 0;
      canKaybet();
    }

    // Yürüme animasyonu
    elapsed.current += dt * (moving ? (running ? 13 : 9) : 0);

    const swing =
      moving && grounded.current
        ? Math.sin(elapsed.current) * 0.65
        : 0;

    const uzuvlar = [
      [leftLeg, swing],
      [rightLeg, -swing],
      [leftArm, -swing * 0.7],
      [rightArm, swing * 0.7],
    ] as const;

    for (const [ref, hedef] of uzuvlar) {
      if (ref.current) {
        ref.current.rotation.x = THREE.MathUtils.damp(
          ref.current.rotation.x,
          hedef,
          12,
          dt
        );
      }
    }

    // Kamera karakterin arkasını takip eder
    kameraYaw.current = THREE.MathUtils.damp(
      kameraYaw.current,
      yaw.current,
      3,
      dt
    );

    camera.position.lerp(
      new THREE.Vector3(
        p.x - Math.sin(kameraYaw.current) * 8,
        p.y + 4.5,
        p.z - Math.cos(kameraYaw.current) * 8
      ),
      1 - Math.exp(-6 * dt)
    );

    camera.lookAt(p.x, p.y + 1.2, p.z);
  });

  return (
    <group ref={player} rotation={[0, Math.PI, 0]}>
      <group position={[0, 1.7, 0]} scale={0.46}>
        <Kafa />
      </group>

      <Kapsul p={[0, 1.53, 0]} a={[0.065, 0.06]} c={TEN} />

      <mesh position={[0, 1.26, 0]} scale={[1, 1, 0.7]} castShadow>
        <cylinderGeometry args={[0.245, 0.177, 0.42, 32]} />
        <Mat c="#2b2f36" />
      </mesh>

      <mesh position={[0, 1.45, 0]} scale={[1, 0.34, 0.7]} castShadow>
        <sphereGeometry args={[0.245, 32, 24]} />
        <Mat c="#2b2f36" />
      </mesh>

      <Kutu p={[0, 0.99, 0]} s={[0.34, 0.16, 0.23]} c="#242b38" />

      {[leftArm, rightArm].map((ref, i) => (
        <group
          key={i}
          ref={ref}
          position={[i ? 0.3 : -0.3, 1.42, 0]}
        >
          <Kapsul p={[0, -0.29, 0]} a={[0.065, 0.5]} c="#2b2f36" />
        </group>
      ))}

      {[leftLeg, rightLeg].map((ref, i) => (
        <group
          key={i}
          ref={ref}
          position={[i ? 0.115 : -0.115, 0.95, 0]}
        >
          <Kapsul p={[0, -0.44, 0]} a={[0.088, 0.7]} c="#242b38" />
          <Kutu p={[0, -0.89, 0.07]} s={[0.16, 0.12, 0.3]} c="#e8e8e8" />
        </group>
      ))}
    </group>
  );
}

const PANEL = {
  position: "fixed",
  left: 16,
  padding: "10px 14px",
  borderRadius: 9,
  background: "rgba(0,0,0,0.62)",
  color: "white",
  font: "14px Arial, sans-serif",
  pointerEvents: "none",
} as const;

export default function Home() {
  const [alinan, setAlinan] = useState<number[]>([]);
  const [tur, setTur] = useState(0);
  const [can, setCan] = useState(5);
  const [sure, setSure] = useState(0);
  const [isim, setIsim] = useState("");
  const [oyuncu, setOyuncu] = useState("");

  const bitti = alinan.includes(ALTINLAR.length - 1);

  const [ilerleme, setIlerleme] = useState(0);
  const [checkpointIndex, setCheckpointIndex] = useState(0);

  const [rekor, setRekor] = useState<{
    isim: string;
    sure: number;
  } | null>(null);

  useEffect(() => {
    try {
      setRekor(JSON.parse(localStorage.getItem("faik-rekor") ?? "null"));
    } catch {}
  }, []);

  // Oyun bitince rekoru kaydet
  useEffect(() => {
    if (!bitti) return;

    if (!rekor || sure < rekor.sure) {
      const yeni = { isim: oyuncu, sure };
      setRekor(yeni);

      try {
        localStorage.setItem("faik-rekor", JSON.stringify(yeni));
      } catch {}
    }
  }, [bitti]);

  const bastan = () => {
    setIlerleme(0);
    setAlinan([]);
    setCan(5);
    setSure(0);
    setCheckpointIndex(0);
    setTur((t) => t + 1);
  };

  useEffect(() => {
    if (bitti || !oyuncu) return;

    const id = setInterval(() => {
      setSure((v) => v + 1);
    }, 1000);

    return () => clearInterval(id);
  }, [bitti, tur, oyuncu]);

  useEffect(() => {
    if (can <= 0) bastan();
  }, [can]);

  const altinAl = (i: number) => {
    setAlinan((eski) =>
      eski.includes(i) ? eski : [...eski, i]
    );
  };

  useEffect(() => {
    const yenile = (e: KeyboardEvent) => {
      if (e.code === "KeyR" && oyuncu) bastan();
    };

    window.addEventListener("keydown", yenile);

    return () => {
      window.removeEventListener("keydown", yenile);
    };
  }, [oyuncu]);

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        background: "#91c9ed",
      }}
    >
      <Canvas
        shadows
        camera={{
          position: [0, 4.5, 8],
          fov: 55,
          near: 0.1,
          far: 300,
        }}
      >
        <color attach="background" args={["#91c9ed"]} />
        <fog attach="fog" args={["#91c9ed", 35, 110]} />

        <ambientLight intensity={1.15} />
        <Gunes />
        <hemisphereLight args={["#d8efff", "#526b45", 0.7]} />

        <Gokyuzu />
        <Manzara />

        <Platforms checkpointIndex={checkpointIndex} />

        <Bina />

        <Tabela p={[0, 0, -4.3]} yazi="FAİK'İN OYUNU" />

        <Tabela
          p={[SON.x, SON.y, SON.z - 3]}
          yazi="YAPAN: FAİK"
        />

        <Agac x={5.8} z={2.2} />
        <Agac x={6.4} z={-2.4} />
        <Agac x={3.6} z={-3.2} />

        {ALTINLAR.map((a, i) =>
          alinan.includes(i) ? null : (
            <Altin key={i} konum={a} />
          )
        )}

        {TOPLAR.map(({ q, i }) => (
          <Top key={i} q={q} i={i} />
        ))}

        {oyuncu && (
          <Player
            key={tur}
            alinan={alinan}
            altinAl={altinAl}
            canKaybet={() => setCan((c) => c - 1)}
            indi={(i) =>
              setIlerleme((e) => Math.max(e, i))
            }
            checkpointAl={setCheckpointIndex}
          />
        )}
      </Canvas>

      <div
        style={{
          position: "fixed",
          top: 14,
          right: 16,
          width: 180,
          padding: "10px 14px",
          borderRadius: 9,
          background: "rgba(0,0,0,0.62)",
          color: "white",
          font: "14px Arial, sans-serif",
        }}
      >
        Yol: %{Math.round(
          (ilerleme / (PLATFORMS.length - 1)) * 100
        )}

        <progress
          value={ilerleme}
          max={PLATFORMS.length - 1}
          style={{ width: "100%" }}
        />

        <div>
          Checkpoint: {checkpointIndex + 1}. platform
        </div>

        <div>
          {rekor
            ? `Rekor: ${rekor.isim}, ${rekor.sure} sn`
            : "Henüz rekor yok"}
        </div>
      </div>

      {!oyuncu && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "rgba(0,0,0,0.55)",
            zIndex: 10,
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (isim.trim()) {
                setOyuncu(isim.trim());
              }
            }}
            style={{
              display: "grid",
              gap: 12,
              width: 300,
              padding: 24,
              borderRadius: 12,
              background: "#14213d",
              color: "white",
              font: "16px Arial, sans-serif",
              textAlign: "center",
            }}
          >
            <strong
              style={{
                fontSize: 22,
                color: "#ffd23f",
              }}
            >
              Faik'in Platform Oyunu
            </strong>

            <label htmlFor="isim">Adını yaz</label>

            <input
              id="isim"
              autoFocus
              autoComplete="off"
              maxLength={16}
              value={isim}
              onChange={(e) => setIsim(e.target.value)}
              style={{
                padding: 10,
                borderRadius: 8,
                border: "none",
                background: "white",
                color: "black",
                fontSize: 16,
                textAlign: "center",
              }}
            />

            <button
              type="submit"
              disabled={!isim.trim()}
              style={{
                padding: 10,
                borderRadius: 8,
                border: "none",
                background: "#ffd23f",
                color: "#14213d",
                fontWeight: "bold",
                cursor: "pointer",
                opacity: isim.trim() ? 1 : 0.5,
              }}
            >
              Oyuna başla
            </button>
          </form>
        </div>
      )}

      <div style={{ ...PANEL, top: 14 }}>
        {oyuncu && `Oyuncu: ${oyuncu} · `}
        Altın: {alinan.length} / {ALTINLAR.length}
        {" · "}
        Can: {can} · Süre: {sure} sn
        {bitti && ` · Bitirdin ${oyuncu}! (R: yeniden)`}
      </div>

      <div style={{ ...PANEL, bottom: 14 }}>
        W/S: ileri geri · A/D: dön · Space: zıpla · Shift: koş · R: yeniden başla
      </div>
    </main>
  );
}
