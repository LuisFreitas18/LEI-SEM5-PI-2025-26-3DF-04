/**
 * Simple 3D Test Page - Debug Version
 * Minimal Three.js setup to test if WebGL is working
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const Simple3DTest = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    console.log('🧪 Starting SIMPLE 3D TEST...');

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x222222);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 30;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    console.log('✅ Renderer created');

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);

    // Lights
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(10, 10, 10);
    scene.add(light);

    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);

    // CREATE BIG RED CUBE
    const geometry = new THREE.BoxGeometry(10, 10, 10);
    const material = new THREE.MeshStandardMaterial({ 
      color: 0xff0000,
      emissive: 0x440000 // Make it glow!
    });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    console.log('🟥 BIG RED CUBE ADDED!');

    // CREATE GREEN SPHERE
    const sphereGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sphereMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x00ff00,
      emissive: 0x004400
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.position.x = -15;
    scene.add(sphere);

    console.log('🟢 GREEN SPHERE ADDED!');

    // CREATE BLUE SPHERE
    const sphere2 = new THREE.Mesh(
      new THREE.SphereGeometry(5, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0x0000ff, emissive: 0x000044 })
    );
    sphere2.position.x = 15;
    scene.add(sphere2);

    console.log('🔵 BLUE SPHERE ADDED!');

    // Animate
    const animate = () => {
      requestAnimationFrame(animate);

      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;

      sphere.rotation.y += 0.02;
      sphere2.rotation.y -= 0.02;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    console.log('🎬 Animation started! You should see a red cube and 2 spheres!');

    // Cleanup
    return () => {
      containerRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div>
      <div 
        ref={containerRef} 
        style={{ 
          width: '100vw', 
          height: '100vh', 
          position: 'fixed', 
          top: 0, 
          left: 0,
          backgroundColor: '#222'
        }} 
      />
      <div style={{
        position: 'fixed',
        top: '20px',
        left: '20px',
        color: 'white',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: '20px',
        borderRadius: '10px',
        fontFamily: 'monospace',
        zIndex: 1000
      }}>
        <h2>🧪 Simple 3D Test</h2>
        <p>You should see:</p>
        <ul>
          <li>🟥 Red rotating cube (center)</li>
          <li>🟢 Green sphere (left)</li>
          <li>🔵 Blue sphere (right)</li>
        </ul>
        <p style={{marginTop: '20px'}}>
          <strong>Controls:</strong><br/>
          • Drag to rotate<br/>
          • Scroll to zoom<br/>
          • Right-click to pan
        </p>
        <p style={{marginTop: '20px', fontSize: '12px', opacity: 0.7}}>
          Open console (F12) to see debug logs
        </p>
      </div>
    </div>
  );
};

export default Simple3DTest;
