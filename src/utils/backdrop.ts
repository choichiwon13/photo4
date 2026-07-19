/**
 * Animated Vector & Real Photographic Backdrop Drawing Engine for Photo Booth
 */

const imageCache: Record<string, HTMLImageElement> = {};

const REAL_BACKGROUNDS: Record<string, string> = {
  beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  park: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1200&q=80',
  city: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1200&q=80',
  space: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  room: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80',
};

// Draw a beautiful user silhouette mockup in the center of the canvas if camera is not active or loading
export function drawUserSilhouette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  // 사용자의 요청에 따라 점선 및 인물 모양 가이드를 완전히 제거하여 화면을 깔끔하게 유지합니다.
}

export function drawScenicBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  id: string,
  time: number
) {
  ctx.save();

  // Try drawing photographic realistic background first
  if (REAL_BACKGROUNDS[id]) {
    let img = imageCache[id];
    if (!img) {
      img = new Image();
      img.src = REAL_BACKGROUNDS[id];
      img.crossOrigin = 'anonymous'; // critical for canvas reading / dataURL export
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        // Redraw is handled gracefully by requestAnimationFrame loop
      };
      imageCache[id] = img;
    }

    if (img.complete && img.naturalWidth !== 0) {
      // Draw image fitted as "cover" inside canvas
      const imgRatio = img.width / img.height;
      const canvasRatio = width / height;
      let dWidth, dHeight, dx, dy;

      if (imgRatio > canvasRatio) {
        dHeight = height;
        dWidth = height * imgRatio;
        dx = (width - dWidth) / 2;
        dy = 0;
      } else {
        dWidth = width;
        dHeight = width / imgRatio;
        dx = 0;
        dy = (height - dHeight) / 2;
      }

      ctx.drawImage(img, dx, dy, dWidth, dHeight);
      ctx.restore();
      return;
    }
  }

  // --- Fallback Vector drawings if images fail or are loading ---
  if (id === 'beach') {
    // --- Emerald Beach ---
    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.6);
    skyGrad.addColorStop(0, '#0284c7'); // Rich blue sky
    skyGrad.addColorStop(0.5, '#38bdf8'); // Cyan sky
    skyGrad.addColorStop(1, '#bae6fd'); // Light blue horizon
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Glowing Sun
    const sunY = height * 0.25 + Math.sin(time / 1500) * 10;
    const sunRadius = 45 + Math.sin(time / 800) * 3;
    ctx.beginPath();
    ctx.arc(width * 0.75, sunY, sunRadius, 0, Math.PI * 2);
    const sunGrad = ctx.createRadialGradient(
      width * 0.75, sunY, 0,
      width * 0.75, sunY, sunRadius
    );
    sunGrad.addColorStop(0, 'rgba(255, 253, 230, 1)');
    sunGrad.addColorStop(0.3, 'rgba(253, 224, 71, 0.8)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fill();

    // Ocean - Deep Layer
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.5);
    for (let x = 0; x <= width; x += 20) {
      const waveY = height * 0.52 + Math.sin((x / 60) + (time / 600)) * 6;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Ocean - Emerald Layer
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.58);
    for (let x = 0; x <= width; x += 20) {
      const waveY = height * 0.6 + Math.sin((x / 50) - (time / 500)) * 8;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Sandy Shore
    ctx.fillStyle = '#fef3c7'; // soft yellow sand
    ctx.beginPath();
    ctx.moveTo(0, height * 0.7);
    ctx.quadraticCurveTo(width * 0.4, height * 0.68, width, height * 0.75);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Palm Tree
    ctx.save();
    ctx.translate(width * 0.15, height * 0.75);
    
    // Trunk
    ctx.strokeStyle = '#78350f'; // brown trunk
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // sway trunk slightly over time
    const sway = Math.sin(time / 1000) * 4;
    ctx.bezierCurveTo(-15, -60, -25 + sway, -120, -10 + sway, -180);
    ctx.stroke();

    // Leaves
    ctx.translate(-10 + sway, -180);
    ctx.fillStyle = '#15803d'; // green leaves
    const leafSway = Math.sin(time / 1000) * 0.08;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5 + leafSway);
      ctx.beginPath();
      ctx.ellipse(35, 0, 35, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

  } else if (id === 'park') {
    // --- Amusement Park ---
    // Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#090514');
    skyGrad.addColorStop(0.6, '#140c2b');
    skyGrad.addColorStop(1, '#2c1340');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 15; i++) {
      const starX = (Math.sin(i * 382.4 + 11) * 0.5 + 0.5) * width;
      const starY = (Math.sin(i * 123.9 + 54) * 0.5 + 0.5) * (height * 0.5);
      const pulse = 1 + Math.sin(time / 200 + i) * 0.4;
      ctx.beginPath();
      ctx.arc(starX, starY, 1.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Roller Coaster tracks (far background)
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-50, height * 0.65);
    ctx.bezierCurveTo(width * 0.25, height * 0.1, width * 0.5, height * 0.8, width * 0.85, height * 0.4);
    ctx.bezierCurveTo(width * 0.95, height * 0.2, width + 50, height * 0.6, width + 50, height * 0.8);
    ctx.stroke();

    // Ferris Wheel (large, iconic rotating element)
    ctx.save();
    const wheelX = width * 0.78;
    const wheelY = height * 0.55;
    const wheelRadius = Math.min(width, height) * 0.28;

    // Draw Support Stand
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wheelX, wheelY);
    ctx.lineTo(wheelX - 35, height * 0.88);
    ctx.moveTo(wheelX, wheelY);
    ctx.lineTo(wheelX + 35, height * 0.88);
    ctx.stroke();

    // Wheel rotation
    ctx.translate(wheelX, wheelY);
    const rotation = (time / 4500) % (Math.PI * 2);
    ctx.rotate(rotation);

    // Main structural rings
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
    ctx.arc(0, 0, wheelRadius * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    const spokesCount = 8;
    for (let i = 0; i < spokesCount; i++) {
      ctx.save();
      const angle = (i * Math.PI * 2) / spokesCount;
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -wheelRadius);
      ctx.stroke();

      // Cabin boxes
      ctx.fillStyle = `hsl(${(i * 45 + time / 20) % 360}, 85%, 65%)`;
      ctx.beginPath();
      ctx.arc(0, -wheelRadius, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Glowing carnival floor outline
    ctx.fillStyle = '#0b0813';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.8);
    ctx.quadraticCurveTo(width * 0.5, height * 0.78, width, height * 0.82);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

  } else if (id === 'city') {
    // --- City Night Sky ---
    // Dark sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#020617'); // slate black
    skyGrad.addColorStop(0.8, '#0b1329'); // midnight blue
    skyGrad.addColorStop(1, '#1e1b4b'); // deep indigo
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Glowing Crescent Moon
    const moonX = width * 0.22;
    const moonY = height * 0.2;
    ctx.save();
    ctx.fillStyle = '#fef08a'; // yellow moon
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Subtraction arc to make it a crescent moon
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(moonX + 12, moonY - 4, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling background dots (stars)
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 20; i++) {
      const starX = (Math.sin(i * 123.4 + 44) * 0.5 + 0.5) * width;
      const starY = (Math.sin(i * 543.2 + 88) * 0.5 + 0.5) * (height * 0.5);
      const twinkle = 0.3 + (Math.sin(time / 300 + i) * 0.5 + 0.5) * 0.7;
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(starX, starY, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Searchlights sweeping
    ctx.save();
    const lightAngle = Math.sin(time / 1400) * 0.3;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.08)';
    ctx.beginPath();
    ctx.moveTo(width * 0.5, height * 0.85);
    ctx.lineTo(width * 0.5 - 60 + Math.sin(lightAngle) * 200, 0);
    ctx.lineTo(width * 0.5 + 60 + Math.sin(lightAngle) * 200, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // City Skyline (Layer 1 - Distant, dark gray)
    ctx.fillStyle = '#111827';
    const buildingsFar = [
      { x: 0, w: 70, h: 180 },
      { x: 60, w: 90, h: 220 },
      { x: 140, w: 80, h: 150 },
      { x: 210, w: 100, h: 260 },
      { x: 300, w: 80, h: 190 },
      { x: 370, w: 90, h: 240 },
      { x: 450, w: 120, h: 160 },
    ];
    buildingsFar.forEach((b) => {
      // Scale buildings x positions proportionally
      const drawX = (b.x / 500) * width;
      const drawW = (b.w / 500) * width;
      const drawH = (b.h / 500) * height;
      ctx.fillRect(drawX, height - drawH, drawW, drawH);
    });

    // City Skyline (Layer 2 - Nearer, darker with lit windows)
    ctx.fillStyle = '#030712';
    const buildingsNear = [
      { x: 20, w: 60, h: 130 },
      { x: 100, w: 70, h: 190 },
      { x: 160, w: 90, h: 120 },
      { x: 260, w: 60, h: 210 },
      { x: 330, w: 100, h: 140 },
      { x: 410, w: 80, h: 180 },
    ];
    buildingsNear.forEach((b) => {
      const drawX = (b.x / 500) * width;
      const drawW = (b.w / 500) * width;
      const drawH = (b.h / 500) * height;
      ctx.fillRect(drawX, height - drawH, drawW, drawH);

      // Draw little glowing windows
      ctx.fillStyle = '#fef08a'; // yellow windows
      const windowCols = 3;
      const windowRows = Math.floor(b.h / 25);
      const startWinY = height - drawH + 20;

      for (let r = 0; r < windowRows - 1; r++) {
        for (let c = 0; c < windowCols; c++) {
          // randomized blink state based on position
          const blink = Math.sin(r * 23.5 + c * 82.1 + time / 2000) > 0.2;
          if (blink) {
            const winX = drawX + 8 + c * (drawW / windowCols);
            const winY = startWinY + r * 20;
            ctx.fillRect(winX, winY, 4, 6);
          }
        }
      }
      ctx.fillStyle = '#030712'; // restore near building color
    });

  } else if (id === 'space') {
    // --- Space & Galaxy ---
    // Deep starry void
    ctx.fillStyle = '#02020a';
    ctx.fillRect(0, 0, width, height);

    // Galactic colorful nebulas
    const nebGrad = ctx.createRadialGradient(
      width * 0.8, height * 0.3, 0,
      width * 0.8, height * 0.3, width * 0.6
    );
    nebGrad.addColorStop(0, 'rgba(147, 51, 234, 0.25)'); // glowing purple
    nebGrad.addColorStop(0.5, 'rgba(236, 72, 153, 0.1)'); // magenta aura
    nebGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebGrad;
    ctx.beginPath();
    ctx.arc(width * 0.8, height * 0.3, width * 0.6, 0, Math.PI * 2);
    ctx.fill();

    const nebGrad2 = ctx.createRadialGradient(
      width * 0.15, height * 0.7, 0,
      width * 0.15, height * 0.7, width * 0.5
    );
    nebGrad2.addColorStop(0, 'rgba(59, 130, 246, 0.22)'); // blue nebula
    nebGrad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebGrad2;
    ctx.beginPath();
    ctx.arc(width * 0.15, height * 0.7, width * 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 25; i++) {
      const starX = (Math.sin(i * 382.4 + 11) * 0.5 + 0.5) * width;
      const starY = (Math.sin(i * 123.9 + 54) * 0.5 + 0.5) * height;
      const starSize = (Math.sin(i * 82.2) * 0.5 + 0.5) * 2 + 0.5;
      const glow = 0.4 + (Math.sin(time / 250 + i) * 0.5 + 0.5) * 0.6;
      ctx.fillStyle = `rgba(255, 255, 255, ${glow})`;
      ctx.beginPath();
      ctx.arc(starX, starY, starSize, 0, Math.PI * 2);
      ctx.fill();
    }

    // Saturn planet (with gorgeous, glowing rings!)
    ctx.save();
    const saturnX = width * 0.18;
    const saturnY = height * 0.32;
    
    // Draw rings (back part of the ring)
    ctx.translate(saturnX, saturnY);
    ctx.rotate(-0.3); // tilted planet

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 12, 0, Math.PI, 0); // half ellipse back
    ctx.stroke();

    // Planet core sphere
    const planetGrad = ctx.createRadialGradient(-10, -10, 0, 0, 0, 32);
    planetGrad.addColorStop(0, '#fed7aa'); // peach gas giant light side
    planetGrad.addColorStop(0.8, '#ea580c'); // darker stripes
    planetGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = planetGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // Draw rings (front part of the ring, overlapping the sphere)
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 12, 0, 0, Math.PI); // half ellipse front
    ctx.stroke();

    ctx.restore();

    // Shooting stars
    const shootTime = (time / 1600) % 3;
    if (shootTime < 0.8) {
      const startX = width * 0.6;
      const startY = height * 0.1;
      const travel = shootTime * 350;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX + travel, startY + travel);
      ctx.lineTo(startX + travel - 45, startY + travel - 45);
      ctx.stroke();
    }

  } else if (id === 'room') {
    // --- Pastels Cute Cozy Room ---
    // Background Wall: soft creamy pink/peach
    ctx.fillStyle = '#fee2e2'; // rose-100 warm wall
    ctx.fillRect(0, 0, width, height);

    // Warm floor boards
    ctx.fillStyle = '#fbcfe8'; // light warm pink
    ctx.beginPath();
    ctx.moveTo(0, height * 0.85);
    ctx.lineTo(width, height * 0.85);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Wall frame with a cute heart picture inside
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(width * 0.1, height * 0.2, 50, 65);
    ctx.strokeStyle = '#fda4af'; // rose border
    ctx.lineWidth = 3;
    ctx.strokeRect(width * 0.1, height * 0.2, 50, 65);
    // Draw heart in picture frame
    ctx.fillStyle = '#f43f5e';
    ctx.font = '22px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤️', width * 0.1 + 25, height * 0.2 + 38);

    // Fairy Lights garland (Cute glowing hanging circles!)
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.1);
    ctx.quadraticCurveTo(width * 0.25, height * 0.18, width * 0.5, height * 0.1);
    ctx.quadraticCurveTo(width * 0.75, height * 0.18, width, height * 0.1);
    ctx.stroke();

    // Bulb glow details
    const bulbCount = 6;
    for (let i = 0; i <= bulbCount; i++) {
      const t = i / bulbCount;
      // Get x, y coordinate along bezier curves
      const bX = t * width;
      let bY = 0;
      if (t < 0.5) {
        // First curve segment
        const subT = t * 2;
        bY = (1 - subT) * (1 - subT) * (height * 0.1) + 2 * (1 - subT) * subT * (height * 0.18) + subT * subT * (height * 0.1);
      } else {
        // Second curve segment
        const subT = (t - 0.5) * 2;
        bY = (1 - subT) * (1 - subT) * (height * 0.1) + 2 * (1 - subT) * subT * (height * 0.18) + subT * subT * (height * 0.1);
      }

      // Bulb pulsing glow
      const pulse = 0.5 + 0.5 * Math.sin(time / 200 + i);
      const bulbColor = i % 2 === 0 ? 'rgba(253, 224, 71, ' : 'rgba(244, 63, 94, ';
      
      // Outer glow circle
      ctx.fillStyle = `${bulbColor}${0.15 * pulse})`;
      ctx.beginPath();
      ctx.arc(bX, bY, 12, 0, Math.PI * 2);
      ctx.fill();

      // Inner bulb
      ctx.fillStyle = `${bulbColor}1.0)`;
      ctx.beginPath();
      ctx.arc(bX, bY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute floating hearts rising
    ctx.fillStyle = 'rgba(244, 63, 94, 0.4)';
    for (let i = 0; i < 4; i++) {
      const floatingT = ((time / 2000) + i * 0.25) % 1;
      const hX = width * 0.8 + Math.sin(time / 500 + i) * 15;
      const hY = height * 0.8 - floatingT * (height * 0.6);
      ctx.font = `${14 + i * 4}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💖', hX, hY);
    }
  }

  ctx.restore();
}

export function drawScenicOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  id: string,
  time: number
) {
  ctx.save();

  // If realistic photo backgrounds are selected, draw highly polished realistic overlays (light leaks, vignetting, bokeh, sun shafts)
  // rather than cartoons to prevent the mismatched "illustration vs photo" visual error.
  if (REAL_BACKGROUNDS[id]) {
    if (id === 'beach') {
      // Warm, beautiful golden light leak / sun flare overlay coming from top right
      const gradient = ctx.createRadialGradient(width, 0, 0, width, 0, width * 0.7);
      gradient.addColorStop(0, 'rgba(253, 224, 71, 0.25)'); // Soft solar yellow
      gradient.addColorStop(0.5, 'rgba(251, 146, 60, 0.08)'); // Soft orange ring
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Subtle, classy dark vignette to focus on the subject
      const vignette = ctx.createRadialGradient(width/2, height/2, Math.min(width, height) * 0.4, width/2, height/2, Math.max(width, height) * 0.8);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(15, 23, 42, 0.12)'); // dark blue edge
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'park') {
      // Sweet pastel romantic mood lighting (soft pink/purple glow at bottom/corners)
      const grad = ctx.createRadialGradient(0, height, 0, 0, height, width * 0.6);
      grad.addColorStop(0, 'rgba(244, 63, 94, 0.12)'); // soft rose
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(width, height, 0, width, height, width * 0.6);
      grad2.addColorStop(0, 'rgba(168, 85, 247, 0.1)'); // soft purple
      grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'city') {
      // Cyberpunk-ish soft blue & magenta neon highlights from sides
      const leftGrad = ctx.createLinearGradient(0, 0, width * 0.3, 0);
      leftGrad.addColorStop(0, 'rgba(236, 72, 153, 0.06)'); // pink leak
      leftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, width, height);

      const rightGrad = ctx.createLinearGradient(width, 0, width * 0.7, 0);
      rightGrad.addColorStop(0, 'rgba(59, 130, 246, 0.06)'); // blue leak
      rightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(0, 0, width, height);

      // Rich dark vignette for nighttime cinema feel
      const vignette = ctx.createRadialGradient(width/2, height/2, Math.min(width, height) * 0.4, width/2, height/2, Math.max(width, height) * 0.8);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(2, 6, 23, 0.28)'); // deep night blue border
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'space') {
      // Magical deep cosmic dust overlay and soft starry particles
      const starGlow = ctx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.6);
      starGlow.addColorStop(0, 'rgba(139, 92, 246, 0.03)'); // subtle violet core
      starGlow.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
      ctx.fillStyle = starGlow;
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'room') {
      // Warm, cozy vintage bedroom filter - nostalgic soft cream overlay
      ctx.fillStyle = 'rgba(253, 186, 116, 0.04)'; // ultra-soft orange/peach filter
      ctx.fillRect(0, 0, width, height);

      const vintageVig = ctx.createRadialGradient(width/2, height/2, Math.min(width, height) * 0.45, width/2, height/2, Math.max(width, height) * 0.75);
      vintageVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vintageVig.addColorStop(1, 'rgba(120, 53, 15, 0.08)'); // warm brown vintage border
      ctx.fillStyle = vintageVig;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
    return;
  }

  if (id === 'beach') {
    // Hang some palm leaves from the top right corner
    ctx.fillStyle = 'rgba(21, 128, 61, 0.85)'; // semi-trans green
    ctx.save();
    ctx.translate(width, 0);
    const leafSway = Math.sin(time / 1200) * 0.05;
    ctx.rotate(leafSway);
    
    // Draw 3 hanging leaves
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(-Math.PI / 4 - (i * Math.PI) / 8);
      ctx.beginPath();
      ctx.ellipse(-120, 0, 120, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Draw flying seagulls at the top left
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2.5;
    const gSway = Math.sin(time / 800) * 4;
    
    // Bird 1
    ctx.beginPath();
    ctx.arc(width * 0.2, height * 0.15 + gSway, 10, Math.PI, 0, false);
    ctx.arc(width * 0.2 + 20, height * 0.15 + gSway, 10, Math.PI, 0, false);
    ctx.stroke();

    // Bird 2
    ctx.beginPath();
    ctx.arc(width * 0.32, height * 0.11 - gSway, 7, Math.PI, 0, false);
    ctx.arc(width * 0.32 + 14, height * 0.11 - gSway, 7, Math.PI, 0, false);
    ctx.stroke();

  } else if (id === 'park') {
    // Beautiful floating heart balloons at the sides
    ctx.fillStyle = '#f43f5e'; // sweet pink/red balloon
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    
    // Balloon 1 Left side
    const bY1 = height * 0.5 + Math.sin(time / 1000) * 15;
    ctx.beginPath();
    ctx.ellipse(width * 0.08, bY1, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // String
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(width * 0.08, bY1 + 20);
    ctx.quadraticCurveTo(width * 0.08 - 10, bY1 + 60, width * 0.08, bY1 + 100);
    ctx.stroke();

    // Balloon 2 Right side
    const bY2 = height * 0.42 + Math.cos(time / 1200) * 12;
    ctx.fillStyle = '#10b981'; // green balloon
    ctx.beginPath();
    ctx.ellipse(width * 0.91, bY2, 13, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // String
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(width * 0.91, bY2 + 18);
    ctx.quadraticCurveTo(width * 0.91 + 8, bY2 + 55, width * 0.91, bY2 + 90);
    ctx.stroke();

  } else if (id === 'space') {
    // High-tech sci-fi cockpit HUD overlay!
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)'; // glowing cyan
    ctx.lineWidth = 2;
    
    // HUD boundary lines
    ctx.strokeRect(20, 20, width - 40, height - 40);
    
    // Crosshair in the center
    ctx.beginPath();
    ctx.moveTo(width / 2 - 20, height / 2);
    ctx.lineTo(width / 2 - 5, height / 2);
    ctx.moveTo(width / 2 + 5, height / 2);
    ctx.lineTo(width / 2 + 20, height / 2);
    ctx.moveTo(width / 2, height / 2 - 20);
    ctx.lineTo(width / 2, height / 2 - 5);
    ctx.moveTo(width / 2, height / 2 + 5);
    ctx.lineTo(width / 2, height / 2 + 20);
    ctx.stroke();

    // Mini circle in center
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 35, 0, Math.PI * 2);
    ctx.stroke();

    // Corner tech decals
    ctx.fillStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.fillRect(20, 20, 25, 6);
    ctx.fillRect(20, 20, 6, 25);
    
    ctx.fillRect(width - 45, 20, 25, 6);
    ctx.fillRect(width - 26, 20, 6, 25);

    ctx.fillRect(20, height - 26, 25, 6);
    ctx.fillRect(20, height - 45, 6, 25);

    ctx.fillRect(width - 45, height - 26, 25, 6);
    ctx.fillRect(width - 26, height - 45, 6, 25);

    // Dynamic HUD scanning line
    const scanY = (time / 10) % (height - 40) + 20;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, scanY);
    ctx.lineTo(width - 20, scanY);
    ctx.stroke();

  } else if (id === 'room') {
    // Beautiful flower garland at the top corners
    ctx.font = '24px "Inter", sans-serif';
    ctx.textAlign = 'center';
    
    // Top Left Flower cluster
    ctx.fillText('🌸', 40, 45);
    ctx.fillText('🌿', 65, 40);
    ctx.fillText('🌸', 50, 65);

    // Top Right Flower cluster
    ctx.fillText('🌸', width - 40, 45);
    ctx.fillText('🌿', width - 65, 40);
    ctx.fillText('🌸', width - 50, 65);
  }

  ctx.restore();
}

// Draw a super cute animated virtual avatar (pastel cream bear) with responsive poses matching each photo index
export function drawVirtualAvatar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  poseIndex: number,
  isCountingDown: boolean,
  countdownVal: number
) {
  ctx.save();
  const centerX = width / 2;
  const centerY = height * 0.58;
  const size = Math.min(width, height) * 0.38;

  // Time-based idle bobbing animations
  const bounceY = Math.sin(time / 220) * 8;
  const tiltAngle = Math.sin(time / 450) * 0.04;

  ctx.translate(centerX, centerY + bounceY);
  ctx.rotate(tiltAngle);

  // Character body skin colors (beautiful cream/peach tone or custom cozy white-bear style)
  const bodyColor = '#fffaf3'; // warm peach-white
  const pinkPink = '#fda4af'; // soft rose for blush
  const earColor = '#ffe4e6'; // interior ear tone

  // Hand drawing helper
  const drawHand = (x: number, y: number, r: number) => {
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  // 1. Ears
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#c2410c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-size * 0.45, -size * 0.45, size * 0.22, 0, Math.PI * 2); // left ear
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size * 0.45, -size * 0.45, size * 0.22, 0, Math.PI * 2); // right ear
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = earColor;
  ctx.beginPath();
  ctx.arc(-size * 0.45, -size * 0.45, size * 0.12, 0, Math.PI * 2); // interior
  ctx.arc(size * 0.45, -size * 0.45, size * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // 2. Torso/Shoulders (Wearing a lovely pastel pink shirt!)
  ctx.fillStyle = '#ffe4e6'; 
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-size * 0.65, size * 0.8);
  ctx.quadraticCurveTo(-size * 0.4, size * 0.1, 0, size * 0.15);
  ctx.quadraticCurveTo(size * 0.4, size * 0.1, size * 0.65, size * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Collar details
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, size * 0.15);
  ctx.lineTo(-size * 0.15, size * 0.22);
  ctx.lineTo(0, size * 0.3);
  ctx.lineTo(size * 0.15, size * 0.22);
  ctx.closePath();
  ctx.fill();

  // 3. Face/Head
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#c2410c';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Blush cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.28, size * 0.1, size * 0.08, size * 0.05, 0, 0, Math.PI * 2);
  ctx.ellipse(size * 0.28, size * 0.1, size * 0.08, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes and facial features (warm dark brown)
  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';

  const drawNormalEyes = () => {
    ctx.beginPath();
    ctx.arc(-size * 0.2, -size * 0.05, 6, 0, Math.PI * 2);
    ctx.arc(size * 0.2, -size * 0.05, 6, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawWinkEyes = () => {
    ctx.beginPath();
    ctx.arc(-size * 0.2, -size * 0.05, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.2, -size * 0.05, 10, Math.PI, 0, true);
    ctx.stroke();
  };

  const drawSmileEyes = () => {
    ctx.beginPath();
    ctx.arc(-size * 0.18, -size * 0.05, 10, Math.PI, 0, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(size * 0.18, -size * 0.05, 10, Math.PI, 0, true);
    ctx.stroke();
  };

  const drawExcitedEyes = () => {
    ctx.beginPath();
    // Left >
    ctx.moveTo(-size * 0.24, -size * 0.08);
    ctx.lineTo(-size * 0.14, -size * 0.05);
    ctx.lineTo(-size * 0.24, -size * 0.02);
    // Right <
    ctx.moveTo(size * 0.24, -size * 0.08);
    ctx.lineTo(size * 0.14, -size * 0.05);
    ctx.lineTo(size * 0.24, -size * 0.02);
    ctx.stroke();
  };

  const drawNoseAndMouth = (happy = true) => {
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.02);
    ctx.lineTo(-6, size * 0.07);
    ctx.lineTo(6, size * 0.07);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    if (happy) {
      ctx.beginPath();
      ctx.arc(0, size * 0.07, 10, 0, Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, size * 0.12);
      ctx.quadraticCurveTo(0, size * 0.08, 10, size * 0.12);
      ctx.stroke();
    }
  };

  // Draw Pose specific expressions & hands
  if (poseIndex === 0) {
    // POSE 1: Welcome wave
    drawNormalEyes();
    drawNoseAndMouth(true);
    drawHand(-size * 0.45, size * 0.45, 14);
    const waveAngle = Math.sin(time / 150) * 0.25;
    ctx.save();
    ctx.translate(size * 0.45, size * 0.38);
    ctx.rotate(waveAngle);
    drawHand(0, -15, 14);
    ctx.restore();
  } else if (poseIndex === 1) {
    // POSE 2: Wink & Floating Hearts
    drawWinkEyes();
    drawNoseAndMouth(true);
    
    // Floating hearts
    ctx.save();
    ctx.font = '24px sans-serif';
    const heartY = -size * 0.85 - ((time / 6) % 50);
    ctx.fillText('💖', size * 0.3, heartY);
    ctx.restore();

    drawHand(-size * 0.35, size * 0.25, 14);
    drawHand(size * 0.35, size * 0.25, 14);
  } else if (poseIndex === 2) {
    // POSE 3: Victory V pose
    drawSmileEyes();
    drawNoseAndMouth(true);
    
    // Draw V fingers
    const vOffset = Math.sin(time / 120) * 6;
    ctx.save();
    ctx.translate(size * 0.4, size * 0.2 + vOffset);
    drawHand(0, 0, 14);
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-5, -8); ctx.lineTo(-10, -25);
    ctx.moveTo(5, -8); ctx.lineTo(10, -25);
    ctx.stroke();
    ctx.restore();

    drawHand(-size * 0.4, size * 0.45, 14);
  } else if (poseIndex === 3) {
    // POSE 4: Flower cheeks
    drawExcitedEyes();
    drawNoseAndMouth(true);
    drawHand(-size * 0.32, size * 0.12, 14);
    drawHand(size * 0.32, size * 0.12, 14);

    ctx.save();
    ctx.font = '24px sans-serif';
    ctx.fillText('🌸', -size * 0.6, -size * 0.65);
    ctx.fillText('🌸', size * 0.6, -size * 0.65);
    ctx.restore();
  } else if (poseIndex === 4) {
    // POSE 5: Heart shape
    drawSmileEyes();
    drawNoseAndMouth(true);

    ctx.save();
    ctx.translate(0, -size * 0.65);
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤️', 0, 0);
    ctx.restore();

    drawHand(-size * 0.2, -size * 0.52, 14);
    drawHand(size * 0.2, -size * 0.52, 14);
  } else {
    // POSE 6: Cute kitty ears
    drawExcitedEyes();
    drawNoseAndMouth(true);

    const pawY = size * 0.22 + Math.sin(time / 160) * 5;
    drawHand(-size * 0.36, pawY, 14);
    drawHand(size * 0.36, pawY, 14);
    
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    // Whiskers left
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.08); ctx.lineTo(-size * 0.46, size * 0.05);
    ctx.moveTo(-size * 0.3, size * 0.12); ctx.lineTo(-size * 0.5, size * 0.12);
    // Whiskers right
    ctx.moveTo(size * 0.3, size * 0.08); ctx.lineTo(size * 0.46, size * 0.05);
    ctx.moveTo(size * 0.3, size * 0.12); ctx.lineTo(size * 0.5, size * 0.12);
    ctx.stroke();
  }

  ctx.restore();
}
