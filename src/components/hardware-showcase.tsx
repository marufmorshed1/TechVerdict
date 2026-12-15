"use client";

import { useEffect, useRef, useState } from "react";
import { Fan, Monitor, Usb, X } from "lucide-react";

type HardwarePoint = "display" | "cooling" | "ports" | "default";
type ShowcaseStatus = "loading" | "ready" | "unavailable";

interface ThreeVector3 {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): this;
  lerp(target: ThreeVector3, alpha: number): this;
}

interface ThreeEuler {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): this;
}

interface ThreeObject3D {
  position: ThreeVector3;
  rotation: ThreeEuler;
  add(...objects: ThreeObject3D[]): void;
}

interface ThreeGeometry {
  dispose(): void;
}

interface ThreeMaterial {
  dispose(): void;
}

interface ThreeTexture {
  colorSpace: string;
  dispose(): void;
}

type ThreeMaterialParameter = string | number | boolean | ThreeTexture;

interface ThreeMesh extends ThreeObject3D {
  geometry: ThreeGeometry;
  material: ThreeMaterial | ThreeMaterial[];
}

interface ThreeScene extends ThreeObject3D {
  background: null;
}

interface ThreeCamera extends ThreeObject3D {
  aspect: number;
  up: ThreeVector3;
  updateProjectionMatrix(): void;
  lookAt(x: number, y: number, z: number): void;
}

