/**
 * HUMAN ARCHIVE — PHYSICAL AI MOTION GRAPHIC ENGINE
 * Articulated 6-Axis Inverse Kinematics Robotic Arm + Optical LIDAR Perception HUD
 * Renders inside #about-collage on the Student Programme page.
 */
(function () {
  "use strict";

  function initAboutRobotCanvas() {
    var root = document.getElementById("about-collage");
    if (!root) return;

    root.classList.add("ha-collage--single");
    root.innerHTML =
      '<div class="ha-about-graphic ha-robot-card">' +
        '<div id="canvas-wrapper" class="ha-robot-viewport">' +
          '<canvas id="robotCanvas" class="ha-robot-canvas"></canvas>' +
        "</div>" +
      "</div>";

    var canvas = document.getElementById("robotCanvas");
    var ctx = canvas.getContext("2d");
    var wrapper = document.getElementById("canvas-wrapper");

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var isPlaying = !reducedMotion;
    var showTelemetry = true;

    var pointer = {
      x: 0.5,
      y: 0.45,
      targetX: 0.5,
      targetY: 0.45,
      active: false
    };

    var bookCatalog = [
      { id: "ARC-019", title: "PRINCIPIA MECHANICA", spine: "#161616", pages: "#EAEAE8", edge: "#333333", h: 25, w: 146 },
      { id: "ARC-020", title: "EMBODIED COGNITION", spine: "#8E8E8C", pages: "#F2F2F0", edge: "#555555", h: 23, w: 142 },
      { id: "ARC-021", title: "TACTILE MORPHOLOGY", spine: "#1E1E1E", pages: "#E6E6E4", edge: "#3A3A3A", h: 26, w: 148 },
      { id: "ARC-022", title: "KINEMATIC MEMORY", spine: "#A6A6A4", pages: "#F4F4F2", edge: "#666666", h: 22, w: 140 },
      { id: "ARC-023", title: "HUMAN ARCHIVE VOL. V", spine: "#121212", pages: "#ECECEA", edge: "#2B2B2B", h: 25, w: 145 },
      { id: "ARC-024", title: "NEURAL TOPOLOGY", spine: "#767674", pages: "#EFEFED", edge: "#484848", h: 24, w: 144 }
    ];

    var leftStack = [];
    var rightStack = [];
    var activeBook = null;

    var cycleTime = reducedMotion ? 0.52 : 0;
    var CYCLE_DURATION = 11.5;
    var lastTimestamp = 0;
    var laserSweepProgress = 0;

    var effector = {
      x: 0,
      y: 0,
      wristAngle: 0.18,
      gripOpen: 1.0,
      laserOn: false
    };

    function resetStacks() {
      leftStack = [
        Object.assign({}, bookCatalog[0]),
        Object.assign({}, bookCatalog[1]),
        Object.assign({}, bookCatalog[2])
      ];
      rightStack = [
        Object.assign({}, bookCatalog[3]),
        Object.assign({}, bookCatalog[4]),
        Object.assign({}, bookCatalog[5]),
        Object.assign({}, bookCatalog[0])
      ];
      activeBook = null;
    }
    resetStacks();

    function resize() {
      var rect = wrapper.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(wrapper);
    resize();

    function updatePointer(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var nx = (clientX - rect.left) / rect.width;
      var ny = (clientY - rect.top) / rect.height;
      pointer.targetX = Math.max(0, Math.min(1, nx));
      pointer.targetY = Math.max(0, Math.min(1, ny));
      pointer.active = true;
    }

    wrapper.addEventListener("mousemove", function (e) { updatePointer(e.clientX, e.clientY); });
    wrapper.addEventListener("mouseleave", function () {
      pointer.active = false;
      pointer.targetX = 0.55;
      pointer.targetY = 0.45;
    });
    wrapper.addEventListener("touchstart", function (e) {
      if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    wrapper.addEventListener("touchmove", function (e) {
      if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function solveIK(baseX, baseY, targetX, targetY, L1, L2) {
      var dx = targetX - baseX;
      var dy = targetY - baseY;
      var dist = Math.hypot(dx, dy);

      var maxReach = (L1 + L2) * 0.97;
      var minReach = Math.abs(L1 - L2) + 15;
      if (dist > maxReach) {
        dx = (dx / dist) * maxReach;
        dy = (dy / dist) * maxReach;
        dist = maxReach;
      } else if (dist < minReach) {
        dx = (dx / dist) * minReach;
        dy = (dy / dist) * minReach;
        dist = minReach;
      }

      var cosAngle2 = Math.max(-1, Math.min(1, (dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
      var theta2 = Math.acos(cosAngle2);

      var k1 = L1 + L2 * Math.cos(theta2);
      var k2 = L2 * Math.sin(theta2);
      var theta1 = Math.atan2(dy, dx) - Math.atan2(k2, k1);

      var elbowX = baseX + L1 * Math.cos(theta1);
      var elbowY = baseY + L1 * Math.sin(theta1);
      var wristX = elbowX + L2 * Math.cos(theta1 + theta2);
      var wristY = elbowY + L2 * Math.sin(theta1 + theta2);

      return { baseX: baseX, baseY: baseY, elbowX: elbowX, elbowY: elbowY, wristX: wristX, wristY: wristY, theta1: theta1, theta2: theta2 };
    }

    function drawArchiveBook(ctx, cx, cy, book, scale, angle, isScanned, isHovered) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle || 0);

      var w = book.w * scale;
      var h = book.h * scale;
      var depth = 16 * scale;

      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      ctx.beginPath();
      ctx.ellipse(0, h / 2 + 2 * scale, w * 0.52, 4 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = book.edge;
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2);
      ctx.lineTo(-w / 2 + depth, -h / 2 - depth * 0.45);
      ctx.lineTo(w / 2 + depth, -h / 2 - depth * 0.45);
      ctx.lineTo(w / 2, -h / 2);
      ctx.closePath();
      ctx.fill();

      var pageSplit = w * 0.16;
      ctx.fillStyle = book.pages;
      ctx.beginPath();
      ctx.moveTo(pageSplit, -h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2, h / 2);
      ctx.lineTo(pageSplit, h / 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(17, 17, 17, 0.14)";
      ctx.lineWidth = Math.max(0.6, 0.8 * scale);
      for (var py = -h / 2 + 3.5 * scale; py < h / 2 - 2 * scale; py += 3.2 * scale) {
        ctx.beginPath();
        ctx.moveTo(pageSplit + 2 * scale, py);
        ctx.lineTo(w / 2 - 1.5 * scale, py);
        ctx.stroke();
      }

      ctx.fillStyle = book.spine;
      ctx.fillRect(pageSplit - 2 * scale, -h / 2, w / 2 - pageSplit + 3 * scale, 2.6 * scale);
      ctx.fillRect(pageSplit - 2 * scale, h / 2 - 2.6 * scale, w / 2 - pageSplit + 3 * scale, 2.6 * scale);

      var spineGrad = ctx.createLinearGradient(-w / 2, -h / 2, -w / 2, h / 2);
      spineGrad.addColorStop(0, book.spine);
      spineGrad.addColorStop(0.5, book.edge);
      spineGrad.addColorStop(1, "#0D0D0D");
      ctx.fillStyle = spineGrad;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(-w / 2, -h / 2, pageSplit - (-w / 2) + 1, h, [2 * scale, 0, 0, 2 * scale]);
      } else {
        ctx.rect(-w / 2, -h / 2, pageSplit - (-w / 2) + 1, h);
      }
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 1 * scale;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 12 * scale, -h / 2 + 1);
      ctx.lineTo(-w / 2 + 12 * scale, h / 2 - 1);
      ctx.stroke();

      if (showTelemetry && (isScanned || isHovered)) {
        ctx.strokeStyle = isScanned ? "#c2412d" : "rgba(17,17,17,0.55)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(-w / 2 - 6, -h / 2 - depth * 0.45 - 4, w + depth + 10, h + depth * 0.45 + 8);
        ctx.setLineDash([]);

        var bx = -w / 2 - 6;
        var by = -h / 2 - depth * 0.45 - 4;
        var bw = w + depth + 10;
        var bh = h + depth * 0.45 + 8;
        var tick = 5;
        ctx.strokeStyle = isScanned ? "#c2412d" : "#111111";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, by + tick); ctx.lineTo(bx, by); ctx.lineTo(bx + tick, by);
        ctx.moveTo(bx + bw - tick, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + tick);
        ctx.moveTo(bx, by + bh - tick); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + tick, by + bh);
        ctx.moveTo(bx + bw - tick, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - tick);
        ctx.stroke();

        ctx.fillStyle = isScanned ? "#c2412d" : "#111111";
        ctx.fillRect(bx, by - 14, 52, 13);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = '600 8px "JetBrains Mono", monospace';
        ctx.fillText(book.id, bx + 4, by - 4.5);
      }

      ctx.restore();
    }

    function drawRotaryJoint(ctx, x, y, radius) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.beginPath();
      ctx.arc(x + 2, y + 3, radius, 0, Math.PI * 2);
      ctx.fill();

      var outerGrad = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
      outerGrad.addColorStop(0, "#FFFFFF");
      outerGrad.addColorStop(1, "#DCDCD8");
      ctx.fillStyle = outerGrad;
      ctx.strokeStyle = "#C4C4C2";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.64, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.56, -Math.PI * 0.8, -Math.PI * 0.1);
      ctx.stroke();
      ctx.restore();
    }

    function drawGripperFinger(ctx, x, y, dir, scale) {
      ctx.save();
      ctx.translate(x, y);

      ctx.fillStyle = "#1C1C1C";
      ctx.beginPath();
      ctx.roundRect(0, -3.5 * scale, 18 * scale, 7 * scale, 2 * scale);
      ctx.fill();

      ctx.fillStyle = "#E5E5E3";
      ctx.beginPath();
      ctx.arc(4 * scale, 0, 1.8 * scale, 0, Math.PI * 2);
      ctx.arc(15 * scale, 0, 1.8 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.roundRect(15 * scale, dir > 0 ? -4 * scale : -2 * scale, 16 * scale, 6 * scale, 1.5 * scale);
      ctx.fill();

      ctx.fillStyle = "#787876";
      ctx.fillRect(18 * scale, dir > 0 ? -4.5 * scale : 3.5 * scale, 11 * scale, 1.5 * scale);

      ctx.restore();
    }

    function drawRoboticArm(ctx, ik, wristAngle, gripOpen, scale, carriedBook, laserActive, sweepT) {
      var baseX = ik.baseX, baseY = ik.baseY, elbowX = ik.elbowX, elbowY = ik.elbowY;
      var wristX = ik.wristX, wristY = ik.wristY, theta1 = ik.theta1, theta2 = ik.theta2;

      ctx.save();
      ctx.strokeStyle = "#181818";
      ctx.lineWidth = 5.5 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      var midUpperX = lerp(baseX, elbowX, 0.55) - 24 * scale;
      var midUpperY = lerp(baseY, elbowY, 0.55) - 18 * scale;
      ctx.moveTo(baseX - 28 * scale, baseY + 12 * scale);
      ctx.bezierCurveTo(
        baseX - 68 * scale, baseY - 25 * scale,
        midUpperX - 38 * scale, midUpperY - 10 * scale,
        midUpperX, midUpperY
      );
      ctx.stroke();

      var midForeX = lerp(elbowX, wristX, 0.48);
      var midForeY = lerp(elbowY, wristY, 0.48) - 14 * scale;
      ctx.lineWidth = 4.5 * scale;
      ctx.beginPath();
      ctx.moveTo(lerp(baseX, elbowX, 0.72), lerp(baseY, elbowY, 0.72) - 14 * scale);
      ctx.bezierCurveTo(
        elbowX - 10 * scale, elbowY - 58 * scale,
        elbowX + 38 * scale, elbowY - 54 * scale,
        midForeX, midForeY
      );
      ctx.stroke();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(midUpperX, midUpperY, 4.5 * scale, 0, Math.PI * 2);
      ctx.arc(midForeX, midForeY, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.roundRect(baseX - 54 * scale, baseY + 26 * scale, 108 * scale, 14 * scale, 3 * scale);
      ctx.fill();

      var turretGrad = ctx.createLinearGradient(baseX - 38 * scale, baseY, baseX + 38 * scale, baseY);
      turretGrad.addColorStop(0, "#1C1C1C");
      turretGrad.addColorStop(0.5, "#363636");
      turretGrad.addColorStop(1, "#111111");
      ctx.fillStyle = turretGrad;
      ctx.fillRect(baseX - 36 * scale, baseY + 4 * scale, 72 * scale, 22 * scale);

      ctx.fillStyle = "#F2F2F0";
      ctx.strokeStyle = "#D4D4D2";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(baseX - 40 * scale, baseY - 12 * scale, 80 * scale, 22 * scale, 6 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(theta1);
      var L1 = Math.hypot(elbowX - baseX, elbowY - baseY);

      ctx.fillStyle = "#1E1E1E";
      ctx.fillRect(0, -14 * scale, L1, 28 * scale);

      var arm1Grad = ctx.createLinearGradient(0, -24 * scale, 0, 24 * scale);
      arm1Grad.addColorStop(0, "#FFFFFF");
      arm1Grad.addColorStop(0.65, "#ECECEA");
      arm1Grad.addColorStop(1, "#D2D2D0");
      ctx.fillStyle = arm1Grad;
      ctx.strokeStyle = "#C8C8C6";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(0, -23 * scale);
      ctx.lineTo(L1 * 0.35, -24 * scale);
      ctx.lineTo(L1 * 0.55, -17 * scale);
      ctx.lineTo(L1, -17 * scale);
      ctx.lineTo(L1, 17 * scale);
      ctx.lineTo(L1 * 0.45, 21 * scale);
      ctx.lineTo(0, 23 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(17, 17, 17, 0.16)";
      ctx.beginPath();
      ctx.moveTo(L1 * 0.42, -20 * scale);
      ctx.lineTo(L1 * 0.42, 20 * scale);
      ctx.stroke();

      ctx.fillStyle = "#181818";
      ctx.beginPath();
      ctx.arc(L1 * 0.52, 0, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawRotaryJoint(ctx, baseX, baseY, 27 * scale);

      ctx.save();
      ctx.translate(elbowX, elbowY);
      ctx.rotate(theta1 + theta2);
      var L2 = Math.hypot(wristX - elbowX, wristY - elbowY);

      ctx.fillStyle = "#161616";
      ctx.fillRect(14 * scale, -16 * scale, L2 * 0.28, 32 * scale);

      var arm2Grad = ctx.createLinearGradient(0, -19 * scale, 0, 19 * scale);
      arm2Grad.addColorStop(0, "#FFFFFF");
      arm2Grad.addColorStop(0.6, "#EBEBE9");
      arm2Grad.addColorStop(1, "#CECECC");
      ctx.fillStyle = arm2Grad;
      ctx.strokeStyle = "#C4C4C2";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.roundRect(L2 * 0.34, -18.5 * scale, L2 * 0.42, 37 * scale, 4 * scale);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#151515";
      ctx.fillRect(L2 * 0.76, -15.5 * scale, L2 * 0.12, 31 * scale);

      ctx.fillStyle = "#F4F4F2";
      ctx.strokeStyle = "#C8C8C6";
      ctx.beginPath();
      ctx.roundRect(L2 * 0.88, -13.5 * scale, L2 * 0.12, 27 * scale, 2 * scale);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      drawRotaryJoint(ctx, elbowX, elbowY, 23 * scale);

      ctx.save();
      ctx.translate(wristX, wristY);
      ctx.rotate(wristAngle);

      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.roundRect(0, -14 * scale, 18 * scale, 28 * scale, 3 * scale);
      ctx.fill();

      var palmGrad = ctx.createLinearGradient(16 * scale, -18 * scale, 16 * scale, 18 * scale);
      palmGrad.addColorStop(0, "#2A2A2A");
      palmGrad.addColorStop(0.5, "#161616");
      palmGrad.addColorStop(1, "#0B0B0B");
      ctx.fillStyle = palmGrad;
      ctx.beginPath();
      ctx.roundRect(16 * scale, -19 * scale, 22 * scale, 38 * scale, 4 * scale);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(23 * scale, -5 * scale, 7 * scale, 10 * scale);
      ctx.fillStyle = "#c2412d";
      ctx.beginPath();
      ctx.arc(26.5 * scale, 0, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();

      var spread = lerp(11, 25, gripOpen) * scale;
      drawGripperFinger(ctx, 34 * scale, -spread, -1, scale);
      drawGripperFinger(ctx, 34 * scale, spread, 1, scale);

      if (carriedBook) {
        ctx.save();
        ctx.translate(64 * scale, 0);
        ctx.rotate(-wristAngle);
        drawArchiveBook(ctx, 0, 0, carriedBook, scale, 0, true, false);
        ctx.restore();
      }

      if (laserActive) {
        var scanYOffset = Math.sin(sweepT * Math.PI * 4) * 38 * scale;
        var beamLength = 155 * scale;

        var beamGrad = ctx.createLinearGradient(34 * scale, 0, 34 * scale + beamLength, 0);
        beamGrad.addColorStop(0, "rgba(194, 65, 45, 0.35)");
        beamGrad.addColorStop(0.7, "rgba(194, 65, 45, 0.08)");
        beamGrad.addColorStop(1, "rgba(194, 65, 45, 0)");

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(32 * scale, 0);
        ctx.lineTo(32 * scale + beamLength, scanYOffset - 22 * scale);
        ctx.lineTo(32 * scale + beamLength, scanYOffset + 22 * scale);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(194, 65, 45, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(32 * scale, 0);
        ctx.lineTo(32 * scale + beamLength, scanYOffset);
        ctx.stroke();
      }

      ctx.restore();
    }

    function drawTelemetryOverlay(ctx, ik, tableY, leftStackTop, rightStackTop, arcPoints, scale) {
      if (!showTelemetry) return;

      ctx.save();

      if (arcPoints && arcPoints.length > 1) {
        ctx.strokeStyle = "rgba(17, 17, 17, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(arcPoints[0].x, arcPoints[0].y);
        for (var i = 1; i < arcPoints.length; i++) {
          ctx.lineTo(arcPoints[i].x, arcPoints[i].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        for (var j = 0; j < arcPoints.length; j += 4) {
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(arcPoints[j].x, arcPoints[j].y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.strokeStyle = "rgba(17, 17, 17, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ik.baseX, ik.baseY);
      ctx.lineTo(ik.elbowX, ik.elbowY);
      ctx.lineTo(ik.wristX, ik.wristY);
      ctx.stroke();

      ctx.fillStyle = "#111111";
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillText("J2 " + (ik.theta1 * 57.29).toFixed(1) + "°", ik.baseX - 58 * scale, ik.baseY - 32 * scale);
      ctx.fillText("J3 " + (ik.theta2 * 57.29).toFixed(1) + "°", ik.elbowX - 24 * scale, ik.elbowY - 30 * scale);

      if (pointer.active) {
        var px = pointer.x * width;
        var py = pointer.y * height;

        ctx.strokeStyle = "rgba(17, 17, 17, 0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px - 28, py); ctx.lineTo(px - 14, py);
        ctx.moveTo(px + 14, py); ctx.lineTo(px + 28, py);
        ctx.moveTo(px, py - 28); ctx.lineTo(px, py - 14);
        ctx.moveTo(px, py + 14); ctx.lineTo(px, py + 28);
        ctx.stroke();

        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = "rgba(17, 17, 17, 0.22)";
        ctx.beginPath();
        ctx.moveTo(ik.wristX, ik.wristY);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#111111";
        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.fillText("VEC [" + Math.round(px) + "," + Math.round(py) + "]", px + 26, py - 4);
      }

      ctx.strokeStyle = "rgba(17, 17, 17, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftStackTop.x - 50 * scale, tableY + 12);
      ctx.lineTo(rightStackTop.x + 50 * scale, tableY + 12);
      ctx.stroke();

      ctx.fillStyle = "rgba(17, 17, 17, 0.78)";
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("INBOUND", leftStackTop.x, tableY + 27);
      ctx.fillText("ARCHIVE STACK", rightStackTop.x, tableY + 27);

      ctx.restore();
    }

    function render(timestamp) {
      if (!width || !height) {
        requestAnimationFrame(render);
        return;
      }

      if (!lastTimestamp) lastTimestamp = timestamp;
      var dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;

      if (isPlaying) {
        cycleTime = (cycleTime + dt / CYCLE_DURATION) % 1;
      }

      pointer.x = lerp(pointer.x, pointer.targetX, 0.08);
      pointer.y = lerp(pointer.y, pointer.targetY, 0.08);

      var scale = Math.max(0.45, Math.min(0.84, width / 600));
      var tableY = height * 0.80;

      var baseX = width * 0.36;
      var baseY = tableY - 40 * scale;

      var leftX = width * 0.20;
      var rightX = width * 0.77;

      var calcStackHeight = function (stack) {
        return stack.reduce(function (acc, b) { return acc + b.h * scale; }, 0);
      };
      var leftH = calcStackHeight(leftStack);
      var rightH = calcStackHeight(rightStack);

      var leftTopY = tableY - leftH;
      var rightTopY = tableY - rightH;

      if (leftStack.length === 0 && !activeBook && cycleTime < 0.05) {
        var recycled = rightStack.splice(0, 3);
        Array.prototype.push.apply(leftStack, recycled);
      }

      var fingerReach = 64 * scale;

      var scanPos = { x: leftX + 26 * scale, y: leftTopY - 44 * scale };
      var pickPos = { x: leftX + 24 * scale, y: leftTopY + (leftStack.length > 0 ? leftStack[leftStack.length - 1].h * scale * 0.45 : 10) };
      var liftPos = { x: leftX + 28 * scale, y: leftTopY - 96 * scale };
      var apexPos = { x: lerp(leftX, rightX, 0.54), y: Math.min(leftTopY, rightTopY) - 142 * scale };
      var hoverPlacePos = { x: rightX - 18 * scale, y: rightTopY - 68 * scale };
      var placePos = { x: rightX - 18 * scale, y: rightTopY - 12 * scale };
      var homePos = { x: width * 0.53, y: tableY - 190 * scale };

      var gazeOffsetX = (pointer.x - 0.5) * 28 * scale;
      var gazeOffsetY = (pointer.y - 0.5) * 22 * scale;

      var tipTargetX = homePos.x;
      var tipTargetY = homePos.y;
      var targetWristAngle = 0.28;
      var targetGrip = 1.0;
      var laserActive = false;
      var currentPhase = "STANDBY_READY";

      if (cycleTime < 0.16) {
        var t1 = easeInOutCubic(cycleTime / 0.16);
        tipTargetX = lerp(homePos.x, scanPos.x, t1) + gazeOffsetX * 0.35;
        tipTargetY = lerp(homePos.y, scanPos.y, t1) + gazeOffsetY * 0.35;
        targetWristAngle = lerp(0.28, 1.45, t1);
        targetGrip = 1.0;
        laserActive = t1 > 0.45;
        laserSweepProgress = (cycleTime / 0.16) * 2;
        currentPhase = "OPTICAL_LIDAR_SCAN";
      } else if (cycleTime < 0.28) {
        var t2 = easeInOutCubic((cycleTime - 0.16) / 0.12);
        tipTargetX = lerp(scanPos.x, pickPos.x, t2);
        tipTargetY = lerp(scanPos.y, pickPos.y, t2);
        targetWristAngle = lerp(1.45, 1.85, t2);
        targetGrip = t2 > 0.75 ? lerp(1.0, 0.0, (t2 - 0.75) / 0.25) : 1.0;
        currentPhase = "TACTILE_GRASP_ENGAGE";
      } else if (cycleTime < 0.40) {
        var t3 = easeInOutCubic((cycleTime - 0.28) / 0.12);
        if (!activeBook && leftStack.length > 0) {
          activeBook = leftStack.pop();
        }
        tipTargetX = lerp(pickPos.x, liftPos.x, t3);
        tipTargetY = lerp(pickPos.y, liftPos.y, t3);
        targetWristAngle = lerp(1.85, 0.95, t3);
        targetGrip = 0.0;
        currentPhase = "VERTICAL_EXTRACTION";
      } else if (cycleTime < 0.66) {
        var t4 = easeInOutCubic((cycleTime - 0.40) / 0.26);
        var u4 = 1 - t4;
        tipTargetX = u4 * u4 * liftPos.x + 2 * u4 * t4 * apexPos.x + t4 * t4 * hoverPlacePos.x;
        tipTargetY = u4 * u4 * liftPos.y + 2 * u4 * t4 * apexPos.y + t4 * t4 * hoverPlacePos.y;
        targetWristAngle = lerp(0.95, 0.10, t4) + Math.sin(t4 * Math.PI) * 0.05;
        targetGrip = 0.0;
        currentPhase = "KINEMATIC_ARC_TRANSFER";
      } else if (cycleTime < 0.80) {
        var t5 = easeInOutCubic((cycleTime - 0.66) / 0.14);
        tipTargetX = lerp(hoverPlacePos.x, placePos.x, t5);
        tipTargetY = lerp(hoverPlacePos.y, placePos.y, t5);
        targetWristAngle = lerp(0.10, 0.06, t5);
        if (t5 > 0.78) {
          targetGrip = lerp(0.0, 1.0, (t5 - 0.78) / 0.22);
          if (activeBook) {
            rightStack.push(activeBook);
            activeBook = null;
          }
        } else {
          targetGrip = 0.0;
        }
        currentPhase = "PRECISION_ARCHIVE_PLACE";
      } else {
        var t6 = easeInOutCubic((cycleTime - 0.80) / 0.20);
        tipTargetX = lerp(placePos.x, homePos.x, t6) + gazeOffsetX * 0.6;
        tipTargetY = lerp(placePos.y, homePos.y, t6) + gazeOffsetY * 0.6;
        targetWristAngle = lerp(0.06, 0.25, t6) + (pointer.y - 0.5) * 0.25;
        targetGrip = 1.0;
        currentPhase = "SPATIAL_OBSERVATION";
      }

      if (effector.x === 0 && effector.y === 0) {
        effector.x = tipTargetX;
        effector.y = tipTargetY;
      } else {
        effector.x = lerp(effector.x, tipTargetX, 0.18);
        effector.y = lerp(effector.y, tipTargetY, 0.18);
      }
      effector.wristAngle = lerp(effector.wristAngle, targetWristAngle, 0.16);
      effector.gripOpen = lerp(effector.gripOpen, targetGrip, 0.22);
      effector.laserOn = laserActive;

      var wristTargetX = effector.x - Math.cos(effector.wristAngle) * fingerReach;
      var wristTargetY = effector.y - Math.sin(effector.wristAngle) * fingerReach;

      var L1 = 168 * scale;
      var L2 = 152 * scale;
      var ik = solveIK(baseX, baseY, wristTargetX, wristTargetY, L1, L2);

      ctx.clearRect(0, 0, width, height);

      var tableLineGrad = ctx.createLinearGradient(0, tableY, width, tableY);
      tableLineGrad.addColorStop(0, "rgba(17, 17, 17, 0)");
      tableLineGrad.addColorStop(0.08, "rgba(17, 17, 17, 0.22)");
      tableLineGrad.addColorStop(0.92, "rgba(17, 17, 17, 0.22)");
      tableLineGrad.addColorStop(1, "rgba(17, 17, 17, 0)");
      ctx.strokeStyle = tableLineGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, tableY);
      ctx.lineTo(width, tableY);
      ctx.stroke();

      var arcPoints = [];
      for (var i = 0; i <= 20; i++) {
        var s = i / 20;
        var u = 1 - s;
        arcPoints.push({
          x: u * u * liftPos.x + 2 * u * s * apexPos.x + s * s * hoverPlacePos.x,
          y: u * u * liftPos.y + 2 * u * s * apexPos.y + s * s * hoverPlacePos.y
        });
      }

      drawTelemetryOverlay(ctx, ik, tableY, { x: leftX, y: leftTopY }, { x: rightX, y: rightTopY }, arcPoints, scale);

      var curRightY = tableY;
      rightStack.forEach(function (book, idx) {
        var bh = book.h * scale;
        var isTop = idx === rightStack.length - 1;
        var xJitter = (idx % 2 === 0 ? -1.5 : 1.5) * scale;
        var hovered = pointer.active && Math.hypot(pointer.x * width - rightX, pointer.y * height - (curRightY - bh / 2)) < 75;
        drawArchiveBook(ctx, rightX + xJitter, curRightY - bh / 2, book, scale, 0, false, hovered || (isTop && showTelemetry));
        curRightY -= bh;
      });

      var curLeftY = tableY;
      leftStack.forEach(function (book, idx) {
        var bh = book.h * scale;
        var isTop = idx === leftStack.length - 1;
        var xJitter = (idx % 2 === 0 ? 1.5 : -1.5) * scale;
        var hovered = pointer.active && Math.hypot(pointer.x * width - leftX, pointer.y * height - (curLeftY - bh / 2)) < 75;
        drawArchiveBook(ctx, leftX + xJitter, curLeftY - bh / 2, book, scale, 0, isTop && effector.laserOn, hovered);
        curLeftY -= bh;
      });

      drawRoboticArm(ctx, ik, effector.wristAngle, effector.gripOpen, scale, activeBook, effector.laserOn, laserSweepProgress);

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  document.addEventListener("DOMContentLoaded", initAboutRobotCanvas);
})();
