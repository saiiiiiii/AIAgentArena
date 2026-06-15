import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function CyberBackground({ activeSide }) {
  const mountRef = useRef(null);
  const sideRef = useRef(activeSide);
  sideRef.current = activeSide;

  useEffect(() => {
    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // ── Scene / Camera / Renderer 
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070810, 0.045);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 4.5, 11);
    camera.lookAt(0, 0, -10);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // ── Grid floor (wireframe plane, animated like a "data deck") ─
    const gridSize = 60;
    const gridDivisions = 40;
    const gridGeo = new THREE.PlaneGeometry(gridSize, gridSize, gridDivisions, gridDivisions);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x3d9fff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const grid = new THREE.Mesh(gridGeo, gridMat);
    grid.rotation.x = -Math.PI / 2.3;
    grid.position.y = -3;
    grid.position.z = -10;
    scene.add(grid);

    const gridPos = gridGeo.attributes.position;
    const basePositions = Float32Array.from(gridPos.array);

    // ── Starfield particles 
    const starCount = 900;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3 + 0] = (Math.random() - 0.5) * 80;
      starPositions[i * 3 + 1] = Math.random() * 40 - 5;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 80 - 10;
      const c = 0.35 + Math.random() * 0.4;
      starColors[i * 3 + 0] = c;
      starColors[i * 3 + 1] = c;
      starColors[i * 3 + 2] = c + 0.2;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ── Ambient + dynamic point lights 
    const ambient = new THREE.AmbientLight(0x222244, 1.2);
    scene.add(ambient);

    const pulseLight = new THREE.PointLight(0x3d9fff, 6, 60);
    pulseLight.position.set(0, 6, -5);
    scene.add(pulseLight);

    const RED = new THREE.Color(0xff3d3d);
    const BLUE = new THREE.Color(0x3d9fff);
    const NEUTRAL = new THREE.Color(0x6a6fb0);

    // ── Animation loop
    let frameId;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();

      // Wave the grid like a pulsing data surface
      for (let i = 0; i < gridPos.count; i++) {
        const x = basePositions[i * 3 + 0];
        const y = basePositions[i * 3 + 1];
        const wave = Math.sin(x * 0.25 + t * 0.8) * 0.35 + Math.cos(y * 0.2 + t * 0.6) * 0.35;
        gridPos.array[i * 3 + 2] = wave;
      }
      gridPos.needsUpdate = true;
      grid.rotation.z = Math.sin(t * 0.05) * 0.05;

      // Slowly drift the starfield
      stars.rotation.y = t * 0.012;
      stars.rotation.x = Math.sin(t * 0.05) * 0.05;

      // Color + intensity react to which side is "live"
      const side = sideRef.current;
      const targetColor = side === "red" ? RED : side === "blue" ? BLUE : NEUTRAL;
      pulseLight.color.lerp(targetColor, 0.04);
      gridMat.color.lerp(targetColor, 0.04);

      const targetIntensity = side ? 10 + Math.sin(t * 4) * 3 : 5 + Math.sin(t * 1.5) * 1.5;
      pulseLight.intensity += (targetIntensity - pulseLight.intensity) * 0.08;

      pulseLight.position.x = Math.sin(t * 0.3) * 8;

      camera.position.x = Math.sin(t * 0.08) * 1.4;
      camera.lookAt(0, 0, -10);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    // ── Resize handling ────────────
    function handleResize() {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      mount.removeChild(renderer.domElement);
      gridGeo.dispose();
      gridMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