interface ThreeRenderer {
  domElement: HTMLCanvasElement;
  outputColorSpace: string;
  toneMapping: number;
  toneMappingExposure: number;
  setPixelRatio(value: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  setClearColor(color: number | string, alpha: number): void;
  setAnimationLoop(callback: ((time: number) => void) | null): void;
  render(scene: ThreeScene, camera: ThreeCamera): void;
  dispose(): void;
}

interface ThreeLight extends ThreeObject3D {
  position: ThreeVector3;
}

interface ThreeModule {
  AmbientLight: new (color: number | string, intensity: number) => ThreeLight;
  BoxGeometry: new (...args: number[]) => ThreeGeometry;
  CanvasTexture: new (canvas: HTMLCanvasElement) => ThreeTexture;
  CylinderGeometry: new (...args: number[]) => ThreeGeometry;
  DirectionalLight: new (color: number | string, intensity: number) => ThreeLight;
  Group: new () => ThreeObject3D;
  Mesh: new (geometry: ThreeGeometry, material: ThreeMaterial) => ThreeMesh;
  MeshBasicMaterial: new (parameters?: Record<string, ThreeMaterialParameter>) => ThreeMaterial;
  MeshStandardMaterial: new (parameters?: Record<string, ThreeMaterialParameter>) => ThreeMaterial;
  PlaneGeometry: new (width: number, height: number) => ThreeGeometry;
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => ThreeCamera;
  PointLight: new (color: number | string, intensity: number, distance: number, decay: number) => ThreeLight;
  Scene: new () => ThreeScene;
  SphereGeometry: new (...args: number[]) => ThreeGeometry;
  TorusGeometry: new (...args: number[]) => ThreeGeometry;
  Vector3: new (x?: number, y?: number, z?: number) => ThreeVector3;
  WebGLRenderer: new (parameters: {
    alpha: boolean;
    antialias: boolean;
    canvas: HTMLCanvasElement;
    powerPreference: "low-power";
  }) => ThreeRenderer;
  ACESFilmicToneMapping: number;
  SRGBColorSpace: string;
}

interface ViewPreset {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
  up?: readonly [number, number, number];
}

const THREE_CDN_URL = "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

const viewPresets: Record<HardwarePoint, ViewPreset> = {
  default: { position: [4.2, 3.05, 5.25], target: [0, -0.02, 0] },
  display: { position: [0.15, 1.75, 6.2], target: [0, 0.25, -0.1] },
  cooling: { position: [0.15, -2.25, 3.35], target: [0, -0.78, -0.18], up: [0, -1, 0] },
  ports: { position: [-4.15, 0.85, 2.7], target: [-0.65, -0.4, -0.08] },
};

const hotspotContent = {
  display: {
    label: "Display",
    heading: "Immersive panel",
    detail: "OLED · high refresh · concept configuration",
  },
  cooling: {
    label: "Cooling",
    heading: "Dual-fan thermal deck",
    detail: "Twin fans · rear exhaust · concept configuration",
  },
  ports: {
    label: "Ports",
    heading: "Everyday connectivity",
    detail: "USB-C · USB-A · HDMI · concept configuration",
  },
} satisfies Record<Exclude<HardwarePoint, "default">, { label: string; heading: string; detail: string }>;

function importThree(url: string): Promise<unknown> {
  return import(/* webpackIgnore: true */ url) as Promise<unknown>;
}

export function HardwareShowcase() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activePointRef = useRef<HardwarePoint>("default");
  const [activePoint, setActivePoint] = useState<Exclude<HardwarePoint, "default"> | null>(null);
  const [status, setStatus] = useState<ShowcaseStatus>("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    if (!canvas || !stage) return;

    let disposed = false;
    let renderer: ThreeRenderer | null = null;
    let observer: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let currentVisible = true;
    let pageVisible = !document.hidden;
    let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanupCallbacks: Array<() => void> = [];
    const geometries: ThreeGeometry[] = [];
    const materials: ThreeMaterial[] = [];
    const textures: ThreeTexture[] = [];

    const addListener = <K extends keyof HTMLElementEventMap>(
      target: HTMLElement,
      event: K,
      listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => void,
    ) => {
      target.addEventListener(event, listener as EventListener);
      cleanupCallbacks.push(() => target.removeEventListener(event, listener as EventListener));
    };

    const load = async () => {
      try {
        const three = await importThree(THREE_CDN_URL) as ThreeModule;
        if (disposed) return;

        const scene = new three.Scene();
        const camera = new three.PerspectiveCamera(34, 1, 0.1, 40);
        const initialView = viewPresets[activePointRef.current];
        const cameraGoal = new three.Vector3(...initialView.position);
        const lookGoal = new three.Vector3(...initialView.target);
        const lookCurrent = new three.Vector3(...initialView.target);
        let cameraRollGoal = initialView.up?.[1] === -1 ? Math.PI : 0;
        let cameraRoll = cameraRollGoal;
        camera.up.set(Math.sin(cameraRoll), Math.cos(cameraRoll), 0);
        camera.position.set(...initialView.position);
        camera.lookAt(...initialView.target);

        const activeRenderer = new three.WebGLRenderer({
          alpha: true,
          antialias: true,
          canvas,
          powerPreference: "low-power",
        });
        renderer = activeRenderer;
        activeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        activeRenderer.setClearColor(0x000000, 0);
        activeRenderer.outputColorSpace = three.SRGBColorSpace;
        activeRenderer.toneMapping = three.ACESFilmicToneMapping;
        activeRenderer.toneMappingExposure = 1.0;

        const ambient = new three.AmbientLight(0xc3d0e4, 1.45);
        scene.add(ambient);
        const keyLight = new three.DirectionalLight(0xf1f4fa, 2.4);
        keyLight.position.set(3.5, 5.5, 4.5);
        scene.add(keyLight);
        const coolLight = new three.PointLight(0x8eb9ed, 7, 11, 2);
        coolLight.position.set(-3.1, 2.5, 2.4);
        scene.add(coolLight);
        const violetLight = new three.PointLight(0x8779be, 4, 10, 2);
        violetLight.position.set(2.5, 0.3, -2.3);
        scene.add(violetLight);

        const laptop = new three.Group();
        scene.add(laptop);

        const makeMaterial = (parameters: Record<string, string | number | boolean>) => {
          const material = new three.MeshStandardMaterial(parameters);
          materials.push(material);
          return material;
        };
        const shellMaterial = makeMaterial({ color: "#687383", metalness: 0.62, roughness: 0.38 });
        const edgeMaterial = makeMaterial({ color: "#8c96a4", metalness: 0.56, roughness: 0.32 });
        const deckMaterial = makeMaterial({ color: "#3b4655", metalness: 0.48, roughness: 0.43 });
        const bezelMaterial = makeMaterial({ color: "#101722", metalness: 0.18, roughness: 0.34 });
        const darkMaterial = makeMaterial({ color: "#111820", metalness: 0.2, roughness: 0.52 });
        const trackpadMaterial = makeMaterial({ color: "#303a48", metalness: 0.38, roughness: 0.46 });
        const keyMaterial = makeMaterial({ color: "#536071", metalness: 0.3, roughness: 0.46 });
        const fanMaterial = makeMaterial({ color: "#202936", metalness: 0.38, roughness: 0.48 });
        const fanBladeMaterial = makeMaterial({ color: "#657183", metalness: 0.42, roughness: 0.4 });
        const cyanMaterial = makeMaterial({ color: "#9abbd7", emissive: "#416c91", emissiveIntensity: 0.22, metalness: 0.36, roughness: 0.32 });
        const violetMaterial = makeMaterial({ color: "#a69bbd", emissive: "#54466f", emissiveIntensity: 0.18, metalness: 0.32, roughness: 0.34 });
        const screenCanvas = document.createElement("canvas");
        screenCanvas.width = 960;
        screenCanvas.height = 600;
        const screenContext = screenCanvas.getContext("2d");
        if (screenContext) {
          const wallpaper = screenContext.createLinearGradient(0, 0, 960, 600);
          wallpaper.addColorStop(0, "#172b43");
          wallpaper.addColorStop(0.48, "#15243c");
          wallpaper.addColorStop(1, "#1d1d35");
          screenContext.fillStyle = wallpaper;
          screenContext.fillRect(0, 0, 960, 600);

          const blueGlow = screenContext.createRadialGradient(270, 190, 20, 300, 210, 360);
          blueGlow.addColorStop(0, "rgba(112, 190, 225, 0.46)");
          blueGlow.addColorStop(1, "rgba(112, 190, 225, 0)");
          screenContext.fillStyle = blueGlow;
          screenContext.fillRect(0, 0, 960, 600);

          const violetGlow = screenContext.createRadialGradient(760, 450, 10, 720, 410, 330);
          violetGlow.addColorStop(0, "rgba(151, 117, 192, 0.32)");
          violetGlow.addColorStop(1, "rgba(151, 117, 192, 0)");
          screenContext.fillStyle = violetGlow;
          screenContext.fillRect(0, 0, 960, 600);

          screenContext.globalAlpha = 0.16;
          screenContext.strokeStyle = "#c4d6e9";
          screenContext.lineWidth = 2;
          screenContext.beginPath();
          screenContext.moveTo(0, 470);
          screenContext.bezierCurveTo(190, 330, 360, 530, 560, 405);
          screenContext.bezierCurveTo(720, 305, 800, 330, 960, 240);
          screenContext.stroke();
          screenContext.globalAlpha = 1;
        }
        const screenTexture = new three.CanvasTexture(screenCanvas);
        screenTexture.colorSpace = three.SRGBColorSpace;
        textures.push(screenTexture);
        const screenMaterial = new three.MeshBasicMaterial({ map: screenTexture, toneMapped: false });
        materials.push(screenMaterial);

        const addBox = (
          parent: ThreeObject3D,
          size: readonly [number, number, number],
          material: ThreeMaterial,
          position: readonly [number, number, number],
          rotation: readonly [number, number, number] = [0, 0, 0],
          geometry?: ThreeGeometry,
        ) => {
          const shape = geometry ?? new three.BoxGeometry(...size);
          if (!geometry) geometries.push(shape);
          const mesh = new three.Mesh(shape, material);
          mesh.position.set(...position);
          mesh.rotation.set(...rotation);
          parent.add(mesh);
          return mesh;
        };

        // Slim aluminum chassis with a separated palmrest and discrete hinge barrels.
        addBox(laptop, [3.82, 0.14, 2.62], shellMaterial, [0, -0.68, 0]);
        addBox(laptop, [3.74, 0.018, 2.54], deckMaterial, [0, -0.6, 0]);
        addBox(laptop, [3.78, 0.024, 2.58], edgeMaterial, [0, -0.75, 0]);
        const hingeGeometry = new three.CylinderGeometry(0.055, 0.055, 0.44, 24);
        geometries.push(hingeGeometry);
        for (const hingeX of [-0.94, 0.94]) {
          const hinge = new three.Mesh(hingeGeometry, edgeMaterial);
          hinge.rotation.z = Math.PI / 2;
          hinge.position.set(hingeX, -0.615, -1.2);
          laptop.add(hinge);
        }
        const display = new three.Group();
        display.position.set(0, -0.6, -1.12);
        display.rotation.x = -0.13;
        laptop.add(display);
        addBox(display, [3.68, 2.34, 0.13], shellMaterial, [0, 1.15, -0.065]);
        addBox(display, [3.5, 2.16, 0.018], bezelMaterial, [0, 1.15, 0.009]);
        const screenGeometry = new three.PlaneGeometry(3.42, 2.08);
        geometries.push(screenGeometry);
        const screen = new three.Mesh(screenGeometry, screenMaterial);
        screen.position.set(0, 1.15, 0.02);
        display.add(screen);
        const cameraLensGeometry = new three.SphereGeometry(0.018, 12, 8);
        geometries.push(cameraLensGeometry);
        const cameraLens = new three.Mesh(cameraLensGeometry, darkMaterial);
        cameraLens.position.set(0, 2.19, 0.022);
        display.add(cameraLens);

        // Twin cooling fans are mounted underneath, out of the way of the keys.
        const fanDiskGeometry = new three.CylinderGeometry(0.29, 0.29, 0.035, 32);
        geometries.push(fanDiskGeometry);
        const fanRingGeometry = new three.TorusGeometry(0.31, 0.018, 8, 40);
        geometries.push(fanRingGeometry);
        const fanHubGeometry = new three.CylinderGeometry(0.075, 0.075, 0.035, 20);
        geometries.push(fanHubGeometry);
        const fanBladeGeometry = new three.BoxGeometry(0.19, 0.012, 0.052);
        geometries.push(fanBladeGeometry);
        for (const centerX of [-0.95, 0.95]) {
          const disk = new three.Mesh(fanDiskGeometry, fanMaterial);
          disk.position.set(centerX, -0.782, -0.7);
          laptop.add(disk);
          const ring = new three.Mesh(fanRingGeometry, violetMaterial);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(centerX, -0.801, -0.7);
          laptop.add(ring);
          const hub = new three.Mesh(fanHubGeometry, edgeMaterial);
          hub.position.set(centerX, -0.803, -0.7);
          laptop.add(hub);
          for (let bladeIndex = 0; bladeIndex < 7; bladeIndex += 1) {
            const angle = (Math.PI * 2 * bladeIndex) / 7;
            const blade = new three.Mesh(fanBladeGeometry, fanBladeMaterial);
            blade.position.set(centerX + Math.cos(angle) * 0.13, -0.808, -0.7 + Math.sin(angle) * 0.13);
            blade.rotation.y = -angle;
            laptop.add(blade);
          }
        }

        // Individually spaced low-profile keycaps, flush trackpad, and speaker grilles.
        const keyGeometry = new three.BoxGeometry(0.155, 0.02, 0.1);
        geometries.push(keyGeometry);
        for (let row = 0; row < 5; row += 1) {
          for (let column = 0; column < 14; column += 1) {
            const key = new three.Mesh(keyGeometry, keyMaterial);
            key.position.set(-1.29 + column * 0.198, -0.578, -0.36 + row * 0.155);
            laptop.add(key);
          }
        }
        addBox(laptop, [1.08, 0.008, 0.57], edgeMaterial, [0, -0.59, 0.87]);
        addBox(laptop, [1.02, 0.004, 0.51], trackpadMaterial, [0, -0.583, 0.87]);
        for (const speakerX of [-1.52, 1.52]) {
          for (let slot = 0; slot < 11; slot += 1) {
            addBox(laptop, [0.022, 0.005, 0.012], darkMaterial, [speakerX, -0.59, -0.32 + slot * 0.055]);
          }
        }
        addBox(laptop, [0.045, 0.008, 0.008], cyanMaterial, [-1.58, -0.75, 1.305]);

        // Visible side IO cut-outs with lit inner lips.
        for (const portZ of [-0.68, -0.22, 0.25, 0.69]) {
          addBox(laptop, [0.018, 0.075, 0.19], darkMaterial, [-1.914, -0.67, portZ]);
          addBox(laptop, [0.02, 0.009, 0.12], edgeMaterial, [-1.923, -0.65, portZ]);
        }
        addBox(laptop, [0.018, 0.075, 0.26], darkMaterial, [1.914, -0.67, 0.2]);

        // Floating hover response and click-and-drag orbit control.
        let dragging = false;
        let pointerId: number | null = null;
        let lastPointerX = 0;
        let lastPointerY = 0;
        let hoverX = 0;
        let hoverY = 0;
        let targetTiltX = 0;
        let targetTiltY = 0;
        let dragTiltX = 0;
        let dragTiltY = 0;
        let elapsed = 0;
        let lastFrame = 0;
        let lastRender = 0;
        const maxRenderInterval = 1000 / 30;

        const applyView = (event: Event) => {
          const customEvent = event as CustomEvent<HardwarePoint>;
          const preset = viewPresets[customEvent.detail] ?? viewPresets.default;
          cameraGoal.set(...preset.position);
          lookGoal.set(...preset.target);
          cameraRollGoal = preset.up?.[1] === -1 ? Math.PI : 0;
        };
        canvas.addEventListener("hardware-showcase-focus", applyView);
        cleanupCallbacks.push(() => canvas.removeEventListener("hardware-showcase-focus", applyView));
        applyView(new CustomEvent<HardwarePoint>("hardware-showcase-focus", { detail: activePointRef.current }));

        const onPointerDown = (event: PointerEvent) => {
          if (event.button !== 0) return;
          dragging = true;
          pointerId = event.pointerId;
          lastPointerX = event.clientX;
          lastPointerY = event.clientY;
          canvas.setPointerCapture(event.pointerId);
          canvas.classList.add("is-dragging");
        };
        const onPointerMove = (event: PointerEvent) => {
          const bounds = canvas.getBoundingClientRect();
          if (dragging && pointerId === event.pointerId) {
            const deltaX = event.clientX - lastPointerX;
            const deltaY = event.clientY - lastPointerY;
            dragTiltY += deltaX * 0.008;
            dragTiltX = Math.max(-0.8, Math.min(0.8, dragTiltX + deltaY * 0.006));
            lastPointerX = event.clientX;
            lastPointerY = event.clientY;
            return;
          }
          hoverX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
          hoverY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
          targetTiltX = hoverY * 0.13;
          targetTiltY = hoverX * 0.18;
        };
        const stopDrag = (event: PointerEvent) => {
          if (pointerId !== event.pointerId) return;
          dragging = false;
          pointerId = null;
          canvas.classList.remove("is-dragging");
        };
        const onPointerLeave = () => {
          if (dragging) return;
          hoverX = 0;
          hoverY = 0;
          targetTiltX = 0;
          targetTiltY = 0;
        };
        addListener(canvas, "pointerdown", onPointerDown);
        addListener(canvas, "pointermove", onPointerMove);
        addListener(canvas, "pointerup", stopDrag);
        addListener(canvas, "pointercancel", stopDrag);
        addListener(canvas, "pointerleave", onPointerLeave);

        const onVisibilityChange = () => {
          pageVisible = !document.hidden;
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        cleanupCallbacks.push(() => document.removeEventListener("visibilitychange", onVisibilityChange));
        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const onMotionPreference = (event: MediaQueryListEvent) => {
          reduceMotion = event.matches;
        };
        motionPreference.addEventListener("change", onMotionPreference);
        cleanupCallbacks.push(() => motionPreference.removeEventListener("change", onMotionPreference));

        const resize = () => {
          const bounds = stage.getBoundingClientRect();
          const width = Math.max(1, bounds.width);
          const height = Math.max(1, bounds.height);
          activeRenderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        observer = new ResizeObserver(resize);
        observer.observe(stage);
        resize();
        intersectionObserver = new IntersectionObserver(([entry]) => {
          currentVisible = entry?.isIntersecting ?? false;
          updateAnimationLoop();
        }, { threshold: 0.05 });
        intersectionObserver.observe(stage);

        const render = (time: number) => {
          if (disposed || !currentVisible || !pageVisible || time - lastRender < maxRenderInterval) return;
          const delta = Math.min((time - (lastFrame || time - maxRenderInterval)) / 1000, 0.05);
          lastFrame = time;
          lastRender = time;
          elapsed += delta;

          const easing = 1 - Math.exp(-5.5 * delta);
          const idleSway = reduceMotion ? 0 : Math.sin(elapsed * 0.75) * 0.035;
          const autoTurn = reduceMotion || dragging ? 0 : Math.sin(elapsed * 0.27) * 0.12;
          laptop.rotation.x += ((-0.17 + dragTiltX + targetTiltX + idleSway) - laptop.rotation.x) * easing;
          laptop.rotation.y += ((0.34 + dragTiltY + targetTiltY + autoTurn) - laptop.rotation.y) * easing;
          laptop.position.y = -0.02 + (reduceMotion ? 0 : Math.sin(elapsed * 0.85) * 0.055);
          camera.position.lerp(cameraGoal, easing);
          lookCurrent.lerp(lookGoal, easing);
          cameraRoll += (cameraRollGoal - cameraRoll) * easing;
          camera.up.set(Math.sin(cameraRoll), Math.cos(cameraRoll), 0);
          camera.lookAt(lookCurrent.x, lookCurrent.y, lookCurrent.z);
          activeRenderer.render(scene, camera);
        };
        const updateAnimationLoop = () => {
          if (!renderer || disposed) return;
          renderer.setAnimationLoop(currentVisible && pageVisible ? render : null);
        };
        updateAnimationLoop();
        activeRenderer.render(scene, camera);
        setStatus("ready");
      } catch {
        if (!disposed) setStatus("unavailable");
      }
    };

    void load();

    return () => {
      disposed = true;
      observer?.disconnect();
      intersectionObserver?.disconnect();
      cleanupCallbacks.forEach((cleanup) => cleanup());
      renderer?.setAnimationLoop(null);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer?.dispose();
    };
  }, []);

  const selectPoint = (point: Exclude<HardwarePoint, "default">) => {
    const nextPoint = activePoint === point ? null : point;
    activePointRef.current = nextPoint ?? "default";
    setActivePoint(nextPoint);
    canvasRef.current?.dispatchEvent(new CustomEvent<HardwarePoint>("hardware-showcase-focus", {
      detail: nextPoint ?? "default",
    }));
  };

  const closeCard = () => {
    activePointRef.current = "default";
    setActivePoint(null);
    canvasRef.current?.dispatchEvent(new CustomEvent<HardwarePoint>("hardware-showcase-focus", { detail: "default" }));
  };

  return (
    <div className="hero-device-scene hardware-showcase" aria-label="Interactive 3D concept laptop showcase">
      <div className="hardware-showcase-stage">
        <canvas
          ref={canvasRef}
          className="hardware-showcase-canvas"
          aria-label="Drag to orbit a procedural concept laptop. Select Display, Cooling, or Ports to inspect each area."
          role="img"
        />
        {status !== "ready" && <div className={`hardware-showcase-status ${status === "unavailable" ? "is-unavailable" : ""}`} role="status">
          {status === "loading" ? "Loading 3D hardware…" : "3D preview unavailable. Try again with WebGL enabled."}
        </div>}
        <div className="hardware-hotspots" aria-label="Explore hardware details">
          <button className={`hardware-hotspot hotspot-display ${activePoint === "display" ? "is-active" : ""}`} type="button" aria-label="Display" aria-pressed={activePoint === "display"} onClick={() => selectPoint("display")}>
            <Monitor size={14} />
          </button>
          <button className={`hardware-hotspot hotspot-cooling ${activePoint === "cooling" ? "is-active" : ""}`} type="button" aria-label="Cooling" aria-pressed={activePoint === "cooling"} onClick={() => selectPoint("cooling")}>
            <Fan size={14} />
          </button>
          <button className={`hardware-hotspot hotspot-ports ${activePoint === "ports" ? "is-active" : ""}`} type="button" aria-label="Ports" aria-pressed={activePoint === "ports"} onClick={() => selectPoint("ports")}>
            <Usb size={14} />
          </button>
        </div>
      </div>
      {activePoint && <aside className="hardware-spec-card" aria-live="polite" aria-label={`${hotspotContent[activePoint].label} concept specifications`}>
        <div className="hardware-spec-card-top"><span>CONCEPT CONFIGURATION</span><button type="button" onClick={closeCard} aria-label="Close hardware details"><X size={15} /></button></div>
        <strong>{hotspotContent[activePoint].heading}</strong>
        <p>{hotspotContent[activePoint].detail}</p>
      </aside>}
    </div>
  );
}
