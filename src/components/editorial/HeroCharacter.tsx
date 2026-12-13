"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// DEMO: first test of the real character (Meshy image-to-3D, rigged), loaded
// straight from the generator's CDN. `?m=3d` shows it and `?m=sample` brings back the three.js
// sample avatar. Before shipping, compress the GLB and host it in /public.
const MODELS = {
  me: "https://d8j0ntlcm91z4.cloudfront.net/user_3BcIkTtOe2EhkIglpUWuZcXFYE4/hf_20261213_154736_4490c31a-5bd3-4f65-9804-0abaa20dc87a.glb",
  sample: "/models/demo-character.glb",
};
const BODY_TURN = 0.85; // radians at the edge of the screen
const HEAD_TURN = 0.4;
const HEAD_TILT = 0.22;

export default function HeroCharacter() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let frame = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b9b2, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2.2, 3.4, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.1);
    rim.position.set(-3, 2.5, -2.5);
    scene.add(rim);

    const rig = new THREE.Group();
    scene.add(rig);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 48),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.13 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(1, 0.55, 1);
    shadow.position.y = 0.002;
    scene.add(shadow);

    let head: THREE.Object3D | undefined;
    let neck: THREE.Object3D | undefined;
    let spine: THREE.Object3D | undefined;
    const rest = new Map<THREE.Object3D, THREE.Quaternion>();
    let height = 1.8;

    const wanted = new URLSearchParams(window.location.search).get("m");
    new GLTFLoader().load(wanted === "sample" ? MODELS.sample : MODELS.me, gltf => {
      if (disposed) return;
      const model = gltf.scene;
      const bone = (name: string) => model.getObjectByName(name);
      // Bring the arms down from the T-pose: aim each arm bone at the floor.
      const aim = (name: string, childName: string, dir: THREE.Vector3) => {
        const b = bone(name);
        const child = bone(childName);
        if (!b || !child || !b.parent) return;
        model.updateMatrixWorld(true);
        const from = child.getWorldPosition(new THREE.Vector3()).sub(b.getWorldPosition(new THREE.Vector3())).normalize();
        const turn = new THREE.Quaternion().setFromUnitVectors(from, dir.clone().normalize());
        const world = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(turn);
        const parent = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
        b.quaternion.copy(parent.multiply(world));
      };
      for (const [side, x] of [["Left", 1], ["Right", -1]] as const) {
        aim(`${side}Arm`, `${side}ForeArm`, new THREE.Vector3(0.2 * x, -1, 0));
        aim(`${side}ForeArm`, `${side}Hand`, new THREE.Vector3(0.12 * x, -1, 0.1));
      }
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      height = box.max.y - box.min.y;
      model.position.y -= box.min.y;
      head = bone("Head");
      neck = bone("Neck") ?? bone("neck");
      spine = bone("Spine2") ?? bone("Spine02") ?? bone("Spine1") ?? bone("Spine01") ?? bone("Spine");
      for (const b of [head, neck, spine]) if (b) rest.set(b, b.quaternion.clone());
      rig.add(model);
      resize();
    });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Fit the whole figure: feet a little above the bottom edge, air over the head.
      const visible = height * 1.26;
      const dist = visible / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      camera.position.set(0, height * 0.5, dist);
      camera.lookAt(0, height * 0.5, 0);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let pointerSeen = false;
    const onMove = (event: PointerEvent) => {
      pointerSeen = true;
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const euler = new THREE.Euler();
    const q = new THREE.Quaternion();
    const clock = new THREE.Clock();
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      // Without a pointer (touch screens) the figure sways slowly on its own.
      if (!pointerSeen && !reduce) target.x = Math.sin(t * 0.55) * 0.7;
      const ease = reduce ? 1 : 0.07;
      now.x += (target.x - now.x) * ease;
      now.y += (target.y - now.y) * ease;
      rig.rotation.y = now.x * BODY_TURN;
      const breathe = reduce ? 0 : Math.sin(t * 1.5) * 0.012;
      if (spine && rest.has(spine)) {
        spine.quaternion.copy(rest.get(spine)!).multiply(q.setFromEuler(euler.set(breathe, now.x * 0.08, 0)));
      }
      if (neck && rest.has(neck)) {
        neck.quaternion.copy(rest.get(neck)!).multiply(q.setFromEuler(euler.set(now.y * HEAD_TILT * 0.4, now.x * HEAD_TURN * 0.4, 0)));
      }
      if (head && rest.has(head)) {
        head.quaternion.copy(rest.get(head)!).multiply(q.setFromEuler(euler.set(now.y * HEAD_TILT * 0.6 - breathe, now.x * HEAD_TURN * 0.6, 0)));
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="ed-hero-figure" role="img" aria-label="3D character that turns to follow the pointer" />;
}
