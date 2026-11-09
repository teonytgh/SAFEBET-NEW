/**
 * Brainrot Flight — the 3D show (React Three Fiber). Models are our own Blender work (scripts/blender/flight_models.py →
 * public/flight/*.glb). Everything moves from one clock in `useFrame`: no React render per frame; the page's numbers are
 * written through `onFrame`. The script comes from the server and is only shown here.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { FlightEvent } from '../../../shared/flight';
import { CRUISE_Y, DECK_Y, GEAR, LAUNCH_X, makeTimeline, poseAt, reachedAt, type Timeline } from './timeline';

export type Quality = 'high' | 'medium' | 'low';

export interface PickupLook {
  /** Picture of the brainrot (or the coin) and the label. */
  image: string;
  name: string;
  price: string;
}

export interface SceneProps {
  /** The flight to show (null = waiting on the launch deck). */
  timeline: Timeline | null;
  /** Bumped for every new flight, so the clock restarts. */
  runId: number;
  looks: (PickupLook | null)[];
  quality: Quality;
  /** Animation speed-up (the «быстро» switch). */
  rate: number;
  onFrame: (f: { t: number; alt: number; dist: number; reached: number; done: boolean }) => void;
  onReach: (i: number, e: FlightEvent) => void;
  onHit: (fatal: boolean) => void;
  onSplash: () => void;
  onTouch: () => void;
  onLowFps: () => void;
}

const QUALITY = {
  high: { dpr: [1, 2] as [number, number], ocean: [180, 70], clouds: 16, particles: 90 },
  medium: { dpr: [1, 1.5] as [number, number], ocean: [110, 44], clouds: 10, particles: 60 },
  low: { dpr: [0.8, 1] as [number, number], ocean: [60, 24], clouds: 6, particles: 36 },
};

const SKY_HORIZON = new THREE.Color('#9fc4ef');

// ---------- ocean ----------
const oceanVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying float vH;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    float h = sin(w.x * 0.11 + uTime * 1.1) * 0.45 + sin(w.z * 0.17 + uTime * 0.8) * 0.35 + sin((w.x + w.z) * 0.31 + uTime * 1.9) * 0.14;
    w.y += h;
    vH = h;
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const oceanFrag = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uFoam;
  uniform vec3 uSky;
  uniform vec3 uSun;
  varying vec3 vWorld;
  varying float vH;
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (n.y < 0.0) n = -n;
    vec3 view = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    float diff = max(dot(n, normalize(uSun)), 0.0);
    vec3 col = mix(uDeep, uShallow, clamp(vH * 0.8 + 0.45, 0.0, 1.0)) * (0.55 + 0.6 * diff);
    col = mix(col, uSky, fres * 0.65);
    vec3 h = normalize(normalize(uSun) + view);
    col += vec3(1.0, 0.95, 0.8) * pow(max(dot(n, h), 0.0), 90.0) * 0.9;
    col = mix(col, uFoam, smoothstep(0.62, 0.9, vH) * 0.55);
    float d = length(cameraPosition.xz - vWorld.xz);
    col = mix(col, uSky, smoothstep(140.0, 380.0, d));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Ocean({ seg }: { seg: number[] }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: oceanVert,
        fragmentShader: oceanFrag,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color('#0b3d6e') },
          uShallow: { value: new THREE.Color('#1c86b8') },
          uFoam: { value: new THREE.Color('#e8f6ff') },
          uSky: { value: SKY_HORIZON.clone() },
          uSun: { value: new THREE.Vector3(0.4, 0.8, 0.5) },
        },
      }),
    [],
  );
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(760, 420, seg[0], seg[1]);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -150);
    return g;
  }, [seg]);
  useFrame(({ camera, clock }) => {
    mat.uniforms.uTime!.value = clock.elapsedTime;
    // The sheet rides with the camera in steps of the wave grid, so the waves never slide.
    if (ref.current) ref.current.position.x = Math.round(camera.position.x / 10) * 10;
  });
  useEffect(() => () => void (geo.dispose(), mat.dispose()), [geo, mat]);
  return <mesh ref={ref} geometry={geo} material={mat} />;
}

// ---------- models ----------
function useModel(file: string) {
  return useLoader(GLTFLoader, `/flight/${file}`).scene;
}

function Carrier({ file, x, wake }: { file: string; x: number; wake?: boolean }) {
  const scene = useModel(file);
  const obj = useMemo(() => scene.clone(true), [scene]);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    // A heavy ship: a slow heave and roll.
    g.position.y = 4.3 + Math.sin(clock.elapsedTime * 0.6) * 0.12;
    g.rotation.x = Math.sin(clock.elapsedTime * 0.45) * 0.008;
  });
  return (
    <group ref={ref} position={[x, 4.3, 0]}>
      <primitive object={obj} />
      {wake && <mesh position={[0, -4.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[66, 14]} /><meshBasicMaterial color="#d8f0ff" transparent opacity={0.22} depthWrite={false} /></mesh>}
    </group>
  );
}

