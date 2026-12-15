(function () {
  'use strict';

  const THREE_VERSION = '0.172.0';
  const WEBGPU_CDN = 'https://cdn.jsdelivr.net/npm/three@' + THREE_VERSION + '/build/three.webgpu.js';
  const WEBGL_CDN = 'https://cdn.jsdelivr.net/npm/three@' + THREE_VERSION + '/build/three.module.js';

  const canvas = document.getElementById('terrakopi-scene');
  const statusEl = document.getElementById('renderer-status');
  const toggleBtn = document.getElementById('toggle-motion-btn');

  if (!canvas) {
    return;
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionQuery.matches;
  let userPaused = false;
  let isTabHidden = document.hidden;
  let scrollProgress = 0;
  let smoothedScroll = 0;
  let rendererModeKey = 'initializing';
  let cleanupFns = [];

  function tr(key, fallback) {
    if (window.TerraKopiI18n && typeof window.TerraKopiI18n.t === 'function') {
      const value = window.TerraKopiI18n.t(key);
      if (value) {
        return value;
      }
    }
    return fallback;
  }

  function renderStatusLabel() {
    if (!statusEl) {
      return;
    }
    const prefix = tr('scene.statusPrefix', '3D Backdrop: ');
    let modeText = 'WebGPU';
    if (rendererModeKey === 'initializing') {
      modeText = tr('scene.initializing', 'Initializing');
    } else if (rendererModeKey === 'webgl') {
      modeText = tr('scene.webglFallback', 'WebGL Fallback');
    } else if (rendererModeKey === 'canvas2d') {
      modeText = tr('scene.canvasFallback', '2D Fallback');
    }
    statusEl.textContent = prefix + modeText;
  }

  function setStatus(modeKey) {
    rendererModeKey = modeKey;
    renderStatusLabel();
  }

  function updateToggleButton() {
    if (!toggleBtn) {
      return;
    }
    const paused = isReducedMotion || userPaused;
    toggleBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    if (isReducedMotion) {
      toggleBtn.textContent = tr('scene.reducedActive', 'Reduced Motion Active');
      toggleBtn.disabled = true;
    } else {
      toggleBtn.disabled = false;
      toggleBtn.textContent = userPaused
        ? tr('scene.resume', 'Resume 3D Motion')
        : tr('scene.pause', 'Pause 3D Motion');
    }
  }

  function computeScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  // Lightweight 2D ceramic contour fallback if WebGPU, WebGL, or CDN is unavailable.
  function startCanvas2DFallback() {
    setStatus('canvas2d');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    function draw2D() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const offsetY = (smoothedScroll - 0.5) * 140;
      const cx = w * 0.78;
      const cy = h * 0.36 - offsetY;

      ctx.strokeStyle = 'rgba(139, 134, 92, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy, 90 + i * 48, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(216, 115, 85, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.16, h * 0.72 + offsetY * 0.6, 130, 0, Math.PI * 2);
      ctx.stroke();
    }

    draw2D();
    const onScrollOrResize = function () {
      computeScrollProgress();
      smoothedScroll = scrollProgress;
      draw2D();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    cleanupFns.push(function () {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    });
  }

  function buildSculptureScene(THREE) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    const ambientLight = new THREE.AmbientLight(0xF6F0E8, 1.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xFFF6EB, 1.35);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xD87355, 0.65);
    rimLight.position.set(-6, -3, 4);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Sculptural ceramic pour-over contour ring (Olive Green).
    const oliveMat = new THREE.MeshStandardMaterial({
      color: 0x8B865C,
      roughness: 0.78,
      metalness: 0.05
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.085, 18, 72), oliveMat);
    outerRing.position.set(2.3, 0.4, -1.6);
    outerRing.rotation.set(0.55, -0.35, 0.12);
    rig.add(outerRing);

    // Warm stoneware dripper cone silhouette (Soft Beige).
    const beigeMat = new THREE.MeshStandardMaterial({
      color: 0xD3BBA3,
      roughness: 0.82,
      metalness: 0.04
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.18, 1.55, 36, 1, true), beigeMat);
    cone.position.set(2.45, 0.3, -1.1);
    cone.rotation.set(Math.PI + 0.28, 0.4, -0.18);
    rig.add(cone);

    // Terracotta glaze accent ring.
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xD87355,
      roughness: 0.62,
      metalness: 0.08
    });
    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.06, 16, 64), terracottaMat);
    accentRing.position.set(2.3, 1.02, -0.95);
    accentRing.rotation.set(Math.PI / 2 + 0.28, 0, -0.18);
    rig.add(accentRing);

    // Subtle floating roasted bean forms in deep navy/espresso.
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x262C3D,
      roughness: 0.55,
      metalness: 0.1
    });
    const beanGeo = new THREE.SphereGeometry(0.18, 16, 12);
    const beanCoords = [
      [-3.1, 1.65, -1.8, 1.35],
      [-2.4, -1.45, -1.2, 1.05],
      [0.65, -2.15, -2.1, 1.2],
      [3.35, -1.55, -1.6, 0.95],
      [-1.1, 2.35, -2.4, 1.1]
    ];

    const beans = beanCoords.map(function (cfg) {
      const mesh = new THREE.Mesh(beanGeo, beanMat);
      mesh.position.set(cfg[0], cfg[1], cfg[2]);
      mesh.scale.set(cfg[3], cfg[3] * 0.68, cfg[3] * 0.52);
      mesh.rotation.set(cfg[0], cfg[1], 0.4);
      rig.add(mesh);
      return { mesh: mesh, baseY: cfg[1], phase: cfg[0] * 1.4 };
    });

    return {
      scene: scene,
      camera: camera,
      rig: rig,
      outerRing: outerRing,
      cone: cone,
      accentRing: accentRing,
      beans: beans
    };
  }

  async function initRenderer() {
    let THREE = null;
    let renderer = null;
    let modeKey = 'webgl';

    // Try WebGPU first when the browser exposes a real GPU adapter.
    if (typeof navigator !== 'undefined' && navigator.gpu) {
      try {
        const adapter = await navigator.gpu.requestAdapter();
        if (adapter) {
          THREE = await import(WEBGPU_CDN);
          if (THREE && typeof THREE.WebGPURenderer === 'function') {
            const gpuRenderer = new THREE.WebGPURenderer({
              canvas: canvas,
              alpha: true,
              antialias: true
            });
            await gpuRenderer.init();
            renderer = gpuRenderer;
            modeKey = 'webgpu';
          }
        }
      } catch (err) {
        renderer = null;
        THREE = null;
      }
    }

    // Fallback cleanly to Three.js WebGL without throwing uncaught errors.
    if (!renderer) {
      try {
        THREE = await import(WEBGL_CDN);
        if (THREE && typeof THREE.WebGLRenderer === 'function') {
          renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'low-power'
          });
          modeKey = 'webgl';
        }
      } catch (err) {
        renderer = null;
      }
    }

    if (!renderer || !THREE) {
      startCanvas2DFallback();
      return;
    }

    setStatus(modeKey);
    const rigData = buildSculptureScene(THREE);

    function resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      rigData.camera.aspect = width / Math.max(1, height);
      rigData.camera.updateProjectionMatrix();

      // Keep sculpture gently offset on narrower mobile viewports.
      const narrow = width < 760;
      rigData.rig.scale.setScalar(narrow ? 0.72 : 1);
      rigData.rig.position.x = narrow ? -0.6 : 0;
    }

    resize();
    computeScrollProgress();
    smoothedScroll = scrollProgress;

    let elapsed = 0;
    let lastTimestamp = performance.now();
    let rafId = 0;

    function renderFrame(timestamp) {
      const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;

      const shouldAnimate = !isReducedMotion && !userPaused && !isTabHidden;
      if (shouldAnimate) {
        elapsed += dt;
        smoothedScroll += (scrollProgress - smoothedScroll) * 0.08;
      } else {
        smoothedScroll = scrollProgress;
      }

      // Scroll-responsive choreography from hero to footer.
      rigData.rig.position.y = 0.45 - smoothedScroll * 1.45;
      rigData.rig.rotation.y = smoothedScroll * 1.25 + (shouldAnimate ? elapsed * 0.14 : 0);
      rigData.rig.rotation.x = 0.08 + smoothedScroll * 0.35;

      rigData.outerRing.rotation.z = 0.12 + smoothedScroll * 1.1 + (shouldAnimate ? elapsed * 0.18 : 0);
      rigData.accentRing.rotation.z = -0.18 - smoothedScroll * 0.9;

      for (let i = 0; i < rigData.beans.length; i += 1) {
        const b = rigData.beans[i];
        const drift = shouldAnimate ? Math.sin(elapsed * 0.8 + b.phase) * 0.12 : 0;
        b.mesh.position.y = b.baseY + drift + smoothedScroll * 0.5;
        if (shouldAnimate) {
          b.mesh.rotation.y += dt * 0.25;
        }
      }

      try {
        renderer.render(rigData.scene, rigData.camera);
      } catch (err) {
        // Stop loop silently if GPU context is lost mid-session.
        if (rafId) {
          window.cancelAnimationFrame(rafId);
        }
        return;
      }

      if (shouldAnimate) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    }

    function scheduleRender() {
      if (rafId) {
        return;
      }
      lastTimestamp = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    }

    // Always draw initial static frame immediately (even when reduced-motion is active).
    renderFrame(performance.now());
    if (!isReducedMotion && !userPaused) {
      scheduleRender();
    }

    const onScroll = function () {
      computeScrollProgress();
      if (isReducedMotion || userPaused) {
        renderFrame(performance.now());
      } else {
        scheduleRender();
      }
    };

    const onResize = function () {
      resize();
      renderFrame(performance.now());
    };

    const onVisibility = function () {
      isTabHidden = document.hidden;
      if (!isTabHidden && !isReducedMotion && !userPaused) {
        scheduleRender();
      }
    };

    const onToggle = function () {
      if (isReducedMotion) {
        return;
      }
      userPaused = !userPaused;
      updateToggleButton();
      if (!userPaused) {
        scheduleRender();
      }
    };

    const onReducedMotionChange = function (event) {
      isReducedMotion = event.matches;
      updateToggleButton();
      renderFrame(performance.now());
      if (!isReducedMotion && !userPaused) {
        scheduleRender();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    if (toggleBtn) {
      toggleBtn.addEventListener('click', onToggle);
    }
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    }

    cleanupFns.push(function () {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }

  window.addEventListener('terrakopi:langchange', function () {
    renderStatusLabel();
    updateToggleButton();
  });

  renderStatusLabel();
  updateToggleButton();
  initRenderer();
})();
