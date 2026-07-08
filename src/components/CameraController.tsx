import { useRef, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/systems/store";
import { locations } from "@/data/locations";
import { LocationId } from "@/types";

function isNavigableHit(object: THREE.Object3D): boolean {
  let obj: THREE.Object3D | null = object;
  while (obj) {
    if (obj.userData?.isNavigable) return true;
    obj = obj.parent;
  }
  return false;
}

function getLocationCamera(locationId: LocationId) {
  const loc = locations.find((l) => l.id === locationId);
  if (!loc) return null;
  return {
    position: new THREE.Vector3(...loc.cameraPosition.position),
    target: new THREE.Vector3(...loc.cameraPosition.target),
    fov: loc.cameraPosition.fov ?? 55,
  };
}

/** Apply Y-axis orbit offset and write the final pose to the camera. */
function applyOrbitToCamera(
  camera: THREE.PerspectiveCamera,
  currentPos: THREE.Vector3,
  currentTarget: THREE.Vector3,
  orbitAngle: number
) {
  const offset = currentPos.clone().sub(currentTarget);
  const rotatedOffset = offset
    .clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitAngle);
  camera.position.copy(currentTarget).add(rotatedOffset);
  camera.lookAt(currentTarget);
}

/** Bake orbit rotation into the base position so drag doesn't snap back. */
function bakeOrbitIntoBase(
  currentPos: THREE.Vector3,
  currentTarget: THREE.Vector3,
  orbitAngle: number
) {
  if (Math.abs(orbitAngle) < 0.0001) return 0;
  const offset = currentPos.clone().sub(currentTarget);
  const rotatedOffset = offset
    .clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitAngle);
  currentPos.copy(currentTarget).add(rotatedOffset);
  return 0;
}

export function CameraController() {
  const { camera, gl, scene } = useThree();
  const currentLocation = useGameStore((s) => s.currentLocation);
  const cameraResetKey = useGameStore((s) => s.cameraResetKey);
  const setTransitioning = useGameStore((s) => s.setTransitioning);

  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const animState = useRef({
    fromPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    currentPos: new THREE.Vector3(),
    currentTarget: new THREE.Vector3(),
    fromFov: 55,
    toFov: 55,
    baseFov: 55,
    progress: 1,
    orbitAngle: 0,
    isDragging: false,
    dragPending: false,
    lastMouseX: 0,
    initialized: false,
    transitionActive: false,
  });

  const snapToLocation = (locationId: LocationId, resetOrbit = true) => {
    const locCam = getLocationCamera(locationId);
    if (!locCam) return;

    const s = animState.current;
    const cam = cameraRef.current as THREE.PerspectiveCamera;

    s.currentPos.copy(locCam.position);
    s.currentTarget.copy(locCam.target);
    s.toPos.copy(locCam.position);
    s.toTarget.copy(locCam.target);
    s.fromPos.copy(locCam.position);
    s.fromTarget.copy(locCam.target);
    s.fromFov = locCam.fov;
    s.toFov = locCam.fov;
    s.baseFov = locCam.fov;
    s.progress = 1;
    s.transitionActive = false;

    if (resetOrbit) {
      s.orbitAngle = 0;
    }

    cam.fov = locCam.fov;
    cam.updateProjectionMatrix();
    applyOrbitToCamera(cam, s.currentPos, s.currentTarget, s.orbitAngle);
    setTransitioning(false);
  };

  // One-time init from saved location
  useEffect(() => {
    const cam = cameraRef.current as THREE.PerspectiveCamera;
    cam.near = 0.1;
    cam.far = 250;
    cam.updateProjectionMatrix();

    if (!animState.current.initialized) {
      animState.current.initialized = true;
      snapToLocation(currentLocation);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Animate on location change
  useEffect(() => {
    if (!animState.current.initialized) return;

    const locCam = getLocationCamera(currentLocation);
    if (!locCam) return;

    const s = animState.current;
    const cam = cameraRef.current as THREE.PerspectiveCamera;

    // Bake orbit into base pose, then reset so each location uses its canonical view
    s.orbitAngle = bakeOrbitIntoBase(s.currentPos, s.currentTarget, s.orbitAngle);
    s.orbitAngle = 0;

    s.fromPos.copy(s.currentPos);
    s.fromTarget.copy(s.currentTarget);
    s.toPos.copy(locCam.position);
    s.toTarget.copy(locCam.target);
    s.fromFov = cam.fov;
    s.toFov = locCam.fov;
    s.baseFov = locCam.fov;
    s.progress = 0;
    s.transitionActive = true;
  }, [currentLocation]);

  // Reset on game reset
  useEffect(() => {
    if (cameraResetKey === 0 || !animState.current.initialized) return;
    snapToLocation(currentLocation);
  }, [cameraResetKey, currentLocation]);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);

  // Orbit drag — skip when pressing on a navigable cell surface
  useEffect(() => {
    const canvas = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;

      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera as THREE.PerspectiveCamera);
      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.some((hit) => isNavigableHit(hit.object))) return;

      const s = animState.current;
      s.dragPending = true;
      s.isDragging = false;
      s.lastMouseX = e.clientX;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const s = animState.current;
      if (!s.isDragging && !s.dragPending) return;

      s.isDragging = false;
      s.dragPending = false;

      // Persist orbit into base pose so view doesn't snap back
      s.orbitAngle = bakeOrbitIntoBase(s.currentPos, s.currentTarget, s.orbitAngle);

      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const s = animState.current;
      if (!s.dragPending && !s.isDragging) return;

      const dx = e.clientX - s.lastMouseX;

      if (!s.isDragging) {
        if (Math.abs(dx) < 4) return;
        s.isDragging = true;
        canvas.setPointerCapture(e.pointerId);
      }

      s.lastMouseX = e.clientX;

      s.orbitAngle = Math.max(
        -Math.PI / 3,
        Math.min(Math.PI / 3, s.orbitAngle + dx * 0.005)
      );
    };

    const handleWheel = (e: WheelEvent) => {
      const cam = cameraRef.current as THREE.PerspectiveCamera;
      cam.fov = Math.max(30, Math.min(80, cam.fov + e.deltaY * 0.05));
      cam.updateProjectionMatrix();
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [gl, camera, scene, raycaster, pointer]);

  useFrame((_, delta) => {
    const s = animState.current;
    const cam = cameraRef.current as THREE.PerspectiveCamera;
    const dt = Math.min(delta, 0.05);

    if (s.progress < 1) {
      const dist = s.fromPos.distanceTo(s.toPos);
      const speed = Math.max(0.55, 1.6 / Math.max(dist / 10, 1));
      s.progress = Math.min(s.progress + dt * speed, 1);

      const t = s.progress;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      s.currentPos.lerpVectors(s.fromPos, s.toPos, ease);
      s.currentTarget.lerpVectors(s.fromTarget, s.toTarget, ease);
      cam.fov = THREE.MathUtils.lerp(s.fromFov, s.toFov, ease);
      cam.updateProjectionMatrix();

      if (s.progress >= 1 && s.transitionActive) {
        s.transitionActive = false;
        setTransitioning(false);
      }
    }

    applyOrbitToCamera(cam, s.currentPos, s.currentTarget, s.orbitAngle);
  });

  return null;
}
