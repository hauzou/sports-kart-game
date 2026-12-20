(function () {
  'use strict';

  function getColorScheme(colorId) {
    const list = window.KART_DATA.CAR_COLORS;
    return list.find(c => c.id === colorId) || list[0];
  }

  function getWheelScheme(wheelId) {
    const list = window.KART_DATA.WHEEL_COLORS;
    return list.find(w => w.id === wheelId) || list[0];
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawStarShape(ctx, cx, cy, outerR, innerR, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawBoltShape(ctx, cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.12, cy - size * 0.9);
    ctx.lineTo(cx - size * 0.55, cy + size * 0.05);
    ctx.lineTo(cx + size * 0.02, cy + size * 0.05);
    ctx.lineTo(cx - size * 0.22, cy + size * 0.9);
    ctx.lineTo(cx + size * 0.55, cy - size * 0.12);
    ctx.lineTo(cx - size * 0.02, cy - size * 0.12);
    ctx.closePath();
  }

  function rainbowColor(time, shift) {
    const hue = ((time * 360) + (shift || 0)) % 360;
    return 'hsl(' + Math.floor(hue) + ', 95%, 58%)';
  }

  function drawRearCar(ctx, x, y, width, opts) {
    if (!width || width < 4) return;
    const o = opts || {};
    const model = o.model || 'gt';
    const baseScheme = getColorScheme(o.color);
    const subScheme = o.subColor ? getColorScheme(o.subColor) : null;
    const wheelScheme = getWheelScheme(o.wheelColor);
    const decal = o.decal || 'none';
    const number = o.number || '';
    const steer = Math.max(-1, Math.min(1, o.steer || 0));
    const braking = !!o.braking;
    const boosting = !!o.boosting;
    const starMode = !!o.starMode;
    const spinTimer = o.spinTimer || 0;
    const time = o.time || 0;
    const driftCharge = o.driftCharge || 0;
    const evo = Math.max(1, Math.min(3, o.evolution || 1));
    const upg = o.upgrades || { engine: 1, tires: 1, nitro: 1 };
    const eLv = upg.engine || 1;
    const tLv = upg.tires || 1;
    const nLv = upg.nitro || 1;

    const mainCol = starMode ? rainbowColor(time, 0) : baseScheme.main;
    const darkCol = starMode ? rainbowColor(time, 60) : baseScheme.dark;
    const lightCol = starMode ? '#ffffff' : baseScheme.light;
    const subMain = starMode ? rainbowColor(time, 180) : (subScheme ? subScheme.main : baseScheme.accent);
    const subDark = starMode ? rainbowColor(time, 220) : (subScheme ? subScheme.dark : baseScheme.dark);
    const subLight = starMode ? '#ffffff' : (subScheme ? subScheme.light : baseScheme.light);
    const accentCol = subMain;

    const s = width / 160;
    ctx.save();
    ctx.translate(x, y);

    // Subtle spin wobble on banana hit
    if (spinTimer > 0) {
      const wobble = Math.sin(spinTimer * 28) * 0.25;
      ctx.rotate(wobble);
      const sq = 0.86 + Math.abs(Math.cos(spinTimer * 22)) * 0.14;
      ctx.scale(sq, 1);
    } else {
      ctx.rotate(steer * 0.055);
    }

    ctx.scale(s, s);

    // Evolution Energy Aura & Plasma Wings (Stage 2 Super / Stage 3 Legend)
    if (evo >= 2 && !starMode) {
      const isLegend = evo >= 3;
      const auraR = isLegend ? 104 : 88;
      const aura = ctx.createRadialGradient(0, -36, 12, 0, -36, auraR);
      if (isLegend) {
        aura.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        aura.addColorStop(0.55, 'hsla(' + Math.floor((time * 220) % 360) + ', 95%, 62%, 0.32)');
        aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      } else {
        aura.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
        aura.addColorStop(0.6, 'rgba(34, 211, 238, 0.2)');
        aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -36, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Translucent plasma wings flaring out on both sides
      [-1, 1].forEach(side => {
        const wingFlap = Math.sin(time * 8) * 3;
        ctx.save();
        ctx.scale(side, 1);
        const wGrad = ctx.createLinearGradient(44, -40, isLegend ? 108 : 90, -76);
        wGrad.addColorStop(0, isLegend ? 'rgba(254, 240, 138, 0.9)' : 'rgba(186, 230, 253, 0.85)');
        wGrad.addColorStop(1, isLegend ? 'rgba(236, 72, 153, 0.18)' : 'rgba(14, 165, 233, 0.15)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(46, -40);
        ctx.lineTo(isLegend ? 106 : 86, -72 + wingFlap);
        ctx.lineTo(isLegend ? 88 : 74, -46 + wingFlap * 0.5);
        ctx.lineTo(isLegend ? 98 : 76, -34 + wingFlap * 0.4);
        ctx.lineTo(48, -28);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isLegend ? '#fef08a' : '#e0f2fe';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Rainbow star aura
    if (starMode) {
      const aura = ctx.createRadialGradient(0, -34, 10, 0, -34, 96);
      aura.addColorStop(0, 'rgba(255,255,255,0.65)');
      aura.addColorStop(0.5, 'hsla(' + Math.floor((time * 400) % 360) + ', 95%, 60%, 0.45)');
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -34, 96, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neon underglow (Nitro Lv.2+)
    if (nLv >= 2 && !starMode) {
      const glowCol = nLv >= 3
        ? 'hsla(' + Math.floor((time * 180) % 360) + ', 95%, 58%, 0.45)'
        : 'rgba(34, 211, 238, 0.42)';
      const under = ctx.createRadialGradient(0, -4, 6, 0, -4, 86);
      under.addColorStop(0, glowCol);
      under.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.ellipse(0, -2, 86, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 2, (model === 'formula' || model === 'dragon') ? 76 : 68, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tire specs per model + tire upgrades
    const tireX = (model === 'formula' || model === 'dragon') ? 62 : 52;
    const tireW = (model === 'formula' ? 28 : 24) + (tLv - 1) * 4;
    const tireH = model === 'formula' ? 36 : 34;

    // Rear wheels
    [-1, 1].forEach(side => {
      const tx = side * tireX - tireW / 2 + steer * 2;
      const ty = -tireH + 2;
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, tx, ty, tireW, tireH, 6);
      ctx.fill();

      // Tread highlight
      ctx.fillStyle = tLv >= 3 ? 'rgba(250,204,21,0.22)' : 'rgba(255,255,255,0.12)';
      roundRect(ctx, tx + 3, ty + 4, tireW - 6, 8, 3);
      ctx.fill();

      // Subtle rim band (brighter when upgraded)
      ctx.fillStyle = tLv >= 2 ? '#fef08a' : wheelScheme.color;
      ctx.fillRect(side < 0 ? tx + tireW - 3.5 : tx, ty + 7, 3.5, tireH - 14);
    });

    // Lower diffuser & exhaust pipes
    ctx.fillStyle = '#1e293b';
    roundRect(ctx, -46, -24, 92, 16, 4);
    ctx.fill();

    // Exhaust tips (Quad exhaust on Engine Lv.2+ or dragon hypercar)
    const exhaustXs = (eLv >= 2 || model === 'dragon') ? [-30, -16, 16, 30] : [-22, 22];
    exhaustXs.forEach(ex => {
      ctx.fillStyle = eLv >= 3 ? '#facc15' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(ex, -16, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, -16, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Drift sparks under rear tires (enhanced charge sparks for Mini-Turbo!)
    if ((Math.abs(steer) > 0.45 && o.speedRatio && o.speedRatio > 0.5 || driftCharge > 0.25) && spinTimer <= 0) {
      const sparkSide = steer >= 0 ? -1 : 1;
      const isCharged = driftCharge >= 0.75;
      const isCharging = driftCharge > 0.25;
      const count = isCharged ? 7 : isCharging ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const spread = isCharged ? 22 : 14;
        const sx = sparkSide * (tireX - 6 + Math.sin(time * 48 + i * 2) * spread);
        const sy = -2 - Math.abs(Math.cos(time * 60 + i * 3)) * (isCharged ? 26 : 16);
        ctx.fillStyle = isCharged
          ? (i % 2 === 0 ? '#f97316' : '#fef08a')
          : (i % 2 === 0 ? '#38bdf8' : '#e0f2fe');
        ctx.beginPath();
        ctx.arc(sx, sy, (isCharged ? 4.2 : 2.8) + (i % 2) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const subBodyGrad = ctx.createLinearGradient(0, -72, 0, -14);
    subBodyGrad.addColorStop(0, subLight);
    subBodyGrad.addColorStop(0.32, subMain);
    subBodyGrad.addColorStop(1, subDark);

    // Body silhouette per model
    if (model === 'dragon') {
      // Aggressive wide-body hypercar with twin dragon fins & split wing
      const bodyGrad = ctx.createLinearGradient(0, -68, 0, -14);
      bodyGrad.addColorStop(0, lightCol);
      bodyGrad.addColorStop(0.28, mainCol);
      bodyGrad.addColorStop(1, darkCol);

      // Wide sculpted rear haunches
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-66, -16);
      ctx.lineTo(-62, -38);
      ctx.lineTo(-46, -46);
      ctx.lineTo(46, -46);
      ctx.lineTo(62, -38);
      ctx.lineTo(66, -16);
      ctx.closePath();
      ctx.fill();

      // Two-tone lower rear bumper trim strip
      if (subScheme) {
        ctx.fillStyle = subMain;
        roundRect(ctx, -56, -23, 112, 5, 2);
        ctx.fill();
      }

      // Low fighter-jet cockpit
      ctx.fillStyle = subScheme ? subBodyGrad : bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-36, -44);
      ctx.lineTo(-22, -64);
      ctx.lineTo(22, -64);
      ctx.lineTo(36, -44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-26, -46);
      ctx.lineTo(-16, -60);
      ctx.lineTo(16, -60);
      ctx.lineTo(26, -46);
      ctx.closePath();
      ctx.fill();

      // Twin vertical dragon tail fins
      ctx.fillStyle = subScheme ? subMain : darkCol;
      ctx.beginPath();
      ctx.moveTo(-54, -44);
      ctx.lineTo(-64, -78);
      ctx.lineTo(-40, -52);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(54, -44);
      ctx.lineTo(64, -78);
      ctx.lineTo(40, -52);
      ctx.closePath();
      ctx.fill();

      // Raised split spoiler with glowing accent edge
      ctx.fillStyle = subScheme ? subDark : '#1e293b';
      roundRect(ctx, -60, -70, 52, 8, 2);
      ctx.fill();
      roundRect(ctx, 8, -70, 52, 8, 2);
      ctx.fill();
      ctx.fillStyle = subScheme ? subMain : '#facc15';
      roundRect(ctx, -60, -70, 52, 2.5, 1);
      ctx.fill();
      roundRect(ctx, 8, -70, 52, 2.5, 1);
      ctx.fill();
    } else if (model === 'cyber') {
      // Futuristic sleek wedge with full-width neon light bar
      const bodyGrad = ctx.createLinearGradient(0, -64, 0, -14);
      bodyGrad.addColorStop(0, lightCol);
      bodyGrad.addColorStop(0.3, mainCol);
      bodyGrad.addColorStop(1, darkCol);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-64, -16);
      ctx.lineTo(-56, -42);
      ctx.lineTo(-34, -60);
      ctx.lineTo(34, -60);
      ctx.lineTo(56, -42);
      ctx.lineTo(64, -16);
      ctx.closePath();
      ctx.fill();

      // Two-tone angled outer fender/shoulder panels & rear deck stripe
      if (subScheme) {
        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-60, -18);
        ctx.lineTo(-53, -40);
        ctx.lineTo(-39, -52);
        ctx.lineTo(-34, -44);
        ctx.lineTo(-44, -18);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(60, -18);
        ctx.lineTo(53, -40);
        ctx.lineTo(39, -52);
        ctx.lineTo(34, -44);
        ctx.lineTo(44, -18);
        ctx.closePath();
        ctx.fill();
        roundRect(ctx, -38, -24, 76, 5, 2);
        ctx.fill();
      }

      // Sleek glass canopy
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-30, -45);
      ctx.lineTo(-20, -57);
      ctx.lineTo(20, -57);
      ctx.lineTo(30, -45);
      ctx.closePath();
      ctx.fill();

      // Glowing cyber neon wing arc
      ctx.strokeStyle = subScheme ? subMain : '#22d3ee';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-58, -48);
      ctx.lineTo(-42, -68);
      ctx.lineTo(42, -68);
      ctx.lineTo(58, -48);
      ctx.stroke();

      // Full-width glowing light bar
      ctx.fillStyle = subScheme ? subMain : '#22d3ee';
      roundRect(ctx, -56, -38, 112, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -46, -37, 92, 2, 1);
      ctx.fill();
    } else if (model === 'formula') {
      // Low wide F1-inspired wedge
      const bodyGrad = ctx.createLinearGradient(0, -56, 0, -14);
      bodyGrad.addColorStop(0, lightCol);
      bodyGrad.addColorStop(0.35, mainCol);
      bodyGrad.addColorStop(1, darkCol);

      // Side pods
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-54, -18);
      ctx.lineTo(-46, -34);
      ctx.lineTo(-22, -40);
      ctx.lineTo(22, -40);
      ctx.lineTo(46, -34);
      ctx.lineTo(54, -18);
      ctx.closePath();
      ctx.fill();

      // Center airbox & engine cover
      ctx.fillStyle = subScheme ? subBodyGrad : bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-18, -36);
      ctx.lineTo(-10, -58);
      ctx.lineTo(10, -58);
      ctx.lineTo(18, -36);
      ctx.closePath();
      ctx.fill();

      // Driver helmet peeking out
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.arc(0, -59, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, -59, 6.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wide F1 rear wing
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -4, -56, 8, 22, 2);
      ctx.fill();
      ctx.fillStyle = subScheme ? subMain : darkCol;
      roundRect(ctx, -56, -68, 112, 12, 3);
      ctx.fill();
      ctx.fillStyle = subScheme ? subLight : accentCol;
      roundRect(ctx, -56, -68, 112, 3, 2);
      ctx.fill();
      // Wing endplates
      ctx.fillStyle = subScheme ? subDark : mainCol;
      roundRect(ctx, -58, -72, 6, 22, 2);
      ctx.fill();
      roundRect(ctx, 52, -72, 6, 22, 2);
      ctx.fill();
    } else if (model === 'agile') {
      // Compact sporty hot-hatch / coupe with curved roof & ducktail
      const bodyGrad = ctx.createLinearGradient(0, -68, 0, -14);
      bodyGrad.addColorStop(0, lightCol);
      bodyGrad.addColorStop(0.28, mainCol);
      bodyGrad.addColorStop(1, darkCol);

      // Lower body
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-58, -16);
      ctx.quadraticCurveTo(-60, -38, -48, -44);
      ctx.lineTo(48, -44);
      ctx.quadraticCurveTo(60, -38, 58, -16);
      ctx.closePath();
      ctx.fill();

      // Two-tone rear bumper accent trim
      if (subScheme) {
        ctx.fillStyle = subMain;
        roundRect(ctx, -50, -23, 100, 4.5, 2);
        ctx.fill();
      }

      // Rounded greenhouse cabin
      ctx.fillStyle = subScheme ? subBodyGrad : bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-42, -42);
      ctx.quadraticCurveTo(-36, -72, 0, -73);
      ctx.quadraticCurveTo(36, -72, 42, -42);
      ctx.closePath();
      ctx.fill();

      // Glossy rear window
      const winGrad = ctx.createLinearGradient(0, -68, 0, -45);
      winGrad.addColorStop(0, '#0f172a');
      winGrad.addColorStop(1, '#334155');
      ctx.fillStyle = winGrad;
      ctx.beginPath();
      ctx.moveTo(-32, -46);
      ctx.quadraticCurveTo(-26, -65, 0, -66);
      ctx.quadraticCurveTo(26, -65, 32, -46);
      ctx.closePath();
      ctx.fill();

      // Window shine
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(-22, -49);
      ctx.lineTo(-10, -63);
      ctx.lineTo(-2, -63);
      ctx.lineTo(-14, -49);
      ctx.closePath();
      ctx.fill();

      // Cute sporty ducktail spoiler
      ctx.fillStyle = subScheme ? subDark : darkCol;
      ctx.beginPath();
      ctx.moveTo(-48, -44);
      ctx.lineTo(-42, -52);
      ctx.lineTo(42, -52);
      ctx.lineTo(48, -44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accentCol;
      roundRect(ctx, -40, -52, 80, 3, 1.5);
      ctx.fill();
    } else {
      // GT supercar: wide sculpted haunches + twin-strut big wing
      const bodyGrad = ctx.createLinearGradient(0, -66, 0, -14);
      bodyGrad.addColorStop(0, lightCol);
      bodyGrad.addColorStop(0.28, mainCol);
      bodyGrad.addColorStop(1, darkCol);

      // Main rear body
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-62, -16);
      ctx.lineTo(-58, -36);
      ctx.lineTo(-48, -44);
      ctx.lineTo(48, -44);
      ctx.lineTo(58, -36);
      ctx.lineTo(62, -16);
      ctx.closePath();
      ctx.fill();

      // Two-tone rear haunch bumper accent
      if (subScheme) {
        ctx.fillStyle = subMain;
        roundRect(ctx, -54, -23, 108, 4.5, 2);
        ctx.fill();
      }

      // Sleek cabin
      ctx.fillStyle = subScheme ? subBodyGrad : bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-42, -43);
      ctx.lineTo(-28, -64);
      ctx.lineTo(28, -64);
      ctx.lineTo(42, -43);
      ctx.closePath();
      ctx.fill();

      // Rear window
      const winGrad = ctx.createLinearGradient(0, -61, 0, -45);
      winGrad.addColorStop(0, '#0f172a');
      winGrad.addColorStop(1, '#334155');
      ctx.fillStyle = winGrad;
      ctx.beginPath();
      ctx.moveTo(-34, -46);
      ctx.lineTo(-23, -60);
      ctx.lineTo(23, -60);
      ctx.lineTo(34, -46);
      ctx.closePath();
      ctx.fill();

      // Window shine
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(-20, -47);
      ctx.lineTo(-10, -59);
      ctx.lineTo(-2, -59);
      ctx.lineTo(-12, -47);
      ctx.closePath();
      ctx.fill();

      // Wing struts
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, -30, -60, 6, 18, 2);
      ctx.fill();
      roundRect(ctx, 24, -60, 6, 18, 2);
      ctx.fill();

      // Big GT wing
      ctx.fillStyle = subScheme ? subMain : darkCol;
      roundRect(ctx, -56, -64, 112, 9, 4);
      ctx.fill();
      ctx.fillStyle = subScheme ? subLight : accentCol;
      roundRect(ctx, -56, -64, 112, 2.8, 1.5);
      ctx.fill();
      ctx.fillStyle = subScheme ? subDark : mainCol;
      roundRect(ctx, -58, -67, 5, 16, 2);
      ctx.fill();
      roundRect(ctx, 53, -67, 5, 16, 2);
      ctx.fill();
    }

    // Decals on rear bumper / engine deck
    if (decal === 'stripes') {
      ctx.fillStyle = accentCol;
      ctx.fillRect(-10, -44, 7, 22);
      ctx.fillRect(3, -44, 7, 22);
    } else if (decal === 'bolt') {
      ctx.fillStyle = '#fef08a';
      drawBoltShape(ctx, 0, -32, 11);
      ctx.fill();
    } else if (decal === 'star') {
      ctx.fillStyle = '#fef08a';
      drawStarShape(ctx, 0, -32, 10, 4.5, 5);
      ctx.fill();
    }

    // Number badge
    if (number && width >= 44) {
      const badgeW = 24;
      const badgeH = 14;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(ctx, -badgeW / 2, -40, badgeW, badgeH, 3);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(number, 0, -32.5);
    }

    // Taillights
    const tailY = model === 'formula' ? -30 : -34;
    const tailGlow = braking ? '#ff1e42' : '#ff4d6d';
    if (braking) {
      ctx.fillStyle = 'rgba(255, 30, 66, 0.5)';
      ctx.beginPath();
      ctx.arc(-40, tailY + 3, 14, 0, Math.PI * 2);
      ctx.arc(40, tailY + 3, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = tailGlow;
    roundRect(ctx, -50, tailY, 22, 7, 3);
    ctx.fill();
    roundRect(ctx, 28, tailY, 22, 7, 3);
    ctx.fill();
    ctx.fillStyle = braking ? '#fef08a' : '#fecdd3';
    roundRect(ctx, -46, tailY + 1.5, 14, 3, 1.5);
    ctx.fill();
    roundRect(ctx, 32, tailY + 1.5, 14, 3, 1.5);
    ctx.fill();

    // Nitro boost exhaust flames (scaled by Nitro Lv & emits from all active exhausts!)
    if (boosting || starMode) {
      const flameScale = 1 + (nLv - 1) * 0.22;
      exhaustXs.forEach((ex, i) => {
        const flick = 1 + Math.sin(time * 55 + i * 2) * 0.25;
        const len = (starMode ? 40 : 30) * flameScale * flick;
        const flameGrad = ctx.createLinearGradient(ex, -14, ex, -14 + len);
        flameGrad.addColorStop(0, '#ffffff');
        flameGrad.addColorStop(0.3, starMode ? rainbowColor(time, i * 120) : (nLv >= 3 ? '#ec4899' : '#38bdf8'));
        flameGrad.addColorStop(0.75, '#f97316');
        flameGrad.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(ex - 6.5, -14);
        ctx.quadraticCurveTo(ex, -14 + len * 1.18, ex + 6.5, -14);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Legend Evolution Golden Crown Emblem & Orbiting Sparkles
    if (evo >= 3 && width >= 44) {
      const cyCrown = model === 'formula' ? -78 : -84;
      ctx.save();
      ctx.translate(0, cyCrown + Math.sin(time * 5) * 2);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(-16, -6);
      ctx.lineTo(-6, 0);
      ctx.lineTo(0, -10);
      ctx.lineTo(6, 0);
      ctx.lineTo(16, -6);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < 4; i++) {
        const ang = time * 3.2 + i * (Math.PI / 2);
        const sx = Math.cos(ang) * 76;
        const sy = -42 + Math.sin(ang * 1.4) * 22;
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#38bdf8';
        drawStarShape(ctx, sx, sy, 7, 3, 4);
        ctx.fill();
      }
    }

    // Star sparkles
    if (starMode) {
      for (let i = 0; i < 4; i++) {
        const ang = time * 4 + i * (Math.PI / 2);
        const sx = Math.cos(ang) * 68;
        const sy = -36 + Math.sin(ang * 1.5) * 24;
        ctx.fillStyle = '#fef08a';
        drawStarShape(ctx, sx, sy, 8, 3.5, 4);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawShowcaseCar(ctx, width, height, opts, time) {
    ctx.clearRect(0, 0, width, height);
    const o = opts || {};
    const model = o.model || 'gt';
    const scheme = getColorScheme(o.color);
    const subScheme = o.subColor ? getColorScheme(o.subColor) : null;
    const subMain = subScheme ? subScheme.main : scheme.accent;
    const subDark = subScheme ? subScheme.dark : scheme.dark;
    const subLight = subScheme ? subScheme.light : scheme.light;
    const wheelScheme = getWheelScheme(o.wheelColor);
    const decal = o.decal || 'none';
    const number = o.number || '01';
    const revving = !!o.revving;
    const t = time || 0;
    const upg = o.upgrades || { engine: 1, tires: 1, nitro: 1 };
    const eLv = upg.engine || 1;
    const tLv = upg.tires || 1;
    const nLv = upg.nitro || 1;
    const evo = Math.max(1, Math.min(3, o.evolution || 1));
    const evoFlash = Math.max(0, Math.min(1, o.evoFlash || 0));

    // Bright showroom backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.55, '#1e3a8a');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Overhead spotlight cone
    const spot = ctx.createRadialGradient(width * 0.5, height * 0.25, 10, width * 0.5, height * 0.5, width * 0.55);
    spot.addColorStop(0, 'rgba(255,255,255,0.26)');
    spot.addColorStop(0.6, 'rgba(56,189,248,0.08)');
    spot.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.72;
    const s = Math.min(width / 460, height / 250);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    // Glowing turntable platform
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, 14, 195, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    const ringGrad = ctx.createLinearGradient(-195, 0, 195, 0);
    ringGrad.addColorStop(0, '#38bdf8');
    ringGrad.addColorStop(0.5, '#facc15');
    ringGrad.addColorStop(1, '#ec4899');
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 12, 192, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating light ticks on turntable
    for (let i = 0; i < 8; i++) {
      const ang = t * 0.9 + (i * Math.PI) / 4;
      const px = Math.cos(ang) * 176;
      const py = 12 + Math.sin(ang) * 28;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.7)' : 'rgba(56,189,248,0.7)';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft bounce & rev shake
    const bounce = Math.sin(t * 3.2) * 2.5 + (revving ? Math.sin(t * 60) * 3 : 0);
    const shakeX = revving ? Math.cos(t * 72) * 2.5 : 0;

    // Neon underglow on turntable (Nitro Lv.2+)
    if (nLv >= 2) {
      const glowCol = nLv >= 3
        ? 'hsla(' + Math.floor((t * 160) % 360) + ', 95%, 58%, 0.48)'
        : 'rgba(34, 211, 238, 0.45)';
      const under = ctx.createRadialGradient(0, 6, 12, 0, 6, 165);
      under.addColorStop(0, glowCol);
      under.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.ellipse(0, 8, 165, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 152, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(shakeX, bounce);

    // Exhaust flame when revving (stronger with higher Nitro Lv)
    if (revving) {
      const fl = (44 + (nLv - 1) * 18) + Math.sin(t * 80) * 16;
      const fGrad = ctx.createLinearGradient(-150, -24, -150 - fl, -24);
      fGrad.addColorStop(0, '#ffffff');
      fGrad.addColorStop(0.35, nLv >= 3 ? '#ec4899' : '#38bdf8');
      fGrad.addColorStop(0.8, '#f97316');
      fGrad.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(-148, -32 - (eLv >= 2 ? 4 : 0));
      ctx.lineTo(-150 - fl, -22);
      ctx.lineTo(-148, -14 + (eLv >= 2 ? 4 : 0));
      ctx.closePath();
      ctx.fill();
    }

    // Main car body gradient
    const bodyGrad = ctx.createLinearGradient(0, -102, 0, -12);
    bodyGrad.addColorStop(0, scheme.light);
    bodyGrad.addColorStop(0.32, scheme.main);
    bodyGrad.addColorStop(1, scheme.dark);

    const subGrad = ctx.createLinearGradient(0, -102, 0, -12);
    subGrad.addColorStop(0, subLight);
    subGrad.addColorStop(0.32, subMain);
    subGrad.addColorStop(1, subDark);

    if (model === 'dragon') {
      // Sharp hypercar with twin dragon rear fins
      ctx.fillStyle = subScheme ? subGrad : scheme.dark;
      ctx.beginPath();
      ctx.moveTo(-126, -54);
      ctx.lineTo(-162, -106);
      ctx.lineTo(-136, -64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = subScheme ? subMain : '#facc15';
      roundRect(ctx, -166, -96, 48, 5, 2);
      ctx.fill();

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-152, -16);
      ctx.lineTo(-148, -50);
      ctx.lineTo(-108, -62);
      ctx.lineTo(-56, -96);
      ctx.lineTo(14, -92);
      ctx.lineTo(80, -52);
      ctx.lineTo(162, -24);
      ctx.lineTo(158, -14);
      ctx.closePath();
      ctx.fill();

      // Two-tone roof ridge & bold lower aero side skirt
      if (subScheme) {
        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-108, -62);
        ctx.lineTo(-56, -96);
        ctx.lineTo(14, -92);
        ctx.lineTo(30, -80);
        ctx.lineTo(-52, -86);
        ctx.lineTo(-96, -58);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = subDark;
        ctx.beginPath();
        ctx.moveTo(-150, -28);
        ctx.lineTo(156, -22);
        ctx.lineTo(158, -14);
        ctx.lineTo(-152, -16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = subMain;
        ctx.fillRect(-150, -28, 290, 4);
      }

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-88, -58);
      ctx.lineTo(-48, -88);
      ctx.lineTo(10, -84);
      ctx.lineTo(54, -52);
      ctx.closePath();
      ctx.fill();

      // Aggressive side intake
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-58, -28);
      ctx.lineTo(-22, -48);
      ctx.lineTo(12, -32);
      ctx.closePath();
      ctx.fill();
    } else if (model === 'cyber') {
      // Futuristic low neon wedge
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-152, -16);
      ctx.lineTo(-144, -54);
      ctx.lineTo(-76, -86);
      ctx.lineTo(28, -82);
      ctx.lineTo(158, -26);
      ctx.lineTo(156, -14);
      ctx.closePath();
      ctx.fill();

      // Two-tone roof accent ridge & lower wedge skirt
      if (subScheme) {
        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-112, -56);
        ctx.lineTo(-76, -86);
        ctx.lineTo(28, -82);
        ctx.lineTo(44, -74);
        ctx.lineTo(-68, -76);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = subDark;
        ctx.beginPath();
        ctx.moveTo(-150, -28);
        ctx.lineTo(154, -24);
        ctx.lineTo(156, -14);
        ctx.lineTo(-152, -16);
        ctx.closePath();
        ctx.fill();
      }

      // Sleek glass canopy
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-98, -54);
      ctx.lineTo(-64, -79);
      ctx.lineTo(20, -76);
      ctx.lineTo(68, -46);
      ctx.closePath();
      ctx.fill();

      // Glowing cyber neon trim
      ctx.strokeStyle = subScheme ? subMain : '#22d3ee';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-148, -48);
      ctx.lineTo(-164, -72);
      ctx.lineTo(-110, -60);
      ctx.moveTo(-142, -26);
      ctx.lineTo(148, -24);
      ctx.stroke();
    } else if (model === 'formula') {
      // Rear wing
      ctx.fillStyle = subDark;
      ctx.fillRect(-156, -86, 18, 50);
      ctx.fillStyle = subMain;
      roundRect(ctx, -162, -92, 42, 12, 3);
      ctx.fill();
      ctx.fillStyle = subLight;
      roundRect(ctx, -162, -92, 42, 3.5, 2);
      ctx.fill();

      // Low sleek F1 wedge body
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-148, -16);
      ctx.lineTo(-148, -42);
      ctx.lineTo(-82, -52);
      ctx.lineTo(-26, -82);
      ctx.lineTo(14, -80);
      ctx.lineTo(36, -50);
      ctx.lineTo(156, -24);
      ctx.lineTo(158, -14);
      ctx.closePath();
      ctx.fill();

      // Bold two-tone sidepod & engine-cover stripe
      if (subScheme) {
        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-146, -36);
        ctx.lineTo(-82, -46);
        ctx.lineTo(-24, -74);
        ctx.lineTo(10, -73);
        ctx.lineTo(26, -50);
        ctx.lineTo(-74, -34);
        ctx.lineTo(-146, -26);
        ctx.closePath();
        ctx.fill();
      }

      // Front wing
      ctx.fillStyle = subDark;
      roundRect(ctx, 134, -22, 38, 10, 3);
      ctx.fill();
      ctx.fillStyle = subMain;
      roundRect(ctx, 138, -22, 32, 3, 1.5);
      ctx.fill();

      // Helmet
      ctx.fillStyle = subMain;
      ctx.beginPath();
      ctx.arc(-8, -74, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(-1, -74, 10, 6, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (model === 'agile') {
      // Compact sporty hot-hatch / coupe
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-146, -16);
      ctx.quadraticCurveTo(-152, -52, -124, -64);
      ctx.lineTo(-84, -96);
      ctx.quadraticCurveTo(-20, -104, 30, -96);
      ctx.lineTo(74, -56);
      ctx.quadraticCurveTo(146, -50, 150, -18);
      ctx.closePath();
      ctx.fill();

      // Two-tone roof cap (drawn before side windows) & lower rocker skirt
      if (subScheme) {
        ctx.fillStyle = subGrad;
        ctx.beginPath();
        ctx.moveTo(-124, -64);
        ctx.lineTo(-84, -96);
        ctx.quadraticCurveTo(-20, -104, 30, -96);
        ctx.lineTo(74, -56);
        ctx.lineTo(-116, -56);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-144, -26);
        ctx.lineTo(146, -26);
        ctx.lineTo(148, -17);
        ctx.lineTo(-145, -16);
        ctx.closePath();
        ctx.fill();
      }

      // Side windows
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-104, -60);
      ctx.lineTo(-76, -88);
      ctx.lineTo(22, -88);
      ctx.lineTo(58, -56);
      ctx.closePath();
      ctx.fill();

      // Ducktail spoiler
      ctx.fillStyle = subScheme ? subMain : scheme.dark;
      ctx.beginPath();
      ctx.moveTo(-132, -62);
      ctx.lineTo(-148, -78);
      ctx.lineTo(-124, -76);
      ctx.closePath();
      ctx.fill();
    } else {
      // GT Supercar
      // Big rear wing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-132, -78, 8, 28);
      ctx.fillStyle = subScheme ? subMain : scheme.dark;
      roundRect(ctx, -162, -86, 52, 10, 3);
      ctx.fill();
      ctx.fillStyle = subScheme ? subLight : scheme.accent;
      roundRect(ctx, -162, -86, 52, 3, 1.5);
      ctx.fill();

      // Sculpted body
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-148, -16);
      ctx.lineTo(-146, -48);
      ctx.lineTo(-120, -58);
      ctx.lineTo(-68, -94);
      ctx.lineTo(18, -94);
      ctx.lineTo(68, -56);
      ctx.quadraticCurveTo(144, -52, 158, -22);
      ctx.lineTo(156, -14);
      ctx.closePath();
      ctx.fill();

      // Two-tone roof canopy (drawn before cabin windows) & lower rocker skirt
      if (subScheme) {
        ctx.fillStyle = subGrad;
        ctx.beginPath();
        ctx.moveTo(-116, -58);
        ctx.lineTo(-68, -94);
        ctx.lineTo(18, -94);
        ctx.lineTo(64, -56);
        ctx.lineTo(-108, -54);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = subMain;
        ctx.beginPath();
        ctx.moveTo(-146, -26);
        ctx.lineTo(154, -23);
        ctx.lineTo(156, -14);
        ctx.lineTo(-148, -16);
        ctx.closePath();
        ctx.fill();
      }

      // Cabin windows
      const winGrad = ctx.createLinearGradient(0, -90, 0, -54);
      winGrad.addColorStop(0, '#0f172a');
      winGrad.addColorStop(1, '#334155');
      ctx.fillStyle = winGrad;
      ctx.beginPath();
      ctx.moveTo(-98, -56);
      ctx.lineTo(-60, -86);
      ctx.lineTo(12, -86);
      ctx.lineTo(54, -54);
      ctx.closePath();
      ctx.fill();
    }

    // Window gloss highlight
    if (model !== 'formula') {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(-40, -86);
      ctx.lineTo(-18, -86);
      ctx.lineTo(-42, -56);
      ctx.lineTo(-62, -56);
      ctx.closePath();
      ctx.fill();
    }

    // Decal graphics on side
    if (decal === 'stripes') {
      ctx.fillStyle = subMain;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-132, -26);
      ctx.lineTo(132, -38);
      ctx.lineTo(132, -28);
      ctx.lineTo(-132, -16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    } else if (decal === 'bolt') {
      ctx.fillStyle = '#fef08a';
      drawBoltShape(ctx, 22, -36, 18);
      ctx.fill();
    } else if (decal === 'star') {
      ctx.fillStyle = '#fef08a';
      drawStarShape(ctx, 22, -36, 16, 7.5, 5);
      ctx.fill();
    }

    // Door number badge
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(-28, -36, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = subDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, -28, -35);

    // Headlight & glowing beam
    const hx = model === 'formula' ? 142 : 146;
    const hy = model === 'formula' ? -24 : -34;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 9, 5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    const beam = ctx.createLinearGradient(hx, hy, hx + 68, hy + 18);
    beam.addColorStop(0, 'rgba(254,240,138,0.45)');
    beam.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(hx + 6, hy - 4);
    ctx.lineTo(hx + 72, hy - 14);
    ctx.lineTo(hx + 72, hy + 28);
    ctx.lineTo(hx + 6, hy + 4);
    ctx.closePath();
    ctx.fill();

    // Taillight
    ctx.fillStyle = '#ef4444';
    roundRect(ctx, -149, -46, 10, 12, 3);
    ctx.fill();

    // Body specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, -110, -48, 190, 5, 2.5);
    ctx.fill();

    // Evolution Plasma Wing & Golden Aura on Showcase Car
    if (evo >= 2) {
      const isLegend = evo >= 3;
      const wingFlap = Math.sin(t * 5) * 4;
      const wGrad = ctx.createLinearGradient(-136, -62, isLegend ? -215 : -190, -118);
      wGrad.addColorStop(0, isLegend ? 'rgba(254, 240, 138, 0.92)' : 'rgba(186, 230, 253, 0.88)');
      wGrad.addColorStop(1, isLegend ? 'rgba(236, 72, 153, 0.2)' : 'rgba(14, 165, 233, 0.16)');
      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.moveTo(-124, -64);
      ctx.lineTo(isLegend ? -214 : -186, -116 + wingFlap);
      ctx.lineTo(isLegend ? -178 : -160, -78 + wingFlap * 0.5);
      ctx.lineTo(isLegend ? -198 : -170, -60 + wingFlap * 0.4);
      ctx.lineTo(-132, -46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isLegend ? '#fef08a' : '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (isLegend) {
        // Golden halo ring around turntable & sparkles
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 10, 206, 40, 0, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 6; i++) {
          const ang = t * 2.4 + (i * Math.PI) / 3;
          const sx = Math.cos(ang) * 162;
          const sy = -52 + Math.sin(ang * 1.5) * 44;
          ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#38bdf8';
          drawStarShape(ctx, sx, sy, 10, 4.5, 4);
          ctx.fill();
        }
      }
    }

    // Wheels (spinning alloy spokes)
    const wheels = [
      { x: -92, y: -12, r: model === 'formula' ? 32 : 30 },
      { x: 96, y: -12, r: model === 'formula' ? 28 : 30 }
    ];
    const spin = t * (revving ? 14 : 2.2);

    wheels.forEach(w => {
      ctx.save();
      ctx.translate(w.x, w.y);
      // Tire
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, w.r, 0, Math.PI * 2);
      ctx.fill();
      // Rim ring
      ctx.fillStyle = wheelScheme.rim;
      ctx.beginPath();
      ctx.arc(0, 0, w.r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      // Spokes
      ctx.rotate(spin);
      ctx.strokeStyle = wheelScheme.color;
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * w.r * 0.62, Math.sin(ang) * w.r * 0.62);
        ctx.stroke();
      }
      // Hubcap
      ctx.fillStyle = wheelScheme.color;
      ctx.beginPath();
      ctx.arc(0, 0, w.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Dramatic Evolution Shockwave Flash
    if (evoFlash > 0) {
      const progress = 1 - evoFlash;
      const shockR = 40 + progress * 220;
      ctx.save();
      ctx.strokeStyle = 'rgba(254, 240, 138, ' + evoFlash.toFixed(2) + ')';
      ctx.lineWidth = 14 * evoFlash + 2;
      ctx.beginPath();
      ctx.arc(0, -46, shockR, 0, Math.PI * 2);
      ctx.stroke();

      const flashGrad = ctx.createRadialGradient(0, -46, 0, 0, -46, 170);
      flashGrad.addColorStop(0, 'rgba(255, 255, 255, ' + (evoFlash * 0.85).toFixed(2) + ')');
      flashGrad.addColorStop(0.6, 'rgba(250, 204, 21, ' + (evoFlash * 0.45).toFixed(2) + ')');
      flashGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = flashGrad;
      ctx.beginPath();
      ctx.arc(0, -46, 170, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  window.CarRenderer = {
    drawRearCar,
    drawShowcaseCar,
    getColorScheme,
    getWheelScheme
  };
})();
