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

  function getCappedPixelRatio() {
    const cap = window.innerWidth < 768 ? 1.5 : 1.75;
    return Math.min(window.devicePixelRatio || 1, cap);
  }

  // Lightweight 2D ceramic contour fallback if WebGPU, WebGL, or CDN is unavailable.
  function startCanvas2DFallback() {
    setStatus('canvas2d');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let pendingFrame = 0;

    function draw2D() {
      pendingFrame = 0;
      const dpr = getCappedPixelRatio();
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const offsetY = (smoothedScroll - 0.5) * 140;
      const cx = w * 0.8;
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
      ctx.arc(w * 0.14, h * 0.72 + offsetY * 0.6, 130, 0, Math.PI * 2);
      ctx.stroke();
    }

    computeScrollProgress();
    smoothedScroll = scrollProgress;
    draw2D();

    const onScrollOrResize = function () {
      if (isReducedMotion || userPaused) {
        return;
      }
      computeScrollProgress();
      smoothedScroll = scrollProgress;
      if (!pendingFrame) {
        pendingFrame = window.requestAnimationFrame(draw2D);
      }
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    cleanupFns.push(function () {
      if (pendingFrame) {
        window.cancelAnimationFrame(pendingFrame);
      }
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
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.085, 18, 72), oliveMat);
    outerRing.position.set(2.5, 0.4, -1.6);
    outerRing.rotation.set(0.55, -0.35, 0.12);
    rig.add(outerRing);

    // Warm stoneware dripper cone silhouette (Soft Beige).
    const beigeMat = new THREE.MeshStandardMaterial({
      color: 0xD3BBA3,
      roughness: 0.82,
      metalness: 0.04
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.58, 36, 1, true), beigeMat);
    cone.position.set(2.65, 0.3, -1.1);
    cone.rotation.set(Math.PI + 0.28, 0.4, -0.18);
    rig.add(cone);

    // Terracotta glaze accent ring.
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xD87355,
      roughness: 0.62,
      metalness: 0.08
    });
    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 16, 64), terracottaMat);
    accentRing.position.set(2.5, 1.04, -0.95);
    accentRing.rotation.set(Math.PI / 2 + 0.28, 0, -0.18);
    rig.add(accentRing);

    // Subtle roasted bean forms balanced across left and right edges on wide screens.
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x262C3D,
      roughness: 0.55,
      metalness: 0.1
    });
    const beanGeo = new THREE.SphereGeometry(0.19, 16, 12);
    const beanCoords = [
      [-3.7, 1.65, -1.7, 1.35],
      [-3.0, -1.45, -1.2, 1.08],
      [0.45, -2.2, -2.1, 1.18],
      [3.75, -1.55, -1.5, 1.0],
      [-1.55, 2.35, -2.3, 1.12]
    ];

    const beans = beanCoords.map(function (cfg) {
      const mesh = new THREE.Mesh(beanGeo, beanMat);
      mesh.position.set(cfg[0], cfg[1], cfg[2]);
      mesh.scale.set(cfg[3], cfg[3] * 0.68, cfg[3] * 0.52);
      mesh.rotation.set(cfg[0], cfg[1], 0.4);
      rig.add(mesh);
      return { mesh: mesh, baseY: cfg[1], baseRotY: cfg[1], phase: cfg[0] * 1.4 };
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

    function applyViewportFraming() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(getCappedPixelRatio());
      renderer.setSize(width, height, false);
      rigData.camera.aspect = width / Math.max(1, height);
      rigData.camera.updateProjectionMatrix();

      if (width < 768) {
        rigData.rig.scale.setScalar(0.72);
        rigData.rig.position.x = -0.65;
      } else if (width >= 1200) {
        // Fill wide laptop and desktop margins evenly without crowding central copy.
        rigData.rig.scale.setScalar(1.16);
        rigData.rig.position.x = 0.25;
      } else {
        rigData.rig.scale.setScalar(1);
        rigData.rig.position.x = 0;
      }
    }

    function applyScrollPose(progress) {
      rigData.rig.position.y = 0.45 - progress * 1.45;
      rigData.rig.rotation.y = progress * 1.35;
      rigData.rig.rotation.x = 0.08 + progress * 0.35;
      rigData.outerRing.rotation.z = 0.12 + progress * 1.2;
      rigData.accentRing.rotation.z = -0.18 - progress * 0.95;

      for (let i = 0; i < rigData.beans.length; i += 1) {
        const b = rigData.beans[i];
        b.mesh.position.y = b.baseY + Math.sin(progress * Math.PI * 2 + b.phase) * 0.14 + progress * 0.52;
        b.mesh.rotation.y = b.baseRotY + progress * 1.4;
      }
    }

    function drawOnce() {
      applyScrollPose(smoothedScroll);
      try {
        renderer.render(rigData.scene, rigData.camera);
      } catch (err) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    }

    let rafId = 0;

    // Pause-on-idle loop: runs only while smoothedScroll catches up after scroll events.
    function stepSettle() {
      rafId = 0;
      if (isReducedMotion || userPaused || document.hidden) {
        return;
      }

      const delta = scrollProgress - smoothedScroll;
      if (Math.abs(delta) <= 0.0008) {
        smoothedScroll = scrollProgress;
        drawOnce();
        return;
      }

      smoothedScroll += delta * 0.14;
      drawOnce();
      rafId = window.requestAnimationFrame(stepSettle);
    }

    function triggerSettle() {
      if (isReducedMotion || userPaused || document.hidden) {
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(stepSettle);
      }
    }

    applyViewportFraming();
    computeScrollProgress();
    smoothedScroll = scrollProgress;
    // Render one initial frame on load, then stay idle until scroll or resize.
    drawOnce();

    const onScroll = function () {
      computeScrollProgress();
      triggerSettle();
    };

    const onResize = function () {
      applyViewportFraming();
      computeScrollProgress();
      if (isReducedMotion || userPaused) {
        drawOnce();
      } else {
        smoothedScroll = scrollProgress;
        drawOnce();
      }
    };

    const onToggle = function () {
      if (isReducedMotion) {
        return;
      }
      userPaused = !userPaused;
      updateToggleButton();
      if (userPaused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!userPaused) {
        computeScrollProgress();
        triggerSettle();
      }
    };

    const onReducedMotionChange = function (event) {
      isReducedMotion = event.matches;
      updateToggleButton();
      if (isReducedMotion && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if (toggleBtn) {
      toggleBtn.addEventListener('click', onToggle);
    }
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    }

    cleanupFns.push(function () {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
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