function Clouds({ count, spanX }: { count: number; spanX: number }) {
  const scene = useModel('clouds.glb');
  const items = useMemo(() => {
    const src = ['Cloud1', 'Cloud2', 'Cloud3'].map((n) => scene.getObjectByName(n)).filter(Boolean) as THREE.Object3D[];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: count }, (_, i) => {
      const o = src[i % src.length]!.clone(true);
      const z = -30 - rnd() * 110;
      o.position.set(-60 + rnd() * spanX, 24 + rnd() * 38 + (-z) * 0.12, z);
      o.rotation.set(0, rnd() * 0.6 - 0.3, 0);
      o.scale.setScalar(1.6 + rnd() * 2.2);
      return o;
    });
  }, [scene, count, spanX]);
  return (
    <group>
      {items.map((o, i) => (
        <primitive key={i} object={o} />
      ))}
    </group>
  );
}

/** Labels: the brainrot's name and price on a canvas texture. */
function labelTexture(name: string, price: string) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(14,10,22,0.82)';
  g.beginPath();
  g.roundRect(8, 8, 496, 144, 36);
  g.fill();
  g.strokeStyle = '#ffc94d';
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = '#fff';
  g.font = '700 50px system-ui, sans-serif';
  g.textAlign = 'center';
  const short = name.length > 18 ? `${name.slice(0, 17)}…` : name;
  g.fillText(short, 256, 70);
  g.fillStyle = '#ffd25c';
  g.font = '800 46px system-ui, sans-serif';
  g.fillText(`+${price}`, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

const texLoader = new THREE.TextureLoader();

/** One event on the route: brainrot ring, ×N token or nothing (a rocket comes up from the sea at its moment). */
function EventProp({ e, x, index, look, gone }: { e: FlightEvent; x: number; index: number; look: PickupLook | null; gone: { current: number } }) {
  const tokens = useModel('tokens.glb');
  const group = useRef<THREE.Group>(null);
  const label = useRef<THREE.Sprite>(null);
  const node = useMemo(() => {
    const src = e.k === 'mult' ? tokens.getObjectByName(`Mult${Math.min(5, Math.max(2, e.m))}`) : e.k === 'add' ? tokens.getObjectByName('Pickup') : null;
    if (!src) return null;
    // The file lays the tokens out side by side: each one is centred on its own spot here.
    const o = src.clone(true);
    o.position.set(0, 0, 0);
    return o;
  }, [tokens, e]);
  const pic = useMemo(() => {
    if (e.k !== 'add' || !look) return null;
    const t = texLoader.load(look.image);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [e.k, look]);
  const lab = useMemo(() => (e.k === 'add' && look ? labelTexture(look.name, look.price) : null), [e.k, look]);
  useEffect(() => () => void (pic?.dispose(), lab?.dispose()), [pic, lab]);
  const popT = useRef(-1);
  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g) return;
    const taken = gone.current >= index;
    if (taken && popT.current < 0) popT.current = 0;
    if (popT.current >= 0) popT.current += dt;
    const p = popT.current;
    // Taken: a quick swell, then it shrinks into the plane.
    const s = p < 0 ? 1 : p < 0.12 ? 1 + p * 3 : Math.max(0, 1.36 - (p - 0.12) * 4);
    g.scale.setScalar(1.9 * s);
    g.visible = s > 0.01;
    g.position.y = CRUISE_Y + 0.4 + Math.sin(clock.elapsedTime * 2 + index) * 0.35;
    if (e.k === 'mult') g.rotation.y = clock.elapsedTime * 1.6 + index;
    else g.rotation.y = Math.sin(clock.elapsedTime * 1.3 + index) * 0.35;
    if (label.current) label.current.visible = s > 0.5;
  });
  if (!node) return null;
  return (
    <group ref={group} position={[x, CRUISE_Y, 0]}>
      <primitive object={node} />
      {pic && (
        <mesh position={[0, 0, 0.05]}>
          <circleGeometry args={[1.12, 32]} />
          <meshBasicMaterial map={pic} transparent alphaTest={0.05} toneMapped={false} />
        </mesh>
      )}
      {lab && (
        <sprite ref={label} position={[0, 2.05, 0.2]} scale={[3.4, 1.06, 1]}>
          <spriteMaterial map={lab} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
}

// ---------- particles (one pool: smoke, fire, spray) ----------
interface Particle {
  kind: 0 | 1 | 2;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  max: number;
  size: number;
}

class Pool {
  items: Particle[] = [];
  constructor(public cap: number) {}
  emit(kind: 0 | 1 | 2, pos: THREE.Vector3, vel: THREE.Vector3, max: number, size: number) {
    if (this.items.length >= this.cap) this.items.shift();
    this.items.push({ kind, pos: pos.clone(), vel: vel.clone(), life: 0, max, size });
  }
}

const SMOKE = new THREE.MeshBasicMaterial({ color: '#4a4a52', transparent: true, opacity: 0.55, depthWrite: false });
const FIRE = new THREE.MeshBasicMaterial({ color: '#ff8a1e', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
const SPRAY = new THREE.MeshBasicMaterial({ color: '#eef8ff', transparent: true, opacity: 0.85, depthWrite: false });

function Particles({ pool }: { pool: Pool }) {
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const meshes = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const counts = [0, 0, 0];
    pool.items = pool.items.filter((p) => (p.life += dt) < p.max);
    for (const p of pool.items) {
      p.pos.addScaledVector(p.vel, dt);
      if (p.kind === 2) p.vel.y -= 22 * dt;
      else p.vel.multiplyScalar(1 - 1.4 * dt);
      const u = p.life / p.max;
      const s = p.kind === 0 ? p.size * (0.5 + u * 1.6) * (1 - u * 0.3) : p.kind === 1 ? p.size * (1 - u) : p.size * (1 - u * 0.6);
      const mesh = meshes[p.kind]!.current;
      if (!mesh) continue;
      sc.setScalar(Math.max(0.001, s));
      m.compose(p.pos, q, sc);
      mesh.setMatrixAt(counts[p.kind]!++, m);
    }
    meshes.forEach((r, k) => {
      const mesh = r.current;
      if (!mesh) return;
      mesh.count = counts[k]!;
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <>
      <instancedMesh ref={meshes[0]} args={[geo, SMOKE, pool.cap]} frustumCulled={false} />
      <instancedMesh ref={meshes[1]} args={[geo, FIRE, pool.cap]} frustumCulled={false} />
      <instancedMesh ref={meshes[2]} args={[geo, SPRAY, pool.cap]} frustumCulled={false} />
    </>
  );
}

// ---------- the plane, the rockets and the director ----------
function Show(props: SceneProps & { pool: Pool }) {
  const { timeline: tl, pool } = props;
  const planeScene = useModel('plane.glb');
  const rocketScene = useModel('rocket.glb');
  const plane = useMemo(() => planeScene.clone(true), [planeScene]);
  const prop = useMemo(() => plane.getObjectByName('Propeller') ?? null, [plane]);
  const rockets = useMemo(() => [0, 1].map(() => rocketScene.clone(true)), [rocketScene]);
  const flash = useRef<THREE.Mesh>(null);
  const disc = useRef<THREE.Mesh>(null);
  const planeRef = useRef<THREE.Group>(null);
  const gone = useRef(-1);
  const clock0 = useRef(0);
  const state = useRef({ last: -1, hit: false, splash: false, touch: false, damage: 0, shake: 0, flashT: -1, emitT: 0, frames: 0, fpsT: 0, warned: false, done: false });
  const { camera, size } = useThree();
  const cb = useRef(props);
  cb.current = props;

  useEffect(() => {
    clock0.current = -1;
    gone.current = -1;
    state.current = { ...state.current, last: -1, hit: false, splash: false, touch: false, damage: 0, shake: 0, flashT: -1, done: false };
    pool.items = [];
  }, [props.runId, pool]);

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), w: new THREE.Vector3(), look: new THREE.Vector3() }), []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = state.current;
    // FPS watch: two seconds under ~40 fps asks the page to step the quality down (once per level).
    s.frames++;
    s.fpsT += rawDt;
    if (s.fpsT >= 2) {
      if (s.frames / s.fpsT < 40 && !s.warned) {
        s.warned = true;
        cb.current.onLowFps();
      }
      s.frames = 0;
      s.fpsT = 0;
    }
    if (clock0.current < 0) clock0.current = clock.elapsedTime;
    const t = tl ? (clock.elapsedTime - clock0.current) * props.rate : 0;
    const pose = tl ? poseAt(tl, t, clock.elapsedTime, s.damage) : poseAt(makeIdle(), 0, clock.elapsedTime, 0);
    const g = planeRef.current;
    if (g) {
      g.position.set(pose.x, pose.y, 0);
      g.rotation.set(pose.roll, 0, pose.pitch);
      g.visible = !pose.sunk || pose.y > -2.5;
    }
    if (prop) prop.rotation.x += pose.prop * Math.PI * 2 * dt;
    if (disc.current) {
      disc.current.visible = pose.prop > 12;
      disc.current.position.set(pose.x + 3.3 * Math.cos(pose.pitch), pose.y + 3.3 * Math.sin(pose.pitch), 0);
      disc.current.scale.setScalar(1.7);
      disc.current.rotation.set(0, Math.PI / 2, 0);
    }

    if (tl) {
      // Events reached.
      const r = reachedAt(tl, t);
      while (s.last < r) {
        s.last++;
        gone.current = s.last;
        const e = tl.script.events[s.last]!;
        cb.current.onReach(s.last, e);
        if (e.k === 'rocket') {
          s.damage = Math.min(1, s.damage + 0.5);
          s.shake = 0.6;
          s.flashT = 0;
          burst(pool, tmp.v.set(pose.x, pose.y, 0.5), false);
          cb.current.onHit(false);
        }
      }
      // The fatal hit.
      if (tl.hit !== null && t >= tl.hit && !s.hit) {
        s.hit = true;
        s.shake = 1;
        s.flashT = 0;
        burst(pool, tmp.v.set(pose.x, pose.y, 0.5), true);
        cb.current.onHit(true);
      }
      if (tl.splash !== null && t >= tl.splash && !s.splash) {
        s.splash = true;
        s.shake = 0.8;
        splash(pool, tmp.v.set(pose.x, 0, 0));
        cb.current.onSplash();
      }
      if (tl.hit === null && t >= tl.touch && !s.touch) {
        s.touch = true;
        s.shake = 0.25;
        cb.current.onTouch();
      }
      // Rockets: one rises from the sea to meet the plane at each rocket event and at the fatal hit.
      const hits: number[] = [];
      tl.script.events.forEach((e, i) => {
        if (e.k === 'rocket' && (tl.script.downAt === null || i < tl.script.downAt)) hits.push(tl.at[i]!);
      });
      if (tl.hit !== null) hits.push(tl.hit);
      let used = 0;
      for (const h of hits) {
        const lead = 1.1;
        if (t > h - lead && t < h && used < rockets.length) {
          const u = (t - (h - lead)) / lead;
          const target = poseAt(tl, h, clock.elapsedTime, s.damage);
          const sx = target.x + 34;
          const x = sx + (target.x - sx) * u;
          const y = -1 + (target.y + 1) * (1 - (1 - u) * (1 - u));
          const ro = rockets[used++]!;
          ro.visible = true;
          ro.position.set(x, y, 0.3);
          const dx = target.x - sx;
          const dy = (target.y + 1) * 2 * (1 - u);
          ro.rotation.set(0, 0, Math.atan2(dy, dx));
          ro.scale.setScalar(0.9);
          if (Math.random() < 0.6) pool.emit(0, tmp.w.set(x - Math.cos(ro.rotation.z) * 2.2, y - Math.sin(ro.rotation.z) * 2.2, 0.3), tmp.look.set(0, 0.4, 0), 0.9, 0.45);
        }
      }
      for (let i = used; i < rockets.length; i++) rockets[i]!.visible = false;
      // Smoke from a damaged or falling plane; fire while falling.
      s.emitT += dt;
      const every = pose.falling ? 0.03 : 0.09;
      if ((s.damage > 0 || pose.falling) && !pose.sunk && s.emitT > every) {
        s.emitT = 0;
        const back = tmp.v.set(pose.x - 1.4, pose.y + 0.2, 0.2);
        pool.emit(0, back, tmp.w.set(-2 + Math.random(), 1 + Math.random(), (Math.random() - 0.5) * 2), pose.falling ? 1.6 : 1.1, pose.falling ? 0.8 : 0.45);
        if (pose.falling) pool.emit(1, back, tmp.w.set(-3, 0.5, 0), 0.45, 0.6);
      }
      if (t >= tl.end && !s.done) {
        s.done = true;
      }
    } else {
      for (const ro of rockets) ro.visible = false;
    }

    // Flash of a hit.
    if (flash.current) {
      if (s.flashT >= 0) {
        s.flashT += dt;
        const u = s.flashT / 0.35;
        flash.current.visible = u < 1;
        flash.current.position.set(pose.x, pose.y, 0.6);
        flash.current.scale.setScalar(0.5 + u * 4.5);
        (flash.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - u);
        if (u >= 1) s.flashT = -1;
      } else flash.current.visible = false;
    }

    // Camera: follows from the side, a little ahead; wider on a portrait phone.
    const portrait = size.width < size.height;
    const dist = portrait ? 30 : 30;
    const lead = portrait ? 3 : 4;
    const cx = pose.x + lead;
    const cy = Math.max(8, pose.y * 0.62 + 3);
    s.shake = Math.max(0, s.shake - dt * 1.6);
    const sh = s.shake * s.shake;
    const want = tmp.w.set(cx + (Math.random() - 0.5) * sh * 1.6, cy + (Math.random() - 0.5) * sh * 1.6, dist);
    camera.position.lerp(want, tl ? 1 - Math.pow(0.0015, dt) : 1);
    tmp.look.set(camera.position.x, Math.max(6.5, pose.y + 0.5), 0);
    camera.lookAt(tmp.look);
    const pc = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 58 : 40;
    if (pc.fov !== fov) {
      pc.fov = fov;
      pc.updateProjectionMatrix();
    }

    cb.current.onFrame({ t, alt: Math.max(0, pose.falling ? pose.y : pose.y - DECK_Y - GEAR) * 12, dist: Math.max(0, pose.x - LAUNCH_X + 22) * 8, reached: gone.current, done: !!tl && t >= tl.end });
  });

  const landX = tl?.landX ?? 520;
  return (
    <>
      <group ref={planeRef}>
        <primitive object={plane} scale={1.7} />
      </group>
      <mesh ref={disc}>
        <circleGeometry args={[1.0, 24]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {rockets.map((r, i) => (
        <primitive key={i} object={r} visible={false} />
      ))}
      <mesh ref={flash} visible={false}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ffb347" transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <Suspense fallback={null}>
        <Carrier file="carrier-launch.glb" x={LAUNCH_X} />
        <Carrier file="carrier-land.glb" x={landX} />
      </Suspense>
      {tl &&
        tl.script.events.map((e, i) =>
          e.k === 'add' || e.k === 'mult' ? (
            <EventProp key={`${props.runId}-${i}`} e={e} x={tl.xs[i]!} index={i} look={props.looks[i] ?? null} gone={gone} />
          ) : null,
        )}
    </>
  );
}

let idle: Timeline | null = null;
function makeIdle(): Timeline {
  idle ??= makeTimeline({ speed: 'normal', bet: 0, events: [], landed: true, downAt: null, payout: 0 });
  return idle;
}

function burst(pool: Pool, at: THREE.Vector3, big: boolean) {
  const v = new THREE.Vector3();
  for (let i = 0; i < (big ? 26 : 14); i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 4 + Math.random() * (big ? 12 : 7);
    pool.emit(1, at, v.set(Math.cos(a) * sp, Math.sin(a) * sp, (Math.random() - 0.5) * 6), 0.35 + Math.random() * 0.3, 0.25 + Math.random() * 0.35);
  }
  for (let i = 0; i < (big ? 12 : 6); i++) pool.emit(0, at, v.set((Math.random() - 0.5) * 4, Math.random() * 3, (Math.random() - 0.5) * 3), 1.2 + Math.random(), 0.7 + Math.random() * 0.6);
}

function splash(pool: Pool, at: THREE.Vector3) {
  const v = new THREE.Vector3();
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 6;
    pool.emit(2, at, v.set(Math.cos(a) * r, 9 + Math.random() * 13, Math.sin(a) * r * 0.6), 0.9 + Math.random() * 0.6, 0.3 + Math.random() * 0.45);
  }
  for (let i = 0; i < 8; i++) pool.emit(0, at, v.set((Math.random() - 0.5) * 5, 2 + Math.random() * 3, 0), 1.6, 1.2);
}

export default function FlightScene(props: SceneProps) {
  const q = QUALITY[props.quality];
  const pool = useMemo(() => new Pool(q.particles), [q.particles]);
  const spanX = (props.timeline?.landX ?? 520) + 120;
  return (
    <Canvas
      dpr={q.dpr}
      gl={{ antialias: props.quality !== 'low', alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 40, near: 0.5, far: 900, position: [-14, 10, 36] }}
      frameloop="always"
      fallback={<div className="flight__nogl">3D не поддерживается на этом устройстве</div>}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog(SKY_HORIZON, 160, 520);
      }}
    >
      <hemisphereLight args={['#cfe3ff', '#1d4f7d', 1.25]} />
      <directionalLight position={[40, 70, 40]} intensity={2.4} color="#fff3dc" />
      <Suspense fallback={null}>
        <Ocean seg={q.ocean} />
        <Clouds count={q.clouds} spanX={spanX} />
        <Show {...props} pool={pool} />
        <Particles pool={pool} />
      </Suspense>
    </Canvas>
  );
}
