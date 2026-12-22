import React, { useEffect, useRef } from 'react';

function makeSymbolGeometry(THREE, kind) {
  const segments = [];
  const addPath = (points, closed = false) => {
    for (let i = 1; i < points.length; i += 1) segments.push([points[i - 1], points[i]]);
    if (closed && points.length > 2) segments.push([points[points.length - 1], points[0]]);
  };
  const curve = (at, steps = 48, closed = false) => {
    addPath(Array.from({ length: steps + 1 }, (_, i) => at(i / steps)), closed);
  };
  const circle = (x, y, radius, steps = 40) => curve((t) => {
    const angle = t * Math.PI * 2;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  }, steps, true);
  const polygon = (points) => addPath(points, true);
  const rotated = (points, angle, cx = 0, cy = 0) => points.map(([x, y]) => [
    cx + x * Math.cos(angle) - y * Math.sin(angle),
    cy + x * Math.sin(angle) + y * Math.cos(angle)
  ]);
  const quadratic = (start, control, end, steps = 24) => Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const inverse = 1 - t;
    return [
      inverse * inverse * start[0] + 2 * inverse * t * control[0] + t * t * end[0],
      inverse * inverse * start[1] + 2 * inverse * t * control[1] + t * t * end[1]
    ];
  });

  if (kind === 'sacred-geometry') {
    circle(0, 0, .84);
    circle(0, 0, .48);
    circle(0, 0, .12);
    for (let i = 0; i < 6; i += 1) {
      const angle = i * Math.PI / 3;
      circle(Math.cos(angle) * .34, Math.sin(angle) * .34, .34, 32);
    }
    polygon(rotated([[0, .84], [.73, .42], [.73, -.42], [0, -.84], [-.73, -.42], [-.73, .42]], Math.PI / 6));
  } else if (kind === 'mandala') {
    circle(0, 0, .88);
    circle(0, 0, .62);
    circle(0, 0, .2);
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI / 6;
      const petal = Array.from({ length: 25 }, (_, n) => {
        const t = n / 24;
        const radius = .22 + .58 * Math.sin(Math.PI * t);
        const spread = .23 * Math.sin(Math.PI * t);
        return [radius * Math.cos(angle + spread), radius * Math.sin(angle + spread)];
      });
      addPath(petal);
      addPath(petal.map(([x, y]) => [x * Math.cos(-2 * .23) - y * Math.sin(-2 * .23), x * Math.sin(-2 * .23) + y * Math.cos(-2 * .23)]));
    }
  } else if (kind === 'sun-crescent') {
    circle(-.43, .12, .28);
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI / 6;
      const start = [-.43 + Math.cos(angle) * .38, .12 + Math.sin(angle) * .38];
      const end = [-.43 + Math.cos(angle) * .54, .12 + Math.sin(angle) * .54];
      addPath([start, end]);
    }
    curve((t) => {
      const angle = Math.PI * .62 + t * Math.PI * 1.76;
      return [.43 + Math.cos(angle) * .37, .1 + Math.sin(angle) * .48];
    }, 64);
    curve((t) => [.43 + .12 * Math.cos(Math.PI * .5 + t * Math.PI), .1 + .48 * Math.sin(Math.PI * .5 + t * Math.PI)], 32);
    circle(.43, .1, .61, 48);
  } else if (kind === 'lunar-phases') {
    for (let i = 0; i < 5; i += 1) {
      const x = (i - 2) * .39;
      circle(x, 0, .19, 32);
      if (i > 0 && i < 4) {
        const width = Math.abs(2 - i) * .11;
        curve((t) => [x + Math.cos(Math.PI * (.5 + t)) * width, Math.sin(Math.PI * (.5 + t)) * .19], 24);
      }
    }
    curve((t) => [-.92 + 1.84 * t, -.38 - .05 * Math.sin(t * Math.PI)], 24);
    curve((t) => [-.92 + 1.84 * t, .38 + .05 * Math.sin(t * Math.PI)], 24);
  } else if (kind === 'orbital-triangle') {
    circle(0, 0, .82);
    circle(0, 0, .42);
    polygon([[-.7, -.42], [.7, -.42], [0, .78]]);
    polygon([[-.7, .42], [.7, .42], [0, -.78]]);
    curve((t) => [.92 * Math.cos(t * Math.PI * 2), .36 * Math.sin(t * Math.PI * 2)], 72, true);
  } else if (kind === 'lotus') {
    for (let i = -2; i <= 2; i += 1) {
      const angle = i * .29;
      const tip = [Math.sin(angle) * .66, -.66 + Math.abs(i) * .06];
      const left = quadratic([0, .48], [-.28, .05], tip);
      const right = quadratic(tip, [.28, .05], [0, .48]);
      addPath(left);
      addPath(right);
    }
    addPath(quadratic([-.77, .44], [-.38, .22], [0, .48]));
    addPath(quadratic([0, .48], [.38, .22], [.77, .44]));
    addPath(quadratic([-.72, .52], [0, .76], [.72, .52]));
    curve((t) => [-.26 + .52 * t, .72 + .08 * Math.sin(t * Math.PI)], 22);
  } else if (kind === 'mystic-eye') {
    addPath(quadratic([-.88, 0], [-.37, .54], [0, 0], 36));
    addPath(quadratic([0, 0], [.37, -.54], [.88, 0], 36));
    addPath(quadratic([.88, 0], [.37, .54], [0, 0], 36));
    addPath(quadratic([0, 0], [-.37, -.54], [-.88, 0], 36));
    circle(0, 0, .23, 36);
    circle(0, 0, .075, 24);
    for (let i = 0; i < 9; i += 1) {
      const angle = Math.PI + i * Math.PI / 8;
      addPath([[Math.cos(angle) * .72, Math.sin(angle) * .72], [Math.cos(angle) * .96, Math.sin(angle) * .96]]);
    }
  } else if (kind === 'constellation') {
    const stars = [[-.78, .35], [-.42, .62], [-.1, .18], [.18, .45], [.48, .12], [.78, .38], [.35, -.42], [-.33, -.48]];
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 2]].forEach(([a, b]) => addPath([stars[a], stars[b]]));
    stars.forEach(([x, y], i) => {
      circle(x, y, i % 3 === 0 ? .045 : .025, 12);
      addPath([[x - .08, y], [x + .08, y]]);
      addPath([[x, y - .08], [x, y + .08]]);
    });
  } else {
    circle(0, 0, .78);
    polygon([[0, .86], [.75, -.48], [-.75, -.48]]);
    polygon([[0, -.86], [.75, .48], [-.75, .48]]);
    polygon([[-.52, -.52], [.52, -.52], [.52, .52], [-.52, .52]]);
    circle(0, 0, .15, 24);
    addPath([[-.9, 0], [-.7, 0]]);
    addPath([[.7, 0], [.9, 0]]);
    addPath([[0, -.9], [0, -.7]]);
    addPath([[0, .7], [0, .9]]);
  }

  const positions = [];
  const colors = [];
  const addStrip = (start, end, normal, low, high, lowAlpha, highAlpha) => {
    const offsetPoint = (point, side) => [point[0] + normal[0] * side * .016, point[1] + normal[1] * side * .016, 0];
    const a = offsetPoint(start, low);
    const b = offsetPoint(start, high);
    const c = offsetPoint(end, high);
    const d = offsetPoint(end, low);
    [[a, lowAlpha], [b, highAlpha], [c, highAlpha], [a, lowAlpha], [c, highAlpha], [d, lowAlpha]].forEach(([point, alpha]) => {
      positions.push(point[0], point[1], point[2]);
      colors.push(1, 1, 1, alpha);
    });
  };
  segments.forEach(([start, end]) => {
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const length = Math.hypot(dx, dy) || 1;
    const normal = [-dy / length, dx / length];
    addStrip(start, end, normal, -1, -.34, 0, .86);
    addStrip(start, end, normal, -.34, .34, .86, .86);
    addStrip(start, end, normal, .34, 1, .86, 0);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export default function SymbolicAtmosphere() {
  const host = useRef(null);
  useEffect(() => {
    let frame = 0;
    let renderer;
    let scene;
    let camera;
    let sharedGeometries = [];
    let disposed = false;
    let inView = false;
    let lastRender = 0;
    let startTime = 0;
    let resizeObserver;
    let visibilityObserver;
    let updateRendering;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lowPower = window.matchMedia('(max-width: 700px)');
    if (reducedMotion.matches || lowPower.matches) return undefined;

    import('three').then((THREE) => {
      if (disposed || !host.current) return;
      const width = host.current.clientWidth;
      const height = host.current.clientHeight;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      renderer.setSize(width, height);
      host.current.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
      camera.position.z = 10;
      const ambientLight = new THREE.AmbientLight(0x85683f, .78);
      const amberLight = new THREE.PointLight(0xe1a54e, 1.2, 22, 2);
      const inkLight = new THREE.PointLight(0x713921, .5, 18, 2);
      amberLight.position.set(3.2, 1.8, 4);
      inkLight.position.set(-3.2, -1.6, 3.5);
      scene.add(ambientLight, amberLight, inkLight);

      const types = [
        'sacred-geometry', 'mandala', 'sun-crescent', 'lunar-phases', 'orbital-triangle',
        'lotus', 'mystic-eye', 'constellation', 'alchemy', 'sacred-geometry',
        'mandala', 'sun-crescent', 'lunar-phases', 'orbital-triangle', 'lotus',
        'mystic-eye', 'constellation', 'alchemy'
      ];
      const geometries = new Map();
      sharedGeometries = [];
      const colors = [0xe1a54e, 0x9c6c31, 0xc89245];
      const symbols = types.map((type, index) => {
        if (!geometries.has(type)) {
          const sharedGeometry = makeSymbolGeometry(THREE, type);
          geometries.set(type, sharedGeometry);
          sharedGeometries.push(sharedGeometry);
        }
        const foreground = index === 4 || index === 13;
        const depth = foreground ? 1.6 + Math.random() * .55 : -1.9 + Math.random() * 3.2;
        const color = colors[index % colors.length];
        const geometry = geometries.get(type).clone();
        const material = new THREE.MeshLambertMaterial({
          color,
          vertexColors: true,
          opacity: .25 + Math.random() * .06,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false
        });
        const mesh = new THREE.Mesh(geometry, material);
        const position = (index * .61803398875 + Math.random() * .11) % 1;
        const vertical = (index * .41421356237 + Math.random() * .2) % 1;
        const large = index === 4 || index === 13;
        mesh.scale.setScalar(large ? .64 + Math.random() * .12 : .2 + Math.random() * .3);
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        mesh.userData = {
          x: position,
          y: vertical,
          depth,
          phase: Math.random(),
          period: 27 + Math.random() * 25,
          speedX: (Math.random() * .0024 + .0007) * (Math.random() < .5 ? -1 : 1),
          speedY: (Math.random() * .0018 + .0004) * (Math.random() < .5 ? -1 : 1),
          swayX: .025 + Math.random() * .055,
          swayY: .025 + Math.random() * .06,
          swaySpeed: .12 + Math.random() * .17,
          spinX: (Math.random() * .035 + .008) * (Math.random() < .5 ? -1 : 1),
          spinY: (Math.random() * .045 + .01) * (Math.random() < .5 ? -1 : 1),
          spinZ: (Math.random() * .03 + .006) * (Math.random() < .5 ? -1 : 1),
          baseRotation: { x: mesh.rotation.x, y: mesh.rotation.y, z: mesh.rotation.z },
          baseOpacity: material.opacity,
          color: new THREE.Color(color),
          softColor: new THREE.Color(0x9c6c31),
          vertexCount: geometry.attributes.position.count
        };
        scene.add(mesh);
        return mesh;
      });

      const modulo = (value) => ((value % 1) + 1) % 1;
      const smoothstep = (edge0, edge1, value) => {
        const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      };
      startTime = performance.now();
      const animate = (time) => {
        frame = 0;
        if (disposed || !inView || document.visibilityState !== 'visible') return;
        if (time - lastRender >= 1000 / 30) {
          const elapsed = (time - startTime) / 1000;
          amberLight.position.set(3.2 + Math.sin(elapsed * .12) * 1.1, 1.8 + Math.cos(elapsed * .1) * .55, 4);
          inkLight.position.set(-3.2 + Math.cos(elapsed * .09) * .8, -1.6 + Math.sin(elapsed * .11) * .5, 3.5);
          symbols.forEach((symbol) => {
            const data = symbol.userData;
            const depth = data.depth + Math.sin(elapsed * data.swaySpeed + data.phase * 6.28) * .42;
            const cycle = modulo(elapsed / data.period + data.phase);
            const nx = modulo(data.x + elapsed * data.speedX + Math.sin(elapsed * data.swaySpeed + data.phase) * data.swayX);
            const ny = modulo(data.y + elapsed * data.speedY + Math.cos(elapsed * data.swaySpeed + data.phase) * data.swayY);
            const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - depth);
            symbol.position.set((nx - .5) * viewHeight * camera.aspect, (ny - .5) * viewHeight, depth);
            symbol.rotation.x = data.baseRotation.x + elapsed * data.spinX;
            symbol.rotation.y = data.baseRotation.y + elapsed * data.spinY;
            symbol.rotation.z = data.baseRotation.z + elapsed * data.spinZ;
            const reveal = smoothstep(.015, .42, cycle);
            const fadeIn = smoothstep(0, .045, cycle);
            const fadeOut = 1 - smoothstep(.82, 1, cycle);
            const edgeFade = smoothstep(0, .12, nx) * (1 - smoothstep(.88, 1, nx)) * smoothstep(0, .1, ny) * (1 - smoothstep(.9, 1, ny));
            const foregroundFade = 1 - smoothstep(.2, 2.5, depth) * .68;
            const nearSoftness = smoothstep(-.2, 2.4, depth);
            symbol.geometry.setDrawRange(0, Math.floor(reveal * data.vertexCount / 3) * 3);
            symbol.material.opacity = data.baseOpacity * fadeIn * fadeOut * edgeFade * foregroundFade;
            symbol.material.color.copy(data.color).lerp(data.softColor, nearSoftness * .55);
          });
          renderer.render(scene, camera);
          lastRender = time;
        }
        frame = window.requestAnimationFrame(animate);
      };
      updateRendering = () => {
        const shouldRender = inView && document.visibilityState === 'visible' && !lowPower.matches && !reducedMotion.matches;
        if (shouldRender && !frame) frame = window.requestAnimationFrame(animate);
        if (!shouldRender && frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
      };
      lowPower.addEventListener('change', updateRendering);
      reducedMotion.addEventListener('change', updateRendering);
      visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updateRendering();
      }, { threshold: 0 });
      visibilityObserver.observe(host.current);
      document.addEventListener('visibilitychange', updateRendering);
      resizeObserver = new ResizeObserver(([entry]) => {
        const { width: nextWidth, height: nextHeight } = entry.contentRect;
        if (!nextWidth || !nextHeight || !renderer) return;
        renderer.setSize(nextWidth, nextHeight, false);
        camera.aspect = nextWidth / nextHeight;
        camera.updateProjectionMatrix();
      });
      resizeObserver.observe(host.current);
    }).catch((error) => {
      if (!disposed) console.error('Unable to load the Three.js hero atmosphere.', error);
    });

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', updateRendering);
      lowPower.removeEventListener('change', updateRendering);
      reducedMotion.removeEventListener('change', updateRendering);
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      scene?.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      sharedGeometries.forEach((geometry) => geometry.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement?.remove();
      }
    };
  }, []);
  return <div ref={host} className="hero-atmosphere" aria-hidden="true" />;
}
