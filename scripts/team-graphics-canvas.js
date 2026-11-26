/**
 * HUMAN ARCHIVE — TEAM SECTION MOTION GRAPHICS ENGINE
 * Custom 60fps Canvas 2D technical motion graphics for:
 *   - rnd : Research & Development (Multimodal streams -> Isometric tensor stack -> Policy curve)
 *   - arm : Hardware (Wearable stereo depth rig + PCB bus + Tactile gripper test)
 *   - ops : Business Strategy & Operations (Operations flywheel + Campus routing + Scaling spline)
 */
(function () {
  "use strict";

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function quadPoint(p0, p1, p2, t) {
    var u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  function drawGrid(ctx, w, h, topY) {
    ctx.save();
    ctx.strokeStyle = "rgba(17, 17, 17, 0.045)";
    ctx.lineWidth = 1;
    var step = 28;
    for (var x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (var y = topY + step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProbeReticle(ctx, pointer, w, h) {
    if (!pointer.active) return;
    var px = pointer.x * w;
    var py = pointer.y * h;
    ctx.save();
    ctx.strokeStyle = "rgba(194, 65, 45, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - 19, py);
    ctx.lineTo(px - 9, py);
    ctx.moveTo(px + 9, py);
    ctx.lineTo(px + 19, py);
    ctx.moveTo(px, py - 19);
    ctx.lineTo(px, py - 9);
    ctx.moveTo(px, py + 9);
    ctx.lineTo(px, py + 19);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- 1. RESEARCH & DEVELOPMENT ---------- */
  function drawRnDScene(ctx, w, h, t, pointer) {
    var midY = h * 0.50;
    var scale = Math.min(1, w / 460);

    // Left: 3 synchronized multimodal capture waveform channels
    var chX = w * 0.05;
    var chW = w * 0.25;
    var chH = 22 * scale;
    var chYs = [midY - 38 * scale, midY, midY + 38 * scale];

    var busEnd = { x: w * 0.41, y: midY };

    for (var c = 0; c < 3; c++) {
      var cy = chYs[c];
      var boxTop = cy - chH / 2;

      // Bracket frame
      ctx.fillStyle = "rgba(17, 17, 17, 0.025)";
      ctx.fillRect(chX, boxTop, chW, chH);
      ctx.strokeStyle = "rgba(17, 17, 17, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(chX, boxTop, chW, chH);

      // Signal trace inside channel
      ctx.beginPath();
      ctx.strokeStyle = c === 1 ? "#c2412d" : "#181818";
      ctx.lineWidth = 1.3;
      var samples = 28;
      for (var s = 0; s <= samples; s++) {
        var frac = s / samples;
        var sx = chX + 4 + frac * (chW - 8);
        var sy = cy;
        if (c === 0) {
          // Stepped vision feature pulse
          var stepVal = Math.sin(frac * 10 - t * 3.8);
          sy += (stepVal > 0.2 ? -1 : stepVal < -0.2 ? 1 : 0) * chH * 0.28;
        } else if (c === 1) {
          // Smooth 6-axis IMU carrier + harmonic
          sy += Math.sin(frac * 14 - t * 4.5) * chH * 0.30 * Math.cos(frac * 4 - t * 1.4);
        } else {
          // Tactile force impulses
          var pulse = Math.pow(Math.max(0, Math.sin(frac * 12 - t * 3.4)), 6);
          sy += (0.25 - pulse * 0.65) * chH;
        }
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Bezier data bus to center tensor stack
      var pStart = { x: chX + chW, y: cy };
      var pCtrl = { x: lerp(pStart.x, busEnd.x, 0.55), y: cy };
      ctx.strokeStyle = "rgba(17, 17, 17, 0.20)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      ctx.quadraticCurveTo(pCtrl.x, pCtrl.y, busEnd.x, busEnd.y);
      ctx.stroke();

      // Flowing data packet along Bezier
      for (var p = 0; p < 2; p++) {
        var ptProg = ((t * 0.55 + c * 0.27 + p * 0.5) % 1);
        var pt = quadPoint(pStart, pCtrl, busEnd, ptProg);
        ctx.fillStyle = (c === 1 || p === 1) ? "#c2412d" : "#111111";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.3 * scale + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center: Isometric 3-Layer Neural Tensor Matrix + Scanning Attention Plane
    var isoX = w * 0.52;
    var isoSize = 32 * scale;
    var layerOffsets = [26 * scale, 0, -26 * scale];
    var sweepLayer = (Math.sin(t * 2.2) * 0.5 + 0.5) * 2;

    // Corner attention brackets around tensor stack
    var brW = isoSize * 2.1;
    var brH = 74 * scale;
    ctx.strokeStyle = "rgba(17, 17, 17, 0.35)";
    ctx.lineWidth = 1.2;
    var bx0 = isoX - brW / 2;
    var bx1 = isoX + brW / 2;
    var by0 = midY - brH / 2 - 6 * scale;
    var by1 = midY + brH / 2 + 8 * scale;
    var tick = 7;
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + tick); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + tick, by0);
    ctx.moveTo(bx1 - tick, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + tick);
    ctx.moveTo(bx0, by1 - tick); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + tick, by1);
    ctx.moveTo(bx1 - tick, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - tick);
    ctx.stroke();

    for (var l = 0; l < 3; l++) {
      var ly = midY + layerOffsets[l];
      var halfW = isoSize;
      var halfH = isoSize * 0.44;
      var activePlane = Math.abs(l - sweepLayer) < 0.65;

      // Isometric plate shadow/base
      ctx.fillStyle = activePlane ? "#FCFCFA" : "#F0F0EC";
      ctx.strokeStyle = activePlane ? "#111111" : "rgba(17, 17, 17, 0.32)";
      ctx.lineWidth = activePlane ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(isoX, ly - halfH);
      ctx.lineTo(isoX + halfW, ly);
      ctx.lineTo(isoX, ly + halfH);
      ctx.lineTo(isoX - halfW, ly);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3x3 animated attention voxel cells inside isometric plate
      for (var gx = -1; gx <= 1; gx++) {
        for (var gy = -1; gy <= 1; gy++) {
          var u = (gx + 1) / 3;
          var v = (gy + 1) / 3;
          var cxCell = isoX + (u - v) * (halfW * 0.58);
          var cyCell = ly + (u + v - 0.66) * (halfH * 0.58);
          var activation = Math.sin(t * 3.1 + l * 1.4 + gx * 1.7 + gy * 2.1);
          var isRed = activation > 0.72 && activePlane;
          ctx.fillStyle = isRed
            ? "#c2412d"
            : activation > 0.15
              ? "rgba(17, 17, 17, 0.65)"
              : "rgba(17, 17, 17, 0.14)";
          ctx.beginPath();
          ctx.arc(cxCell, cyCell, (isRed ? 2.6 : 1.9) * scale + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center-to-Right Output Bus -> Latent Policy Curve & Eval Bars
    var outStart = { x: isoX + isoSize + 4, y: midY };
    var plotX = w * 0.68;
    var plotW = w * 0.26;
    var plotTop = midY - 38 * scale;
    var plotH = 76 * scale;

    ctx.strokeStyle = "rgba(17, 17, 17, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(outStart.x, outStart.y);
    ctx.lineTo(plotX, midY);
    ctx.stroke();

    var outDotT = (t * 0.85) % 1;
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(lerp(outStart.x, plotX, outDotT), midY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Policy graph axes
    ctx.strokeStyle = "rgba(17, 17, 17, 0.20)";
    ctx.beginPath();
    ctx.moveTo(plotX, plotTop);
    ctx.lineTo(plotX, plotTop + plotH);
    ctx.lineTo(plotX + plotW, plotTop + plotH);
    ctx.stroke();

    // Confidence envelope band
    ctx.fillStyle = "rgba(17, 17, 17, 0.05)";
    ctx.beginPath();
    var pSteps = 22;
    for (var i = 0; i <= pSteps; i++) {
      var pf = i / pSteps;
      var px = plotX + pf * plotW;
      var baseCurve = Math.sin(pf * 4.2 - t * 1.4) * 0.22 - pf * 0.35 + 0.15;
      var pyTop = midY + (baseCurve - 0.16) * plotH;
      if (i === 0) ctx.moveTo(px, pyTop);
      else ctx.lineTo(px, pyTop);
    }
    for (var j = pSteps; j >= 0; j--) {
      var pf2 = j / pSteps;
      var px2 = plotX + pf2 * plotW;
      var baseCurve2 = Math.sin(pf2 * 4.2 - t * 1.4) * 0.22 - pf2 * 0.35 + 0.15;
      var pyBot = midY + (baseCurve2 + 0.16) * plotH;
      ctx.lineTo(px2, pyBot);
    }
    ctx.closePath();
    ctx.fill();

    // Solid policy trajectory line + moving cursor lock
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    var lockFrac = 0.72 + Math.sin(t * 1.6) * 0.12;
    var lockX = 0;
    var lockY = 0;
    for (var k = 0; k <= pSteps; k++) {
      var kf = k / pSteps;
      var kx = plotX + kf * plotW;
      var ky = midY + (Math.sin(kf * 4.2 - t * 1.4) * 0.22 - kf * 0.35 + 0.15) * plotH;
      if (k === 0) ctx.moveTo(kx, ky);
      else ctx.lineTo(kx, ky);
      if (Math.abs(kf - lockFrac) < 0.05) {
        lockX = kx;
        lockY = ky;
      }
    }
    ctx.stroke();

    if (lockX > 0) {
      ctx.strokeStyle = "rgba(194, 65, 45, 0.45)";
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(lockX, plotTop);
      ctx.lineTo(lockX, plotTop + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#c2412d";
      ctx.beginPath();
      ctx.arc(lockX, lockY, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FCFCFA";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  /* ---------- 2. HARDWARE ---------- */
  function drawHardwareScene(ctx, w, h, t, pointer) {
    var midY = h * 0.48;
    var scale = Math.min(1, w / 460);

    // Left: Wearable Stereo Depth Sensor Rig + IR Projection Cone
    var rigX = w * 0.20;
    var rigY = midY - 12 * scale;
    var rigW = 92 * scale;
    var rigH = 44 * scale;

    // Sweeping IR depth scan frustum from center emitter
    var sweepAng = Math.sin(t * 2.1) * 0.22;
    var coneLen = 78 * scale;
    ctx.save();
    ctx.translate(rigX, rigY + rigH * 0.35);
    ctx.rotate(sweepAng);
    var coneGrad = ctx.createLinearGradient(0, 0, 0, coneLen);
    coneGrad.addColorStop(0, "rgba(194, 65, 45, 0.26)");
    coneGrad.addColorStop(1, "rgba(194, 65, 45, 0)");
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26 * scale, coneLen);
    ctx.lineTo(26 * scale, coneLen);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(194, 65, 45, 0.65)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, coneLen * 0.9);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Machined Chassis Shadow & White Outer Shell
    ctx.fillStyle = "rgba(17, 17, 17, 0.08)";
    ctx.beginPath();
    ctx.roundRect(rigX - rigW / 2 + 2, rigY - rigH / 2 + 4, rigW, rigH, 7 * scale);
    ctx.fill();

    var bodyGrad = ctx.createLinearGradient(0, rigY - rigH / 2, 0, rigY + rigH / 2);
    bodyGrad.addColorStop(0, "#FFFFFF");
    bodyGrad.addColorStop(1, "#E2E2DE");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#1E1E1E";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rigX - rigW / 2, rigY - rigH / 2, rigW, rigH, 7 * scale);
    ctx.fill();
    ctx.stroke();

    // Inner matte black optics faceplate
    ctx.fillStyle = "#161616";
    ctx.beginPath();
    ctx.roundRect(rigX - rigW * 0.42, rigY - rigH * 0.32, rigW * 0.84, rigH * 0.64, 4 * scale);
    ctx.fill();

    // Dual Stereo Optical Lenses
    var lensOffsets = [-rigW * 0.24, rigW * 0.24];
    for (var l = 0; l < 2; l++) {
      var lx = rigX + lensOffsets[l];
      ctx.fillStyle = "#2E2E2C";
      ctx.beginPath();
      ctx.arc(lx, rigY, 10.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8A8A86";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#0B0B0B";
      ctx.beginPath();
      ctx.arc(lx, rigY, 6 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Glint highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      ctx.beginPath();
      ctx.arc(lx - 2 * scale, rigY - 2 * scale, 1.6 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center IR Emitter LED
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(rigX, rigY, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Center: High-speed Differential PCB Sensor Bus
    var pcbStartX = rigX + rigW / 2;
    var pcbEndX = w * 0.66;
    var traceOffsets = [-12 * scale, 0, 12 * scale];
    var chipX = lerp(pcbStartX, pcbEndX, 0.48);

    for (var r = 0; r < 3; r++) {
      var ty = midY + traceOffsets[r];
      ctx.strokeStyle = "rgba(17, 17, 17, 0.30)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pcbStartX, rigY + traceOffsets[r] * 0.6);
      ctx.lineTo(lerp(pcbStartX, chipX, 0.45), rigY + traceOffsets[r] * 0.6);
      ctx.lineTo(lerp(pcbStartX, chipX, 0.65), ty);
      ctx.lineTo(pcbEndX, ty);
      ctx.stroke();

      var sigProg = (t * 0.9 + r * 0.33) % 1;
      var sx = lerp(pcbStartX, pcbEndX, sigProg);
      var sy = sigProg < 0.25 ? rigY + traceOffsets[r] * 0.6 : ty;
      ctx.fillStyle = r === 1 ? "#c2412d" : "#111111";
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // MCU / IMU Sensor IC Package on PCB
    var chipS = 24 * scale;
    ctx.fillStyle = "#161616";
    ctx.strokeStyle = "#4A4A48";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(chipX - chipS / 2, midY - chipS / 2, chipS, chipS, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(chipX - chipS * 0.22, midY - chipS * 0.22, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Right: Articulated Parallel Tactile Gripper + Compression Specimen
    var gripX = w * 0.80;
    var gripY = midY;
    var closeAmt = Math.sin(t * 2.6) * 0.5 + 0.5; // 0 = open, 1 = clamped
    var jawOffset = lerp(24, 14, closeAmt) * scale;

    // Rotary wrist base at right
    ctx.fillStyle = "#EAEAE6";
    ctx.strokeStyle = "#1E1E1E";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(gripX + 18 * scale, gripY - 22 * scale, 24 * scale, 44 * scale, 4 * scale);
    ctx.fill();
    ctx.stroke();

    // Wrist actuator hub
    ctx.fillStyle = "#181818";
    ctx.beginPath();
    ctx.roundRect(gripX + 2 * scale, gripY - 17 * scale, 18 * scale, 34 * scale, 3 * scale);
    ctx.fill();

    // Target calibration cube being gripped
    var cubeS = 24 * scale;
    ctx.fillStyle = closeAmt > 0.72 ? "#E5E5E1" : "#F5F5F2";
    ctx.strokeStyle = closeAmt > 0.72 ? "#c2412d" : "#1E1E1E";
    ctx.lineWidth = closeAmt > 0.72 ? 1.6 : 1.2;
    ctx.beginPath();
    ctx.roundRect(gripX - 34 * scale, gripY - cubeS / 2, cubeS, cubeS, 2 * scale);
    ctx.fill();
    ctx.stroke();

    // Upper & Lower Parallel Tactile Fingers
    for (var dir = -1; dir <= 1; dir += 2) {
      var fy = gripY + dir * jawOffset;
      ctx.fillStyle = "#181818";
      ctx.beginPath();
      ctx.roundRect(gripX - 10 * scale, fy - 4 * scale, 18 * scale, 8 * scale, 2);
      ctx.fill();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.roundRect(gripX - 34 * scale, fy - 3.2 * scale, 26 * scale, 6.4 * scale, 1.5);
      ctx.fill();

      // Tactile pressure pad glow when clamping
      ctx.fillStyle = closeAmt > 0.65 ? "#c2412d" : "#787876";
      ctx.fillRect(gripX - 30 * scale, dir < 0 ? fy + 2.2 * scale : fy - 4.2 * scale, 16 * scale, 2 * scale);
    }

    // Contact force vectors
    if (closeAmt > 0.55) {
      ctx.strokeStyle = "#c2412d";
      ctx.lineWidth = 1.2;
      var arrowAlpha = (closeAmt - 0.55) / 0.45;
      ctx.globalAlpha = arrowAlpha;
      for (var ad = -1; ad <= 1; ad += 2) {
        var ayStart = gripY + ad * (jawOffset + 12 * scale);
        var ayEnd = gripY + ad * (jawOffset + 4 * scale);
        ctx.beginPath();
        ctx.moveTo(gripX - 22 * scale, ayStart);
        ctx.lineTo(gripX - 22 * scale, ayEnd);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- 3. BUSINESS STRATEGY & OPERATIONS ---------- */
  function drawOpsScene(ctx, w, h, t, pointer) {
    var midY = h * 0.50;
    var scale = Math.min(1, w / 460);

    // Left-Center: Rotating Operations Flywheel & Hub-Spoke Campus Topology
    var hubX = w * 0.29;
    var hubY = midY;
    var outerR = 48 * scale;
    var innerR = 30 * scale;

    // Sweeping red radar wedge
    var radarAng = t * 1.1;
    ctx.save();
    ctx.translate(hubX, hubY);
    var radGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, outerR);
    radGrad.addColorStop(0, "rgba(194, 65, 45, 0.20)");
    radGrad.addColorStop(1, "rgba(194, 65, 45, 0.02)");
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, outerR, radarAng, radarAng + 0.72);
    ctx.closePath();
    ctx.fill();

    // Outer dashed orbital ring (clockwise)
    ctx.save();
    ctx.rotate(t * 0.35);
    ctx.strokeStyle = "rgba(17, 17, 17, 0.30)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Inner calibrated arc segments (counter-clockwise)
    ctx.save();
    ctx.rotate(-t * 0.55);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.8;
    for (var a = 0; a < 3; a++) {
      var startA = a * ((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.arc(0, 0, innerR, startA + 0.2, startA + 1.55);
      ctx.stroke();
    }
    ctx.restore();

    // 5 Orbiting Campus Chapter / Ops Nodes + Flowing Routing Packets
    var nodeCount = 5;
    for (var n = 0; n < nodeCount; n++) {
      var ang = (n / nodeCount) * Math.PI * 2 + t * 0.22;
      var nx = Math.cos(ang) * outerR;
      var ny = Math.sin(ang) * outerR;

      ctx.strokeStyle = "rgba(17, 17, 17, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Supply/program packet moving along spoke
      var pkt = (t * 0.65 + n * 0.21) % 1;
      ctx.fillStyle = n % 2 === 0 ? "#c2412d" : "#111111";
      ctx.beginPath();
      ctx.arc(nx * pkt, ny * pkt, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Node badge
      ctx.fillStyle = n === 0 ? "#c2412d" : "#111111";
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5 * scale + 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FCFCFA";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Core Central Ops Hub
    ctx.fillStyle = "#FCFCFA";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(0, 0, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Center-to-Right Telemetry Bridge -> Scaling Curve & Throughput Columns
    var bridgeX0 = hubX + outerR + 6;
    var dashX = w * 0.56;
    var dashW = w * 0.37;
    var dashTop = midY - 40 * scale;
    var dashH = 80 * scale;

    ctx.strokeStyle = "rgba(17, 17, 17, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bridgeX0, midY);
    ctx.lineTo(dashX, midY);
    ctx.stroke();

    var bridgeDot = (t * 0.9) % 1;
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(lerp(bridgeX0, dashX, bridgeDot), midY, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Throughput vertical histogram bars (background subtle matrix)
    var barCount = 8;
    var barGap = 4 * scale;
    var barW = (dashW - barGap * (barCount - 1)) / barCount;
    for (var b = 0; b < barCount; b++) {
      var bx = dashX + b * (barW + barGap);
      var barFrac = 0.28 + (b / (barCount - 1)) * 0.52 + Math.sin(t * 2.4 + b * 0.7) * 0.08;
      var bh = barFrac * dashH * 0.68;
      var by = dashTop + dashH - bh;
      ctx.fillStyle = b === barCount - 2 ? "rgba(194, 65, 45, 0.22)" : "rgba(17, 17, 17, 0.09)";
      ctx.fillRect(bx, by, barW, bh);
      ctx.fillStyle = b === barCount - 2 ? "#c2412d" : "#111111";
      ctx.fillRect(bx, by, barW, 2);
    }

    // Compounding Scaling Growth Curve Overlay
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    var cSteps = 18;
    var markProg = (t * 0.28) % 1;
    var markX = dashX;
    var markY = dashTop + dashH;
    for (var m = 0; m <= cSteps; m++) {
      var mf = m / cSteps;
      var mx = dashX + mf * dashW;
      var curveVal = Math.pow(mf, 1.45) * 0.78 + 0.12 + Math.sin(mf * 6 - t * 1.8) * 0.03;
      var my = dashTop + dashH - curveVal * dashH;
      if (m === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
      if (Math.abs(mf - markProg) < 0.06) {
        markX = mx;
        markY = my;
      }
    }
    ctx.stroke();

    // Pulsing milestone tracker along scaling curve
    var pulseR = 3.5 + Math.sin(t * 5) * 1.2;
    ctx.strokeStyle = "rgba(194, 65, 45, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(markX, markY, pulseR + 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(markX, markY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- CANVAS CONTROLLER PER CONTAINER ---------- */
  function mountTeamCanvas(canvas) {
    if (!canvas || canvas._haMounted) return;
    canvas._haMounted = true;

    var type = canvas.getAttribute("data-team-glyph") || "rnd";
    var wrap = canvas.parentElement;
    var card = canvas.closest(".ha-team-card");
    var ctx = canvas.getContext("2d");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var w = 0;
    var h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var t = type === "rnd" ? 0.6 : type === "arm" ? 1.4 : 2.2;
    var lastTs = 0;
    var pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };
    var hoverBoost = 1;

    function resize() {
      if (!wrap) return;
      var rect = wrap.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) drawFrame();
    }

    function drawFrame() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 0);
      if (type === "rnd") drawRnDScene(ctx, w, h, t, pointer);
      else if (type === "arm") drawHardwareScene(ctx, w, h, t, pointer);
      else drawOpsScene(ctx, w, h, t, pointer);
      drawProbeReticle(ctx, pointer, w, h);
    }

    if (card) {
      card.addEventListener("mouseenter", function () {
        hoverBoost = 1.65;
      });
      card.addEventListener("mouseleave", function () {
        hoverBoost = 1;
        pointer.active = false;
      });
      card.addEventListener("mousemove", function (e) {
        var rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointer.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          pointer.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          pointer.active = e.clientY >= rect.top && e.clientY <= rect.bottom;
        }
      });
    }

    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap);
    resize();

    if (reducedMotion) {
      drawFrame();
      return;
    }

    function loop(ts) {
      if (!document.body.contains(canvas)) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      t += dt * hoverBoost;
      pointer.x = lerp(pointer.x, pointer.targetX, 0.14);
      pointer.y = lerp(pointer.y, pointer.targetY, 0.14);
      drawFrame();
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  window.initHumanArchiveTeamCanvases = function (scope) {
    var root = scope || document;
    var canvases = root.querySelectorAll("canvas.ha-team-canvas");
    for (var i = 0; i < canvases.length; i++) {
      mountTeamCanvas(canvases[i]);
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    window.initHumanArchiveTeamCanvases(document);
  });
})();
