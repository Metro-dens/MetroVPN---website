(() => {
  const heroStage = document.getElementById('hero-stage');
  const heroCanvases = document.getElementById('hero-canvases');
  const idleCue = document.getElementById('hero-idle-cue');
  const skipBtn = document.getElementById('hero-skip-btn');
  const idleVideo = document.getElementById('idle-video');
  const video = document.getElementById('wolf-video');
  const canvas = document.getElementById('ascii-canvas');
  const jpCanvas = document.getElementById('jp-canvas');
  const storyCanvas = document.getElementById('story-canvas');
  const cursorCanvas = document.getElementById('cursor-canvas');

  if (!heroStage || !canvas || !jpCanvas || !storyCanvas || !cursorCanvas || !idleVideo || !video) {
    return;
  }

  const ctx = canvas.getContext('2d');
  const jpCtx = jpCanvas.getContext('2d');
  const storyCtx = storyCanvas.getContext('2d');
  const cursorCtx = cursorCanvas.getContext('2d');

  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  const trackCanvas = document.createElement('canvas');
  const trackCtx = trackCanvas.getContext('2d', { willReadFrequently: true });
  trackCanvas.width = 64;
  trackCanvas.height = 36;

  const CONFIG = {
    chars: ' .:-=+*#%@',
    columns: 180,
    blackThreshold: 26,
    contrast: 1.38,
    eyeSharpness: 0.72,
    colorMode: '#ff1e3a',
    subTextColor: '#ff1e3a',
    bottomCrop: 0.135,
    idlePlaybackRate: 0.5,
    scrollSmoothing: 0.14,
    scrollStartPx: 12,
  };

  // Metro Dens VPN Hero Story Copy (Option A — Tactical & Direct)
  const SCENES = {
    act1: {
      side: 'right',
      headline: 'METRO DENS VPN',
      subLines: [
        'Unrestricted Singapore tunnels built',
        'for Dialog, Mobitel, SLT & Hutch.',
        'Zero throttling. Zero balance drain.',
      ],
    },
    act2: {
      side: 'left',
      headline: 'PURE SPEED.',
      subLines: [
        'VLESS, Trojan & native ECH stealth',
        'with instant bot delivery in 60s.',
        'Starting from Rs. 150 / 100 GB.',
      ],
    },
  };

  const JP_CHARS = [
    '狼', '影', '闇', '紅', '風', '速', '零', '夜', '牙', '響',
    '光', '無', '界', '線', '電', '波', '静', '霧', '刃', '脈',
    'ア', 'カ', 'サ', 'タ', 'ナ', 'ハ', 'マ', 'ヤ', 'ラ', 'ワ',
    'メ', 'ト', 'ロ', 'ネ', 'シ', 'キ', 'リ', 'ノ', 'ミ', 'セ',
  ];

  const DECODE_POOL = '狼影闇紅風速零夜牙響光無界線電アカサタナハマヤラワメトロネシキリ01#$%';

  const NET_TOKENS = [
    'TCP', 'UDP', '443', 'DNS', 'VPN', 'AES', '256', 'TLS', 'SYN', 'ACK',
    'SSH', 'MTU', 'BGP', 'NAT', 'SHA', 'SSL', 'IP6', 'RTT', 'PKT', 'HOP',
    'ECH', 'MAC', 'TTL', 'CRC', 'ECC', 'RSA', '::1', '0x7F', '0xA9', '0xE4',
    '0x1C', '0xFF', '0x3B', '0x9D', '8080', '10.8', '127', '55813', '52',
    '80', '22', 'F8', 'C3', '9B', '4D', 'A0', '7E', '01', '10', 'FF',
    'E6', 'B2', '#4F', '#9A', '#C1',
  ];
  const HASH_CHARS = '0123456789abcdefABCDEF#:%/x';

  let cols = CONFIG.columns;
  let rows = 0;
  let cellW = 0;
  let cellH = 0;
  let dpr = window.devicePixelRatio || 1;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let smoothCenterX = 0.5;

  let wolfScreenX = viewW * 0.5;
  let wolfScreenY = viewH * 0.5;

  let mode = 'idle';
  let targetProgress = 0;
  let smoothProgress = 0;
  let isSeeking = false;
  let seekWatchdog = 0;
  let needsRender = true;
  let lastIdleDrawnTime = -1;
  let lastScrollDrawnTime = -1;
  let scrollVideoPrimed = false;
  let isPageVisible = !document.hidden;
  let heroInView = true;
  let overlayOpen = false;
  let rafId = 0;
  let asciiScaleX = 1;
  let storyHasContent = false;
  let cursorWasCleared = false;
  let cursorSettled = false;

  let wolfLumGrid = new Uint8Array(0);
  let sharpLumBuf = new Float32Array(0);
  let jpGlyphs = [];
  let act1Letters = [];
  let act2Letters = [];
  let absorbSparks = [];

  const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hwCores = navigator.hardwareConcurrency || 4;
  const devMem = navigator.deviceMemory || 4;
  const isTouchDevice = !hasFinePointer || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  let isMobileView = window.innerWidth < 768;
  const isLowPower = hwCores <= 2 || devMem <= 2 || prefersReducedMotion;

  function getAdaptiveColumns() {
    if (viewW < 520) return isLowPower ? 76 : 92;
    if (viewW < 820) return isLowPower ? 104 : 124;
    if (viewW < 1100 || isLowPower) return 144;
    return CONFIG.columns;
  }

  const neonHaloSprite = document.createElement('canvas');
  neonHaloSprite.width = 128;
  neonHaloSprite.height = 128;
  (() => {
    const hCtx = neonHaloSprite.getContext('2d');
    const g = hCtx.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 25, 58, 0.34)');
    g.addColorStop(0.35, 'rgba(235, 5, 42, 0.16)');
    g.addColorStop(0.68, 'rgba(195, 0, 30, 0.05)');
    g.addColorStop(1, 'rgba(160, 0, 20, 0)');
    hCtx.fillStyle = g;
    hCtx.fillRect(0, 0, 128, 128);
  })();

  const neonGlyphCache = new Map();
  const NEON_CACHE_MAX = 512;

  function getNeonGlyphSprite(ch, weight, family, sizePx, intense) {
    const qSize = sizePx >= 28 ? 48 : 24;
    const tier = intense ? 1 : 0;
    const key = `${ch}|${weight}|${family}|${qSize}|${tier}`;
    let entry = neonGlyphCache.get(key);
    if (entry) return entry;

    const blurOuter = intense ? Math.min(28, Math.round(qSize * 0.72 + 10)) : Math.min(18, Math.round(qSize * 0.52 + 6));
    const blurInner = intense ? Math.min(12, Math.round(qSize * 0.30 + 4)) : Math.min(8, Math.round(qSize * 0.22 + 3));
    const pad = blurOuter + 8;

    const fontStr = `${weight} ${qSize}px ${family}`;
    const sprite = document.createElement('canvas');
    const sCtx = sprite.getContext('2d');
    sCtx.font = fontStr;
    const m = sCtx.measureText(ch);
    const textW = Math.ceil(Math.max(m.width, qSize * 0.7));
    const textH = Math.ceil(qSize * 1.35);

    const cssW = textW + pad * 2;
    const cssH = textH + pad * 2;
    const sprDpr = isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    sprite.width = Math.max(2, Math.ceil(cssW * sprDpr));
    sprite.height = Math.max(2, Math.ceil(cssH * sprDpr));

    sCtx.setTransform(sprDpr, 0, 0, sprDpr, 0, 0);
    sCtx.font = fontStr;
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    const cx = cssW * 0.5;
    const cy = cssH * 0.5;

    sCtx.globalCompositeOperation = 'lighter';
    sCtx.globalAlpha = intense ? 0.68 : 0.48;
    sCtx.fillStyle = '#ff0a2e';
    sCtx.shadowColor = '#ff0a2e';
    sCtx.shadowBlur = blurOuter;
    sCtx.fillText(ch, cx, cy);

    sCtx.globalAlpha = intense ? 0.92 : 0.78;
    sCtx.fillStyle = CONFIG.colorMode;
    sCtx.shadowColor = CONFIG.colorMode;
    sCtx.shadowBlur = blurInner;
    sCtx.fillText(ch, cx, cy);

    sCtx.globalCompositeOperation = 'source-over';
    sCtx.globalAlpha = 1;
    sCtx.fillStyle = CONFIG.colorMode;
    sCtx.shadowColor = CONFIG.colorMode;
    sCtx.shadowBlur = 2;
    sCtx.fillText(ch, cx, cy);

    entry = { canvas: sprite, cssW, cssH, qSize };
    if (neonGlyphCache.size >= NEON_CACHE_MAX) {
      const firstKey = neonGlyphCache.keys().next().value;
      neonGlyphCache.delete(firstKey);
    }
    neonGlyphCache.set(key, entry);
    return entry;
  }

  const mouse = {
    x: -9999,
    y: -9999,
    active: false,
    overButton: false,
  };

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const ASCII_LUT = new Array(256);
  (() => {
    const ramp = CONFIG.chars;
    const rampLen = ramp.length;
    const maxIdx = rampLen - 1;
    const invSpan = 1 / (255 - CONFIG.blackThreshold);
    const invContrast = 1 / CONFIG.contrast;
    for (let lum = 0; lum < 256; lum++) {
      if (lum <= CONFIG.blackThreshold) {
        ASCII_LUT[lum] = ' ';
      } else {
        let norm = (lum - CONFIG.blackThreshold) * invSpan;
        if (norm > 1) norm = 1;
        norm = Math.pow(norm, invContrast);
        let idx = (norm * rampLen) | 0;
        if (idx > maxIdx) idx = maxIdx;
        ASCII_LUT[lum] = ramp[idx];
      }
    }
  })();

  function isWolfAt(px, py, padPx) {
    if (!wolfLumGrid.length || cols <= 0 || rows <= 0) return false;
    const sx = canvas.width / Math.max(1, viewW);
    const sy = canvas.height / Math.max(1, viewH);
    const gx = Math.floor((px * sx) / cellW);
    const gy = Math.floor((py * sy) / cellH);
    const padX = Math.max(1, Math.ceil((padPx * sx) / Math.max(1, cellW)));
    const padY = Math.max(1, Math.ceil((padPx * sy) / Math.max(1, cellH)));
    const minX = Math.max(0, gx - padX);
    const maxX = Math.min(cols - 1, gx + padX);
    const minY = Math.max(0, gy - padY);
    const maxY = Math.min(rows - 1, gy + padY);
    const thresh = CONFIG.blackThreshold + 4;

    for (let y = minY; y <= maxY; y++) {
      const rowOff = y * cols;
      for (let x = minX; x <= maxX; x++) {
        if (wolfLumGrid[rowOff + x] > thresh) return true;
      }
    }
    return false;
  }

  function buildSceneLetters(scene) {
    const letters = [];
    const isRight = scene.side === 'right';
    const narrow = viewW < 720;
    const sidePad = narrow ? 18 : Math.round(viewW * 0.05);
    const maxBlockW = narrow ? (viewW - sidePad * 2) : Math.round(viewW * 0.46);

    let headSize = narrow
      ? Math.max(22, Math.min(40, Math.round(viewW * 0.082)))
      : Math.max(28, Math.min(62, Math.round(viewW * 0.044)));
    let subSize = narrow
      ? Math.max(11, Math.min(15, Math.round(viewW * 0.032)))
      : Math.max(13, Math.min(19, Math.round(viewW * 0.013)));

    storyCtx.font = `800 ${headSize}px "JetBrains Mono", Consolas, monospace`;
    const rawHeadW = storyCtx.measureText(scene.headline).width;
    if (rawHeadW > maxBlockW) {
      headSize = Math.max(16, Math.floor(headSize * (maxBlockW / rawHeadW)));
    }

    storyCtx.font = `500 ${subSize}px "JetBrains Mono", Consolas, monospace`;
    let maxSubW = 0;
    for (let i = 0; i < scene.subLines.length; i++) {
      maxSubW = Math.max(maxSubW, storyCtx.measureText(scene.subLines[i]).width);
    }
    if (maxSubW > maxBlockW) {
      subSize = Math.max(10, Math.floor(subSize * (maxBlockW / maxSubW)));
    }

    const subLineH = Math.round(subSize * 1.72);
    const blockW = Math.min(maxBlockW, Math.max(rawHeadW, maxSubW, maxBlockW * 0.75));
    const blockX = narrow
      ? Math.round((viewW - blockW) * 0.5)
      : (isRight ? Math.round(viewW * 0.47) : Math.round(viewW * 0.065));
    const totalH = headSize + 24 + scene.subLines.length * subLineH;
    const startY = narrow
      ? Math.round(viewH * 0.62 - totalH * 0.5)
      : Math.round((viewH - totalH) * 0.48);

    storyCtx.font = `800 ${headSize}px "JetBrains Mono", Consolas, monospace`;
    let cursorX = blockX;
    const headChars = Array.from(scene.headline);
    const headNonSpace = headChars.filter((c) => c !== ' ').length;
    let headIdx = 0;

    for (let i = 0; i < headChars.length; i++) {
      const ch = headChars[i];
      const w = storyCtx.measureText(ch).width;
      if (ch !== ' ') {
        const homeX = isRight
          ? viewW * (0.42 + Math.random() * 0.54)
          : viewW * (0.04 + Math.random() * 0.54);
        const homeY = viewH * (0.08 + Math.random() * 0.84);
        const homeSize = Math.round(24 + Math.random() * 34);
        const tx = cursorX + w * 0.5;
        const ty = startY + headSize * 0.5;
        letters.push({
          targetChar: ch,
          jpChar: JP_CHARS[Math.floor(Math.random() * JP_CHARS.length)],
          isBig: true,
          orderNorm: headIdx / Math.max(1, headNonSpace - 1),
          xNormInBlock: clamp01((tx - blockX) / Math.max(1, blockW)),
          tx,
          ty,
          targetSize: headSize,
          hx: homeX,
          hy: homeY,
          homeSize,
          ctrlX: (homeX + tx) * 0.5 + (Math.random() - 0.5) * 180,
          ctrlY: (homeY + ty) * 0.5 + (Math.random() - 0.5) * 160,
          igniteJitter: Math.random() * 0.35,
          absorbedSparked: false,
        });
        headIdx++;
      }
      cursorX += w + headSize * 0.03;
    }

    storyCtx.font = `500 ${subSize}px "JetBrains Mono", Consolas, monospace`;
    const allSubChars = scene.subLines.join('').replace(/ /g, '').length;
    let subIdx = 0;

    for (let lineIdx = 0; lineIdx < scene.subLines.length; lineIdx++) {
      const line = scene.subLines[lineIdx];
      const lineY = startY + headSize + 30 + lineIdx * subLineH;
      let lx = blockX;
      const chars = Array.from(line);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const w = storyCtx.measureText(ch).width;
        if (ch !== ' ' && lx + w < blockX + blockW + 40) {
          const homeX = isRight
            ? viewW * (0.38 + Math.random() * 0.58)
            : viewW * (0.03 + Math.random() * 0.56);
          const homeY = viewH * (0.08 + Math.random() * 0.84);
          const homeSize = Math.round(14 + Math.random() * 24);
          const tx = lx + w * 0.5;
          letters.push({
            targetChar: ch,
            jpChar: JP_CHARS[Math.floor(Math.random() * JP_CHARS.length)],
            isBig: false,
            orderNorm: subIdx / Math.max(1, allSubChars - 1),
            xNormInBlock: clamp01((tx - blockX) / Math.max(1, blockW)),
            tx,
            ty: lineY,
            targetSize: subSize,
            hx: homeX,
            hy: homeY,
            homeSize,
            ctrlX: (homeX + tx) * 0.5 + (Math.random() - 0.5) * 160,
            ctrlY: (homeY + lineY) * 0.5 + (Math.random() - 0.5) * 140,
            igniteJitter: Math.random() * 0.4,
            absorbedSparked: false,
          });
          subIdx++;
        }
        lx += w;
      }
    }

    return letters;
  }

  function spawnAbsorbSparks(x, y, isBig) {
    const count = isBig ? 7 : 3;
    for (let i = 0; i < count; i++) {
      absorbSparks.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        size: (isBig ? 1.8 : 1.1) + Math.random() * 1.6,
        life: 1,
        decay: 0.025 + Math.random() * 0.025,
      });
    }
  }

  function drawStoryTypography(nowMs) {
    const p = mode === 'idle' ? 0 : smoothProgress;
    if (p < 0.05 && absorbSparks.length === 0) {
      if (storyHasContent) {
        storyCtx.clearRect(0, 0, viewW, viewH);
        storyHasContent = false;
      }
      return;
    }
    storyHasContent = true;
    storyCtx.clearRect(0, 0, viewW, viewH);
    const t = nowMs * 0.001;

    storyCtx.textAlign = 'center';
    storyCtx.textBaseline = 'middle';

    if (p < 0.35) {
      for (let i = 0; i < act1Letters.length; i++) act1Letters[i].absorbedSparked = false;
    }

    function renderAct(letters, cfg) {
      if (p < cfg.start || p > cfg.end) return;

      for (let i = 0; i < letters.length; i++) {
        const L = letters[i];
        const flyStart = L.isBig ? cfg.bigFlyStart : cfg.smallFlyStart;
        const flyEnd = L.isBig ? cfg.bigFlyEnd : cfg.smallFlyEnd;
        const igniteStart = flyStart - 0.028 + L.igniteJitter * 0.018;

        if (p < igniteStart) continue;

        let x = L.tx;
        let y = L.ty;
        let size = L.targetSize;
        let alpha = L.isBig ? 1 : 0.88;
        let glow = 8;
        let charToDraw = L.jpChar;
        let useJpFont = true;

        if (p < flyStart) {
          const igT = clamp01((p - igniteStart) / Math.max(0.001, flyStart - igniteStart));
          x = L.hx;
          y = L.hy;
          size = L.homeSize;
          alpha = easeOutCubic(igT);
          glow = 12 + igT * 36;
        } else if (p < flyEnd) {
          const rawFly = clamp01((p - flyStart) / Math.max(0.001, flyEnd - flyStart));
          const staggerFly = clamp01((rawFly - L.orderNorm * 0.25) / 0.75);
          const fT = easeInOutCubic(staggerFly);
          const inv = 1 - fT;
          x = inv * inv * L.hx + 2 * inv * fT * L.ctrlX + fT * fT * L.tx;
          y = inv * inv * L.hy + 2 * inv * fT * L.ctrlY + fT * fT * L.ty;
          size = lerp(L.homeSize, L.targetSize, fT);
          alpha = (L.isBig ? 1 : 0.88) * (0.85 + 0.15 * fT);
          glow = lerp(34, 14, fT);
        } else if (p < cfg.exitStart) {
          const decStart = L.isBig ? cfg.bigDecodeStart : cfg.smallDecodeStart;
          const decEnd = L.isBig ? cfg.bigDecodeEnd : cfg.smallDecodeEnd;
          const letterLock = lerp(decStart, decEnd, L.orderNorm);

          if (p < decStart) {
            charToDraw = L.jpChar;
            useJpFont = true;
            glow = 14;
          } else if (p < letterLock) {
            const step = Math.floor(t * 24 + i * 7.3) % DECODE_POOL.length;
            charToDraw = DECODE_POOL[step];
            useJpFont = false;
            glow = 24;
          } else {
            charToDraw = L.targetChar;
            useJpFont = false;
            const settleT = clamp01((p - letterLock) / 0.025);
            glow = lerp(24, L.isBig ? 12 : 7, settleT);
          }
        } else if (cfg.absorbIntoWolf) {
          const letterStart = cfg.exitStart + L.xNormInBlock * 0.055;
          const letterDur = 0.068;
          let abT = clamp01((p - letterStart) / letterDur);

          if (abT < 0.35 && isWolfAt(L.tx, L.ty, 10)) {
            abT = Math.max(abT, 0.35);
          }
          if (abT >= 0.995) continue;

          const pull = easeInCubic(abT);
          const sinkX = wolfScreenX + (L.tx - wolfScreenX) * 0.25;
          const sinkY = wolfScreenY + (L.ty - wolfScreenY) * 0.35;
          x = lerp(L.tx, sinkX, pull);
          y = lerp(L.ty, sinkY, pull);
          size = L.targetSize * lerp(1, 0.18, pull);
          alpha = (L.isBig ? 1 : 0.88) * (1 - easeInOutCubic(abT));
          glow = lerp(12, 34, Math.sin(abT * Math.PI));
          charToDraw = abT > 0.45 ? L.jpChar : L.targetChar;
          useJpFont = abT > 0.45;

          if (abT > 0.22 && !L.absorbedSparked) {
            L.absorbedSparked = true;
            spawnAbsorbSparks(x, y, L.isBig);
          }
        } else {
          charToDraw = L.targetChar;
          useJpFont = false;
          const fadeStart = cfg.exitStart + L.orderNorm * 0.035;
          const fadeT = clamp01((p - fadeStart) / 0.10);
          if (fadeT >= 0.995) continue;
          const easedFade = easeInOutCubic(fadeT);
          x = L.tx;
          y = L.ty - easedFade * 14;
          size = L.targetSize;
          alpha = (L.isBig ? 1 : 0.88) * (1 - easedFade);
          glow = lerp(L.isBig ? 12 : 7, 2, easedFade);
        }

        if (alpha <= 0.01) continue;

        const weight = useJpFont ? '400' : (L.isBig ? '800' : '500');
        const family = useJpFont
          ? '"Noto Sans JP", "Yu Gothic UI", "Meiryo", sans-serif'
          : '"JetBrains Mono", Consolas, monospace';
        const spr = getNeonGlyphSprite(charToDraw, weight, family, size, L.isBig || glow > 16);
        const scale = size / spr.qSize;
        const dw = spr.cssW * scale;
        const dh = spr.cssH * scale;

        storyCtx.save();
        storyCtx.translate(x, y);
        storyCtx.globalAlpha = alpha;
        storyCtx.drawImage(spr.canvas, -dw * 0.5, -dh * 0.5, dw, dh);
        storyCtx.restore();
      }
    }

    renderAct(act1Letters, {
      start: 0.06,
      bigFlyStart: 0.085,
      bigFlyEnd: 0.145,
      smallFlyStart: 0.14,
      smallFlyEnd: 0.205,
      bigDecodeStart: 0.195,
      bigDecodeEnd: 0.245,
      smallDecodeStart: 0.235,
      smallDecodeEnd: 0.295,
      exitStart: 0.365,
      end: 0.51,
      absorbIntoWolf: true,
    });

    renderAct(act2Letters, {
      start: 0.545,
      bigFlyStart: 0.57,
      bigFlyEnd: 0.615,
      smallFlyStart: 0.61,
      smallFlyEnd: 0.655,
      bigDecodeStart: 0.648,
      bigDecodeEnd: 0.685,
      smallDecodeStart: 0.678,
      smallDecodeEnd: 0.722,
      exitStart: 0.748,
      end: 0.98,
      absorbIntoWolf: false,
    });

    for (let i = absorbSparks.length - 1; i >= 0; i--) {
      const sp = absorbSparks[i];
      sp.x += (wolfScreenX - sp.x) * 0.11;
      sp.y += (wolfScreenY - sp.y) * 0.11;
      sp.life -= sp.decay;
      if (sp.life <= 0) {
        absorbSparks.splice(i, 1);
        continue;
      }
      storyCtx.save();
      storyCtx.globalAlpha = sp.life * 0.85;
      storyCtx.fillStyle = CONFIG.colorMode;
      storyCtx.beginPath();
      storyCtx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
      storyCtx.fill();
      storyCtx.restore();
    }
  }

  // Fluid crimson scroll-chevron cursor (active ONLY inside #hero-stage)
  const BLOB_POINTS = 20;
  const BLOB_BASE_RADIUS = 19;
  const blob = {
    x: -200,
    y: -200,
    vx: 0,
    vy: 0,
    prevVx: 0,
    prevVy: 0,
    scale: 0,
    initialized: false,
    rOffset: new Float32Array(BLOB_POINTS),
    rVel: new Float32Array(BLOB_POINTS),
  };

  function updateFluidCursor(nowMs) {
    if (!hasFinePointer) return;

    const visible = heroInView && !overlayOpen && mouse.active && !mouse.overButton;
    const targetScale = visible ? 1 : 0;

    if (!visible && blob.scale < 0.015) {
      blob.scale = 0;
      if (!cursorWasCleared) {
        cursorCtx.clearRect(0, 0, viewW, viewH);
        cursorWasCleared = true;
      }
      return;
    }

    if (
      cursorSettled &&
      visible &&
      Math.hypot(mouse.x - blob.x, mouse.y - blob.y) < 0.25 &&
      Math.abs(blob.scale - targetScale) < 0.005
    ) {
      return;
    }
    cursorWasCleared = false;
    cursorSettled = false;
    cursorCtx.clearRect(0, 0, viewW, viewH);
    blob.scale += (targetScale - blob.scale) * (visible ? 0.18 : 0.24);

    if (mouse.active && !blob.initialized) {
      blob.x = mouse.x;
      blob.y = mouse.y;
      blob.initialized = true;
    }

    if (blob.scale < 0.005) {
      blob.scale = 0;
      return;
    }

    const ax = (mouse.x - blob.x) * 0.22;
    const ay = (mouse.y - blob.y) * 0.22;

    blob.prevVx = blob.vx;
    blob.prevVy = blob.vy;
    blob.vx = (blob.vx + ax) * 0.72;
    blob.vy = (blob.vy + ay) * 0.72;
    blob.x += blob.vx;
    blob.y += blob.vy;

    const kickX = blob.vx - blob.prevVx;
    const kickY = blob.vy - blob.prevVy;
    const speed = Math.hypot(blob.vx, blob.vy);
    const moveAngle = Math.atan2(blob.vy, blob.vx);

    const stretch = 1 + Math.min(0.46, speed * 0.022);
    const squash = 1 / Math.sqrt(stretch);

    const t = nowMs * 0.001;
    const nextVel = new Float32Array(BLOB_POINTS);

    for (let i = 0; i < BLOB_POINTS; i++) {
      const angle = (i / BLOB_POINTS) * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const prevIdx = (i - 1 + BLOB_POINTS) % BLOB_POINTS;
      const nextIdx = (i + 1) % BLOB_POINTS;

      const restoring = -blob.rOffset[i] * 0.24;
      const tension = ((blob.rOffset[prevIdx] + blob.rOffset[nextIdx]) * 0.5 - blob.rOffset[i]) * 0.38;
      const inertia = -(cosA * kickX + sinA * kickY) * 0.42;

      nextVel[i] = (blob.rVel[i] + restoring + tension + inertia) * 0.84;
    }

    const ptsX = new Float32Array(BLOB_POINTS);
    const ptsY = new Float32Array(BLOB_POINTS);
    const cosM = Math.cos(moveAngle);
    const sinM = Math.sin(moveAngle);

    for (let i = 0; i < BLOB_POINTS; i++) {
      blob.rVel[i] = nextVel[i];
      blob.rOffset[i] = Math.max(-7, Math.min(9, blob.rOffset[i] + blob.rVel[i]));

      const angle = (i / BLOB_POINTS) * Math.PI * 2;
      const ripple = Math.sin(t * 2.4 + angle * 3) * 0.65 + Math.cos(t * 1.7 - angle * 2) * 0.45;
      const r = (BLOB_BASE_RADIUS + blob.rOffset[i] + ripple) * blob.scale;

      const lx = Math.cos(angle) * r;
      const ly = Math.sin(angle) * r;
      const rx = lx * cosM + ly * sinM;
      const ry = -lx * sinM + ly * cosM;
      const sx = rx * stretch;
      const sy = ry * squash;

      ptsX[i] = blob.x + (sx * cosM - sy * sinM);
      ptsY[i] = blob.y + (sx * sinM + sy * cosM);
    }

    cursorCtx.save();
    cursorCtx.beginPath();
    const lastX = ptsX[BLOB_POINTS - 1];
    const lastY = ptsY[BLOB_POINTS - 1];
    cursorCtx.moveTo((lastX + ptsX[0]) * 0.5, (lastY + ptsY[0]) * 0.5);

    for (let i = 0; i < BLOB_POINTS; i++) {
      const next = (i + 1) % BLOB_POINTS;
      const midX = (ptsX[i] + ptsX[next]) * 0.5;
      const midY = (ptsY[i] + ptsY[next]) * 0.5;
      cursorCtx.quadraticCurveTo(ptsX[i], ptsY[i], midX, midY);
    }
    cursorCtx.closePath();
    cursorCtx.fillStyle = CONFIG.colorMode;
    cursorCtx.fill();

    cursorCtx.save();
    cursorCtx.translate(blob.x, blob.y);
    const iconScale = (20 / 24) * blob.scale;
    cursorCtx.scale(iconScale, iconScale);
    cursorCtx.translate(-12, -12);
    cursorCtx.strokeStyle = '#000000';
    cursorCtx.lineWidth = 3.2;
    cursorCtx.lineCap = 'round';
    cursorCtx.lineJoin = 'round';
    cursorCtx.beginPath();
    cursorCtx.moveTo(7, 15);
    cursorCtx.lineTo(12, 20);
    cursorCtx.lineTo(17, 15);
    cursorCtx.moveTo(7, 9);
    cursorCtx.lineTo(12, 4);
    cursorCtx.lineTo(17, 9);
    cursorCtx.stroke();
    cursorCtx.restore();

    cursorCtx.restore();

    if (
      visible &&
      Math.hypot(mouse.x - blob.x, mouse.y - blob.y) < 0.2 &&
      Math.hypot(blob.vx, blob.vy) < 0.04 &&
      Math.abs(blob.scale - 1) < 0.005
    ) {
      let maxDeform = 0;
      for (let i = 0; i < BLOB_POINTS; i++) {
        const d = Math.abs(blob.rOffset[i]) + Math.abs(blob.rVel[i]);
        if (d > maxDeform) maxDeform = d;
      }
      if (maxDeform < 0.05) cursorSettled = true;
    }
  }

  function randomJpChar() {
    return JP_CHARS[Math.floor(Math.random() * JP_CHARS.length)];
  }

  function randomNetToken() {
    return NET_TOKENS[Math.floor(Math.random() * NET_TOKENS.length)];
  }

  function buildJpGlyphs() {
    jpGlyphs = [];
    const spacing = Math.max(80, Math.min(118, Math.round(Math.min(viewW, viewH) / 8.2)));
    const gridCols = Math.ceil(viewW / spacing);
    const gridRows = Math.ceil(viewH / spacing);
    const now = performance.now();

    for (let gy = 0; gy < gridRows; gy++) {
      for (let gx = 0; gx < gridCols; gx++) {
        const x = (gx + 0.16 + Math.random() * 0.68) * spacing;
        const y = (gy + 0.16 + Math.random() * 0.68) * spacing;
        if (x < 24 || x > viewW - 24 || y < 24 || y > viewH - 24) continue;
        if (y < 88 && (x < 190 || x > viewW - 104)) continue;

        const r = Math.random();
        const jpSize = r < 0.45
          ? Math.round(16 + Math.random() * 14)
          : r < 0.82
            ? Math.round(30 + Math.random() * 14)
            : Math.round(44 + Math.random() * 14);
        const netSize = Math.max(12, Math.min(26, Math.round(jpSize * 0.52)));

        jpGlyphs.push({
          jpChar: randomJpChar(),
          netToken: randomNetToken(),
          x,
          y,
          size: jpSize,
          netSize,
          level: 0,
          state: 'jp',
          stateStart: now,
          stateDur: 0,
          hashSeed: Math.floor(Math.random() * 1000),
          flickerPhase: Math.random() * Math.PI * 2,
          maxAlpha: 0.88 + Math.random() * 0.12,
        });
      }
    }
  }

  function isInBlackArea(px, py, sizePx) {
    return !isWolfAt(px, py, sizePx * 0.68);
  }

  function makeHashScramble(targetStr, nowMs, progress, seed) {
    const len = Math.max(1, targetStr.length);
    const lockedCount = Math.floor(progress * len);
    const tickStep = Math.floor(nowMs / 40) + seed;
    let out = '';
    for (let k = 0; k < len; k++) {
      if (k < lockedCount) {
        out += targetStr[k];
      } else {
        const idx = (tickStep * 13 + k * 7 + seed) % HASH_CHARS.length;
        out += HASH_CHARS[idx];
      }
    }
    return out;
  }

  const WAVE_SWEEP_MS = 2400;
  const WAVE_PAUSE_MS = 700;
  const WAVE_CYCLE_MS = WAVE_SWEEP_MS + WAVE_PAUSE_MS;
  const waveEpochMs = performance.now() + 250;
  let idleWaveMix = 1;

  function getWaveIntensityAt(gx, gy, prog) {
    if (prog <= 0 || prog >= 1) return 0;
    const env = Math.min(1, prog / 0.10) * Math.min(1, (1 - prog) / 0.12);
    if (env <= 0.005) return 0;

    const maxR = Math.hypot(viewW * 0.62, viewH * 0.62);
    const ringR = lerp(viewW * 0.06, maxR, prog);
    const d = Math.hypot(gx - wolfScreenX, gy - wolfScreenY);
    const distToCrest = Math.abs(d - ringR);
    const bandW = Math.max(82, Math.min(viewW, viewH) * 0.115);

    if (distToCrest > bandW * 2.4) return 0;
    const u = distToCrest / bandW;
    return Math.exp(-u * u * 1.65) * env;
  }

  function drawNeonGlyph(ctx2d, text, x, y, useMono, drawSize, intensity, isHashing) {
    const weight = useMono ? '600' : '400';
    const family = useMono
      ? '"JetBrains Mono", "Fira Code", "Consolas", monospace'
      : '"Noto Sans JP", "Yu Gothic UI", "Meiryo", sans-serif';
    const spr = getNeonGlyphSprite(text, weight, family, drawSize, true);
    const scale = drawSize / spr.qSize;
    const dw = spr.cssW * scale;
    const dh = spr.cssH * scale;

    ctx2d.save();
    ctx2d.globalCompositeOperation = 'lighter';
    const spillR = Math.max(38, drawSize * (2.0 + intensity * 0.95));
    ctx2d.globalAlpha = Math.min(0.65, intensity * (isHashing ? 0.65 : 0.45));
    ctx2d.drawImage(neonHaloSprite, x - spillR, y - spillR, spillR * 2, spillR * 2);

    ctx2d.globalAlpha = Math.min(1, intensity);
    ctx2d.drawImage(spr.canvas, x - dw * 0.5, y - dh * 0.5, dw, dh);
    ctx2d.restore();
  }

  function drawJapaneseLamps(nowMs) {
    jpCtx.clearRect(0, 0, viewW, viewH);

    const targetIdleMix = mode === 'idle' ? 1 : 0;
    idleWaveMix += (targetIdleMix - idleWaveMix) * 0.08;

    let waveProg = -1;
    if (idleWaveMix > 0.01 && nowMs >= waveEpochMs) {
      const inCycle = (nowMs - waveEpochMs) % WAVE_CYCLE_MS;
      if (inCycle < WAVE_SWEEP_MS) waveProg = inCycle / WAVE_SWEEP_MS;
    }

    const mouseRadius = Math.max(175, Math.min(250, Math.min(viewW, viewH) * 0.28));
    const mouseRadiusSq = mouseRadius * mouseRadius;
    const t = nowMs * 0.001;
    const checkMouse = mouse.active && !mouse.overButton && !overlayOpen;

    for (let i = 0; i < jpGlyphs.length; i++) {
      const g = jpGlyphs[i];
      const waveLight = (waveProg > 0 && idleWaveMix > 0.01)
        ? getWaveIntensityAt(g.x, g.y, waveProg) * idleWaveMix
        : 0;

      let nearMouse = false;
      let mouseDistSq = 0;
      if (checkMouse) {
        const dx = g.x - mouse.x;
        const dy = g.y - mouse.y;
        mouseDistSq = dx * dx + dy * dy;
        nearMouse = mouseDistSq < mouseRadiusSq;
      }

      if (waveLight <= 0.02 && g.level <= 0.004 && !nearMouse) continue;

      const inBlack = isInBlackArea(g.x, g.y, g.size);
      let target = 0;
      let isHashing = false;
      let displayText = g.jpChar;
      let useMono = false;
      let drawSize = g.size;

      if (inBlack) {
        if (waveLight > target) target = waveLight;
        if (nearMouse) {
          const dist = Math.sqrt(mouseDistSq);
          const falloff = 1 - dist / mouseRadius;
          const mouseLight = falloff * falloff * (3 - 2 * falloff);
          if (mouseLight > target) target = mouseLight;
        }

        if (g.state === 'jp' && target > 0.56 && (nowMs - g.stateStart) > 1400) {
          g.state = 'to_net';
          g.stateStart = nowMs;
          g.stateDur = 320 + Math.random() * 280;
          g.netToken = randomNetToken();
        }

        if (g.state === 'to_net') {
          isHashing = true;
          const prog = (nowMs - g.stateStart) / Math.max(1, g.stateDur);
          if (prog >= 1) {
            g.state = 'net';
            g.stateStart = nowMs;
            displayText = g.netToken;
            useMono = true;
            drawSize = g.netSize;
            isHashing = false;
          } else {
            displayText = makeHashScramble(g.netToken, nowMs, prog, g.hashSeed);
            useMono = true;
            drawSize = lerp(g.size * 0.72, g.netSize, prog);
          }
        } else if (g.state === 'net') {
          displayText = g.netToken;
          useMono = true;
          drawSize = g.netSize;
          if (target < 0.04 && g.level < 0.03) {
            g.state = 'jp';
            g.stateStart = nowMs;
            g.jpChar = randomJpChar();
          }
        }
      } else {
        g.state = 'jp';
      }

      if (target > g.level) {
        g.level += (target - g.level) * 0.24;
      } else {
        g.level += (target - g.level) * 0.055;
        if (g.level < 0.004) g.level = 0;
      }

      if (g.level <= 0.004) continue;
      const hum = 0.965 + 0.035 * Math.sin(t * 4.2 + g.flickerPhase);
      const intensity = Math.min(1, Math.max(0, g.level * hum * g.maxAlpha));
      if (intensity <= 0.005) continue;

      drawNeonGlyph(jpCtx, displayText, g.x, g.y, useMono, drawSize, intensity, isHashing);
    }
  }

  function ensureIdlePlaying() {
    idleVideo.defaultPlaybackRate = CONFIG.idlePlaybackRate;
    idleVideo.playbackRate = CONFIG.idlePlaybackRate;
    if (heroInView && mode === 'idle' && idleVideo.readyState >= 2) {
      if (idleVideo.ended) idleVideo.currentTime = 0;
      if (idleVideo.paused) idleVideo.play().catch(() => {});
    }
  }

  function getVideoAspect() {
    const vidW = video.videoWidth || idleVideo.videoWidth || 360;
    const vidH = (video.videoHeight || idleVideo.videoHeight || 202) * (1 - CONFIG.bottomCrop);
    return vidW / Math.max(1, vidH);
  }

  // Scoped strictly to #hero-stage so sections below never stretch the wolf animation
  function getHeroMetrics() {
    const rect = heroStage.getBoundingClientRect();
    const span = Math.max(1, heroStage.offsetHeight - window.innerHeight);
    const scrolled = -rect.top;
    const progress = clamp01((scrolled - CONFIG.scrollStartPx) / Math.max(1, span - CONFIG.scrollStartPx));
    const pastHero = rect.bottom <= 2;
    return { rect, span, scrolled, progress, pastHero };
  }

  function syncHeroVisibility() {
    const { scrolled, progress, pastHero } = getHeroMetrics();
    const wasInView = heroInView;
    heroInView = !pastHero;

    document.body.classList.toggle('wolf-cursor-active', heroInView && !overlayOpen && hasFinePointer);

    if (idleCue) {
      idleCue.classList.toggle('is-hidden', scrolled > 40 || !heroInView);
    }

    if (heroCanvases) {
      if (pastHero) {
        heroCanvases.classList.add('is-hidden');
        heroCanvases.style.opacity = '0';
        if (!idleVideo.paused) idleVideo.pause();
      } else {
        heroCanvases.classList.remove('is-hidden');
        // Smooth fade-out across final 10% of #hero-stage into #site-content
        const fadeOut = progress > 0.90 ? clamp01(1 - (progress - 0.90) / 0.10) : 1;
        heroCanvases.style.opacity = String(fadeOut);
      }
    }

    if (heroInView && !wasInView) {
      needsRender = true;
      startLoop();
    }
  }

  function updateScrollState() {
    const { scrolled, progress, pastHero } = getHeroMetrics();
    syncHeroVisibility();
    if (pastHero) return;

    if (scrolled <= CONFIG.scrollStartPx) {
      if (mode !== 'idle') {
        mode = 'idle';
        targetProgress = 0;
        smoothProgress = 0;
        ensureIdlePlaying();
      }
    } else {
      targetProgress = progress;
      if (mode !== 'scroll') {
        mode = 'scroll';
        if (!idleVideo.paused) idleVideo.pause();
        needsRender = true;
      }
    }
  }

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    isMobileView = viewW < 768;
    dpr = Math.min(window.devicePixelRatio || 1, (isMobileView || isLowPower) ? 1.25 : 1.5);
    const asciiDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const viewAspect = viewW / Math.max(1, viewH);
    const videoAspect = getVideoAspect();

    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;
    canvas.width = Math.max(1, Math.floor(viewW * asciiDpr));
    canvas.height = Math.max(1, Math.floor(viewH * asciiDpr));

    jpCanvas.style.width = `${viewW}px`;
    jpCanvas.style.height = `${viewH}px`;
    jpCanvas.width = Math.max(1, Math.floor(viewW));
    jpCanvas.height = Math.max(1, Math.floor(viewH));
    jpCtx.setTransform(1, 0, 0, 1, 0, 0);

    storyCanvas.style.width = `${viewW}px`;
    storyCanvas.style.height = `${viewH}px`;
    storyCanvas.width = Math.max(1, Math.floor(viewW * dpr));
    storyCanvas.height = Math.max(1, Math.floor(viewH * dpr));
    storyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (hasFinePointer) {
      cursorCanvas.style.display = 'block';
      cursorCanvas.style.width = `${viewW}px`;
      cursorCanvas.style.height = `${viewH}px`;
      cursorCanvas.width = Math.max(1, Math.floor(viewW * dpr));
      cursorCanvas.height = Math.max(1, Math.floor(viewH * dpr));
      cursorCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      cursorCanvas.style.display = 'none';
      cursorCanvas.width = 1;
      cursorCanvas.height = 1;
    }

    const activeCols = getAdaptiveColumns();
    if (viewAspect >= videoAspect) {
      cols = activeCols;
      cellW = canvas.width / cols;
      cellH = cellW * 1.8;
      rows = Math.max(1, Math.ceil(canvas.height / cellH));
    } else {
      const baseRows = Math.max(1, Math.round(activeCols / (videoAspect * 1.8)));
      rows = baseRows;
      cellH = canvas.height / rows;
      cellW = cellH / 1.8;
      cols = Math.max(1, Math.ceil(canvas.width / cellW));
    }
    lastIdleDrawnTime = -1;
    lastScrollDrawnTime = -1;

    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    wolfLumGrid = new Uint8Array(cols * rows);
    sharpLumBuf = new Float32Array(cols * rows);

    ctx.font = `bold ${Math.ceil(cellH)}px "JetBrains Mono", "Fira Code", "Consolas", monospace`;
    ctx.textBaseline = 'top';
    const measuredCharW = ctx.measureText('M').width || cellW;
    asciiScaleX = cellW / measuredCharW;
    cursorSettled = false;

    buildJpGlyphs();
    act1Letters = buildSceneLetters(SCENES.act1);
    act2Letters = buildSceneLetters(SCENES.act2);
    updateScrollState();
    needsRender = true;
  }

  function drawAsciiFrame(vidEl) {
    if (!vidEl || vidEl.readyState < 2) return;

    const vidW = vidEl.videoWidth || 360;
    const vidH = (vidEl.videoHeight || 202) * (1 - CONFIG.bottomCrop);
    const videoAspect = vidW / Math.max(1, vidH);
    const viewAspect = canvas.width / Math.max(1, canvas.height);

    let sx = 0, sy = 0, sw = vidW, sh = vidH;

    if (viewAspect >= videoAspect) {
      sh = vidW / viewAspect;
      sy = Math.max(0, (vidH - sh) * 0.16);
    } else {
      sw = vidH * viewAspect;
      trackCtx.drawImage(vidEl, 0, 0, vidW, vidH, 0, 0, 64, 36);
      const tData = trackCtx.getImageData(0, 0, 64, 36).data;
      let sumX = 0, sumW = 0;
      for (let y = 0; y < 36; y++) {
        for (let x = 0; x < 64; x++) {
          const idx = (y * 64 + x) * 4;
          const lum = tData[idx] * 0.299 + tData[idx + 1] * 0.587 + tData[idx + 2] * 0.114;
          if (lum > CONFIG.blackThreshold) {
            const w = lum - CONFIG.blackThreshold;
            sumX += ((x + 0.5) / 64) * w;
            sumW += w;
          }
        }
      }
      const targetX = sumW > 0 ? sumX / sumW : 0.5;
      smoothCenterX += (targetX - smoothCenterX) * 0.15;
      const maxSx = Math.max(0, vidW - sw);
      sx = Math.min(maxSx, Math.max(0, smoothCenterX * vidW - sw / 2));
    }

    sampleCtx.drawImage(vidEl, sx, sy, sw, sh, 0, 0, cols, rows);
    const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const totalCells = cols * rows;
    if (wolfLumGrid.length !== totalCells) {
      wolfLumGrid = new Uint8Array(totalCells);
      sharpLumBuf = new Float32Array(totalCells);
    }

    let wxSum = 0;
    let wySum = 0;
    let wMass = 0;

    for (let y = 0; y < rows; y++) {
      const rowOff = y * cols;
      for (let x = 0; x < cols; x++) {
        const idx = rowOff + x;
        const pIdx = idx * 4;
        const lum = pixels[pIdx] * 0.299 + pixels[pIdx + 1] * 0.587 + pixels[pIdx + 2] * 0.114;
        wolfLumGrid[idx] = lum;
        if (lum > CONFIG.blackThreshold) {
          const wt = lum - CONFIG.blackThreshold;
          wxSum += x * wt;
          wySum += y * wt;
          wMass += wt;
        }
      }
    }

    if (wMass > 0) {
      const targetWX = ((wxSum / wMass) * cellW) * (viewW / Math.max(1, canvas.width));
      const targetWY = ((wySum / wMass) * cellH) * (viewH / Math.max(1, canvas.height));
      wolfScreenX += (targetWX - wolfScreenX) * 0.25;
      wolfScreenY += (targetWY - wolfScreenY) * 0.25;
    }

    const sharpAmt = CONFIG.eyeSharpness;
    for (let y = 0; y < rows; y++) {
      const rowOff = y * cols;
      const upOff = (y > 0 ? y - 1 : 0) * cols;
      const dnOff = (y < rows - 1 ? y + 1 : rows - 1) * cols;
      for (let x = 0; x < cols; x++) {
        const xm = x > 0 ? x - 1 : 0;
        const xp = x < cols - 1 ? x + 1 : cols - 1;
        const c = wolfLumGrid[rowOff + x];
        const avg = (
          wolfLumGrid[upOff + x] +
          wolfLumGrid[dnOff + x] +
          wolfLumGrid[rowOff + xm] +
          wolfLumGrid[rowOff + xp]
        ) * 0.25;
        let sharpened = c + (c - avg) * sharpAmt;
        if (sharpened < 0) sharpened = 0;
        else if (sharpened > 255) sharpened = 255;
        sharpLumBuf[rowOff + x] = sharpened;
      }
    }

    ctx.fillStyle = CONFIG.colorMode;
    ctx.save();
    ctx.scale(asciiScaleX, 1);
    for (let y = 0; y < rows; y++) {
      const rowOff = y * cols;
      let line = '';
      let hasLit = false;
      for (let x = 0; x < cols; x++) {
        const ch = ASCII_LUT[sharpLumBuf[rowOff + x] | 0];
        line += ch;
        if (ch !== ' ') hasLit = true;
      }
      if (hasLit) ctx.fillText(line, 0, y * cellH);
    }
    ctx.restore();
  }

  let idleFrameDirty = true;
  let lastRequestedScrollTime = -1;
  const VIDEO_FRAME_STEP = 1 / 24;

  if (typeof idleVideo.requestVideoFrameCallback === 'function') {
    const onIdleVfc = () => {
      idleFrameDirty = true;
      idleVideo.requestVideoFrameCallback(onIdleVfc);
    };
    idleVideo.requestVideoFrameCallback(onIdleVfc);
  }

  function startLoop() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(nowMs) {
    rafId = 0;
    if (!isPageVisible || !heroInView) {
      // Zero GPU work when scrolled below hero or tab hidden
      return;
    }

    const now = nowMs || performance.now();

    if (mode === 'idle') {
      ensureIdlePlaying();
      if (idleVideo.readyState >= 2) {
        const timeChanged = Math.abs(idleVideo.currentTime - lastIdleDrawnTime) > 0.004;
        if (needsRender || idleFrameDirty || timeChanged) {
          drawAsciiFrame(idleVideo);
          lastIdleDrawnTime = idleVideo.currentTime;
          idleFrameDirty = false;
          needsRender = false;
        }
      }
    } else {
      const diff = targetProgress - smoothProgress;
      if (Math.abs(diff) < 0.0001) {
        smoothProgress = targetProgress;
      } else {
        smoothProgress += diff * CONFIG.scrollSmoothing;
      }

      if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
        const maxTime = Math.max(0, video.duration - 0.01);
        const rawDesired = Math.min(maxTime, Math.max(0, smoothProgress * maxTime));
        const quantizedTime = Math.min(maxTime, Math.round(rawDesired / VIDEO_FRAME_STEP) * VIDEO_FRAME_STEP);

        if (
          !isSeeking &&
          Math.abs(quantizedTime - lastRequestedScrollTime) >= 0.018 &&
          Math.abs(quantizedTime - video.currentTime) >= 0.018
        ) {
          isSeeking = true;
          lastRequestedScrollTime = quantizedTime;
          clearTimeout(seekWatchdog);
          seekWatchdog = setTimeout(() => { isSeeking = false; }, 140);
          video.currentTime = quantizedTime;
        } else if ((needsRender || Math.abs(video.currentTime - lastScrollDrawnTime) > 0.004) && !isSeeking) {
          drawAsciiFrame(video);
          lastScrollDrawnTime = video.currentTime;
          needsRender = false;
        }
      }
    }

    drawJapaneseLamps(now);
    drawStoryTypography(now);
    if (hasFinePointer) {
      updateFluidCursor(now);
    }

    rafId = requestAnimationFrame(tick);
  }

  document.querySelectorAll('.corner-btn, .hero-skip-btn').forEach((btn) => {
    btn.addEventListener('pointerenter', () => { mouse.overButton = true; });
    btn.addEventListener('pointerleave', () => { mouse.overButton = false; });
  });

  window.addEventListener('metrodens:overlay', (e) => {
    overlayOpen = Boolean(e && e.detail && e.detail.open);
    syncHeroVisibility();
  });

  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener('pointerleave', () => { mouse.active = false; });
  document.addEventListener('mouseleave', () => { mouse.active = false; });

  function primeVideosOnGesture() {
    ensureIdlePlaying();
    if (!scrollVideoPrimed && isTouchDevice) {
      scrollVideoPrimed = true;
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { video.pause(); }).catch(() => {});
      } else {
        video.pause();
      }
    }
  }

  window.addEventListener('touchstart', (e) => {
    primeVideosOnGesture();
    if (e.touches && e.touches.length) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
      mouse.active = true;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
      mouse.active = true;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => { mouse.active = false; }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
    if (isPageVisible && heroInView) {
      needsRender = true;
      if (mode === 'idle') ensureIdlePlaying();
      startLoop();
    } else if (!idleVideo.paused) {
      idleVideo.pause();
    }
  });

  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      const target = document.getElementById('site-content');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));
  window.addEventListener('pointerdown', primeVideosOnGesture, { once: true });

  idleVideo.addEventListener('ended', () => {
    if (heroInView && mode === 'idle') {
      idleVideo.currentTime = 0;
      idleVideo.playbackRate = CONFIG.idlePlaybackRate;
      idleVideo.play().catch(() => {});
    }
  });

  idleVideo.addEventListener('play', () => { idleVideo.playbackRate = CONFIG.idlePlaybackRate; });
  idleVideo.addEventListener('loadedmetadata', () => {
    idleVideo.defaultPlaybackRate = CONFIG.idlePlaybackRate;
    idleVideo.playbackRate = CONFIG.idlePlaybackRate;
  });

  idleVideo.addEventListener('loadeddata', () => {
    idleVideo.defaultPlaybackRate = CONFIG.idlePlaybackRate;
    idleVideo.playbackRate = CONFIG.idlePlaybackRate;
    updateScrollState();
    if (heroInView && mode === 'idle') {
      resize();
      ensureIdlePlaying();
      drawAsciiFrame(idleVideo);
    }
  });

  video.addEventListener('loadedmetadata', () => {
    video.pause();
    resize();
  });

  video.addEventListener('loadeddata', () => {
    video.pause();
    updateScrollState();
    if (heroInView && mode === 'scroll') {
      resize();
      targetProgress = getHeroMetrics().progress;
      smoothProgress = targetProgress;
      if (Number.isFinite(video.duration) && video.duration > 0 && targetProgress > 0) {
        isSeeking = true;
        video.currentTime = Math.min(Math.max(0, video.duration - 0.001), targetProgress * video.duration);
      } else {
        drawAsciiFrame(video);
        needsRender = false;
      }
    }
  });

  video.addEventListener('seeked', () => {
    isSeeking = false;
    clearTimeout(seekWatchdog);
    if (heroInView && mode === 'scroll') {
      drawAsciiFrame(video);
      lastScrollDrawnTime = video.currentTime;
      needsRender = false;
    }
  });

  // Re-measure text after JetBrains Mono webfont finishes loading so spacing is razor-sharp
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      act1Letters = buildSceneLetters(SCENES.act1);
      act2Letters = buildSceneLetters(SCENES.act2);
      needsRender = true;
    });
  }

  updateScrollState();
  resize();
  idleVideo.load();
  video.load();
  startLoop();
})();
