/**
 * HUMAN ARCHIVE — LIFE AT HUMAN ARCHIVE
 * Dual 6-DOF Inverse-Kinematics Robotic Arms Playing a Dynamic Badminton Rally
 */
(function () {
  "use strict";

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function solveArmIK(baseX, baseY, targetX, targetY, L1, L2, flipSide) {
    // flipSide = 1 for left arm (elbow bends up/left), -1 for right arm (elbow bends up/right)
    var dx = targetX - baseX;
    var dy = targetY - baseY;
    var dist = Math.hypot(dx, dy);

    var maxReach = (L1 + L2) * 0.97;
    var minReach = Math.abs(L1 - L2) + 12;
    if (dist > maxReach) {
      dx = (dx / dist) * maxReach;
      dy = (dy / dist) * maxReach;
      dist = maxReach;
    } else if (dist < minReach) {
      dx = (dx / dist) * minReach;
      dy = (dy / dist) * minReach;
      dist = minReach;
    }

    var cos2 = Math.max(-1, Math.min(1, (dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
    var theta2 = flipSide * Math.acos(cos2);
    var k1 = L1 + L2 * Math.cos(theta2);
    var k2 = L2 * Math.sin(theta2);
    var theta1 = Math.atan2(dy, dx) - Math.atan2(k2, k1);

    var elbowX = baseX + L1 * Math.cos(theta1);
    var elbowY = baseY + L1 * Math.sin(theta1);
    var wristX = elbowX + L2 * Math.cos(theta1 + theta2);
    var wristY = elbowY + L2 * Math.sin(theta1 + theta2);

    return {
      baseX: baseX,
      baseY: baseY,
      elbowX: elbowX,
      elbowY: elbowY,
      wristX: wristX,
      wristY: wristY,
      theta1: theta1,
      theta2: theta2
    };
  }

  function drawRotaryJoint(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.10)";
    ctx.beginPath();
    ctx.arc(x + 1.5, y + 2, r, 0, Math.PI * 2);
    ctx.fill();

    var grad = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(1, "#DCDCD8");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#C0C0BE";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#161616";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.52, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawRacket(ctx, scale, dir) {
    // Grip handle extending along local +X axis
    ctx.save();
    // Red athletic grip wrap
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.roundRect(12 * scale, -3.5 * scale, 22 * scale, 7 * scale, 2 * scale);
    ctx.fill();

    // Carbon shaft
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(32 * scale, -1.6 * scale, 30 * scale, 3.2 * scale);

    // T-joint throat triangle
    ctx.strokeStyle = "#181818";
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.moveTo(61 * scale, 0);
    ctx.lineTo(72 * scale, -8 * scale);
    ctx.moveTo(61 * scale, 0);
    ctx.lineTo(72 * scale, 8 * scale);
    ctx.stroke();

    // Oval Badminton Head + Stringbed Mesh (side profile tilted nicely for 2D clarity)
    var headCx = 86 * scale;
    var rx = 18 * scale;
    var ry = 13 * scale;

    ctx.save();
    ctx.translate(headCx, 0);

    // Subtle face tint
    ctx.fillStyle = "rgba(252, 252, 250, 0.72)";
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // String mesh clipped inside head
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 1, ry - 1, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = "rgba(17, 17, 17, 0.28)";
    ctx.lineWidth = Math.max(0.6, 0.8 * scale);
    for (var sx = -rx + 4 * scale; sx < rx; sx += 4.5 * scale) {
      ctx.beginPath();
      ctx.moveTo(sx, -ry);
      ctx.lineTo(sx, ry);
      ctx.stroke();
    }
    for (var sy = -ry + 3.5 * scale; sy < ry; sy += 4.2 * scale) {
      ctx.beginPath();
      ctx.moveTo(-rx, sy);
      ctx.lineTo(rx, sy);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp dark carbon outer rim + crimson sweet-spot arc
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 2.8 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#c2412d";
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, dir > 0 ? -0.45 : Math.PI - 0.45, dir > 0 ? 0.45 : Math.PI + 0.45);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawBadmintonRobotArm(ctx, ik, wristAngle, scale, dir, floorY) {
    var baseX = ik.baseX;
    var baseY = ik.baseY;
    var elbowX = ik.elbowX;
    var elbowY = ik.elbowY;
    var wristX = ik.wristX;
    var wristY = ik.wristY;

    // 1. Umbilical Power Conduit Curve
    ctx.save();
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = "round";
    var midUpperX = lerp(baseX, elbowX, 0.5) - dir * 18 * scale;
    var midUpperY = lerp(baseY, elbowY, 0.5) - 10 * scale;
    ctx.beginPath();
    ctx.moveTo(baseX - dir * 16 * scale, baseY + 6 * scale);
    ctx.bezierCurveTo(
      baseX - dir * 42 * scale, baseY - 14 * scale,
      midUpperX - dir * 22 * scale, midUpperY,
      midUpperX, midUpperY
    );
    ctx.stroke();
    ctx.restore();

    // 2. Heavy Matte-Black Pedestal Anchored Flush to Court Floor
    ctx.save();
    var pedTop = baseY + 14 * scale;
    var pedH = Math.max(12, floorY - pedTop);
    ctx.fillStyle = "#161616";
    ctx.fillRect(baseX - 24 * scale, pedTop, 48 * scale, pedH);
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.roundRect(baseX - 38 * scale, floorY - 10 * scale, 76 * scale, 10 * scale, [3 * scale, 3 * scale, 0, 0]);
    ctx.fill();

    // White Turret Collar
    ctx.fillStyle = "#F4F4F1";
    ctx.strokeStyle = "#C8C8C4";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(baseX - 28 * scale, baseY - 10 * scale, 56 * scale, 22 * scale, 4 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Upper Arm Shell (Base -> Elbow)
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(ik.theta1);
    var L1 = Math.hypot(elbowX - baseX, elbowY - baseY);

    ctx.fillStyle = "#1E1E1E";
    ctx.fillRect(0, -10 * scale, L1, 20 * scale);

    var g1 = ctx.createLinearGradient(0, -16 * scale, 0, 16 * scale);
    g1.addColorStop(0, "#FFFFFF");
    g1.addColorStop(0.65, "#ECECE9");
    g1.addColorStop(1, "#D2D2CE");
    ctx.fillStyle = g1;
    ctx.strokeStyle = "#C2C2BE";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(0, -15 * scale, L1, 30 * scale, 5 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#181818";
    ctx.beginPath();
    ctx.arc(L1 * 0.5, 0, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRotaryJoint(ctx, baseX, baseY, 19 * scale);

    // 4. Forearm Link (Elbow -> Wrist)
    ctx.save();
    ctx.translate(elbowX, elbowY);
    ctx.rotate(ik.theta1 + ik.theta2);
    var L2 = Math.hypot(wristX - elbowX, wristY - elbowY);

    ctx.fillStyle = "#161616";
    ctx.fillRect(10 * scale, -11 * scale, L2 * 0.30, 22 * scale);

    var g2 = ctx.createLinearGradient(0, -13 * scale, 0, 13 * scale);
    g2.addColorStop(0, "#FFFFFF");
    g2.addColorStop(0.65, "#EBEBE8");
    g2.addColorStop(1, "#CECECA");
    ctx.fillStyle = g2;
    ctx.strokeStyle = "#C2C2BE";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(L2 * 0.32, -13 * scale, L2 * 0.48, 26 * scale, 3.5 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#161616";
    ctx.fillRect(L2 * 0.80, -10 * scale, L2 * 0.20, 20 * scale);
    ctx.restore();

    drawRotaryJoint(ctx, elbowX, elbowY, 16 * scale);

    // 5. Wrist Clamp & Badminton Racket
    ctx.save();
    ctx.translate(wristX, wristY);
    ctx.rotate(wristAngle);

    // Draw racket anchored cleanly in gripper jaws
    drawRacket(ctx, scale, dir);

    // Machined black wrist clamp gripping handle
    ctx.fillStyle = "#161616";
    ctx.beginPath();
    ctx.roundRect(-2 * scale, -10 * scale, 22 * scale, 20 * scale, 3 * scale);
    ctx.fill();

    // Small status crimson LED on wrist
    ctx.fillStyle = "#c2412d";
    ctx.beginPath();
    ctx.arc(8 * scale, 0, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    drawRotaryJoint(ctx, wristX, wristY, 10 * scale);
  }

  function drawShuttlecock(ctx, x, y, vx, vy, scale) {
    var ang = Math.atan2(vy, vx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);

    // Feathered Skirt (pointing backward along -X, cork nose forward at +X)
    ctx.fillStyle = "#FCFCFA";
    ctx.strokeStyle = "#181818";
    ctx.lineWidth = Math.max(0.9, 1.1 * scale);
    ctx.beginPath();
    ctx.moveTo(-14 * scale, -8.5 * scale);
    ctx.lineTo(1 * scale, -3.5 * scale);
    ctx.lineTo(1 * scale, 3.5 * scale);
    ctx.lineTo(-14 * scale, 8.5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Feather rib lines
    ctx.strokeStyle = "rgba(17, 17, 17, 0.28)";
    ctx.lineWidth = Math.max(0.7, 0.8 * scale);
    ctx.beginPath();
    ctx.moveTo(-13 * scale, -3.5 * scale);
    ctx.lineTo(0, -1.2 * scale);
    ctx.moveTo(-13 * scale, 3.5 * scale);
    ctx.lineTo(0, 1.2 * scale);
    ctx.stroke();

    // Crimson neck band
    ctx.fillStyle = "#c2412d";
    ctx.fillRect(0.5 * scale, -4 * scale, 2.8 * scale, 8 * scale);

    // Hemispherical cork nose
    ctx.fillStyle = "#141414";
    ctx.beginPath();
    ctx.arc(3.5 * scale, 0, 4.2 * scale, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function initBadmintonScene() {
    var canvas = document.getElementById("endingPileCanvas");
    var container = document.getElementById("ending-pile");
    if (!canvas || !container) return;

    var ctx = canvas.getContext("2d");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var w = 0;
    var h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var visible = true;
    var rafId = 0;
    var cycleT = reducedMotion ? 0.24 : 0; // Start mid-flight on reduced motion
    var lastTs = 0;
    var RALLY_CYCLE_SEC = 2.7; // Full Left->Right->Left rally loop
    var trail = [];

    function resize() {
      var rect = container.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    }

    function getTrajectoryPoint(s, pStart, pApex, pEnd) {
      var u = 1 - s;
      return {
        x: u * u * pStart.x + 2 * u * s * pApex.x + s * s * pEnd.x,
        y: u * u * pStart.y + 2 * u * s * pApex.y + s * s * pEnd.y
      };
    }

    function drawFrame() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      var isNarrow = w < 520;
      var scale = isNarrow
        ? Math.max(0.46, Math.min(0.68, w / 520))
        : Math.max(0.62, Math.min(0.95, w / 980));

      var floorY = h;
      var netX = w * 0.50;
      var netH = (isNarrow ? 66 : 86) * scale;
      var netTopY = floorY - netH;

      // Subtle court ground ticks
      ctx.save();
      ctx.strokeStyle = "rgba(17, 17, 17, 0.14)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(w * 0.08, floorY - 0.5);
      ctx.lineTo(w * 0.92, floorY - 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Arm pedestals & strike coordinates
      var leftBaseX = w * (isNarrow ? 0.14 : 0.19);
      var rightBaseX = w * (isNarrow ? 0.86 : 0.81);
      var baseY = floorY - 38 * scale;

      var leftHitPos = { x: leftBaseX + 108 * scale, y: floorY - 116 * scale };
      var rightHitPos = { x: rightBaseX - 108 * scale, y: floorY - 124 * scale };
      var apexL2R = { x: lerp(leftHitPos.x, rightHitPos.x, 0.48), y: Math.max(18, netTopY - 110 * scale) };
      var apexR2L = { x: lerp(rightHitPos.x, leftHitPos.x, 0.52), y: Math.max(24, netTopY - 88 * scale) };

      // Shuttlecock kinematics
      var isGoingRight = cycleT < 0.5;
      var flightProgress = isGoingRight ? cycleT / 0.5 : (cycleT - 0.5) / 0.5;
      var shuttlePos;
      var shuttleNext;
      if (isGoingRight) {
        shuttlePos = getTrajectoryPoint(flightProgress, leftHitPos, apexL2R, rightHitPos);
        shuttleNext = getTrajectoryPoint(Math.min(1, flightProgress + 0.02), leftHitPos, apexL2R, rightHitPos);
      } else {
        shuttlePos = getTrajectoryPoint(flightProgress, rightHitPos, apexR2L, leftHitPos);
        shuttleNext = getTrajectoryPoint(Math.min(1, flightProgress + 0.02), rightHitPos, apexR2L, leftHitPos);
      }
      var vx = shuttleNext.x - shuttlePos.x;
      var vy = shuttleNext.y - shuttlePos.y;

      // Record trail
      if (!reducedMotion) {
        trail.push({ x: shuttlePos.x, y: shuttlePos.y });
        if (trail.length > 18) trail.shift();
      } else if (trail.length === 0) {
        for (var k = 0; k <= 12; k++) {
          var tp = getTrajectoryPoint(lerp(0.05, flightProgress, k / 12), leftHitPos, apexL2R, rightHitPos);
          trail.push(tp);
        }
      }

      // Draw faint ballistic trajectory dotted trace
      ctx.save();
      for (var i = 1; i < trail.length; i++) {
        var alpha = (i / trail.length) * 0.35;
        ctx.strokeStyle = "rgba(17, 17, 17, " + alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // Compute swing poses for Left and Right robot arms
      var racketHeadOffset = 86 * scale;

      // Left arm strikes at t=0.0 / 1.0
      var lDistToHit = Math.min(cycleT, 1 - cycleT); // 0 right at left hit
      var leftRacketHeadTargetX, leftRacketHeadTargetY, leftWristAng;
      if (cycleT < 0.14) {
        // Follow-through upward after strike
        var ft = easeInOutCubic(cycleT / 0.14);
        leftRacketHeadTargetX = lerp(leftHitPos.x, leftBaseX + 94 * scale, ft);
        leftRacketHeadTargetY = lerp(leftHitPos.y, floorY - 148 * scale, ft);
        leftWristAng = lerp(-0.55, -0.95, ft);
      } else if (cycleT < 0.72) {
        // Recover to ready tracking stance
        var rt = easeInOutCubic((cycleT - 0.14) / 0.58);
        leftRacketHeadTargetX = lerp(leftBaseX + 94 * scale, leftBaseX + 68 * scale, rt);
        leftRacketHeadTargetY = lerp(floorY - 148 * scale, floorY - 102 * scale, rt);
        leftWristAng = lerp(-0.95, -0.58, rt);
      } else {
        // Wind up & snap into strike at leftHitPos
        var st = easeInOutCubic((cycleT - 0.72) / 0.28);
        if (st < 0.55) {
          var wt = st / 0.55;
          leftRacketHeadTargetX = lerp(leftBaseX + 68 * scale, leftBaseX + 46 * scale, wt);
          leftRacketHeadTargetY = lerp(floorY - 102 * scale, floorY - 94 * scale, wt);
          leftWristAng = lerp(-0.58, -1.35, wt);
        } else {
          var hitT = (st - 0.55) / 0.45;
          leftRacketHeadTargetX = lerp(leftBaseX + 46 * scale, leftHitPos.x, hitT);
          leftRacketHeadTargetY = lerp(floorY - 94 * scale, leftHitPos.y, hitT);
          leftWristAng = lerp(-1.35, -0.55, hitT);
        }
      }

      // Right arm strikes at t = 0.5
      var rightRacketHeadTargetX, rightRacketHeadTargetY, rightWristAng;
      if (cycleT < 0.22) {
        // Wait in poised ready stance tracking incoming flight
        var wr = easeInOutCubic(cycleT / 0.22);
        rightRacketHeadTargetX = lerp(rightBaseX - 70 * scale, rightBaseX - 66 * scale, wr);
        rightRacketHeadTargetY = lerp(floorY - 106 * scale, floorY - 104 * scale, wr);
        rightWristAng = lerp(-Math.PI + 0.58, -Math.PI + 0.65, wr);
      } else if (cycleT < 0.50) {
        // Wind up backhand/forehand & snap into strike at rightHitPos
        var stR = easeInOutCubic((cycleT - 0.22) / 0.28);
        if (stR < 0.55) {
          var wtR = stR / 0.55;
          rightRacketHeadTargetX = lerp(rightBaseX - 66 * scale, rightBaseX - 46 * scale, wtR);
          rightRacketHeadTargetY = lerp(floorY - 104 * scale, floorY - 98 * scale, wtR);
          rightWristAng = lerp(-Math.PI + 0.65, -Math.PI + 1.38, wtR);
        } else {
          var hitTR = (stR - 0.55) / 0.45;
          rightRacketHeadTargetX = lerp(rightBaseX - 46 * scale, rightHitPos.x, hitTR);
          rightRacketHeadTargetY = lerp(floorY - 98 * scale, rightHitPos.y, hitTR);
          rightWristAng = lerp(-Math.PI + 1.38, -Math.PI + 0.55, hitTR);
        }
      } else if (cycleT < 0.64) {
        // Follow-through after right strike
        var ftR = easeInOutCubic((cycleT - 0.50) / 0.14);
        rightRacketHeadTargetX = lerp(rightHitPos.x, rightBaseX - 92 * scale, ftR);
        rightRacketHeadTargetY = lerp(rightHitPos.y, floorY - 150 * scale, ftR);
        rightWristAng = lerp(-Math.PI + 0.55, -Math.PI + 0.95, ftR);
      } else {
        // Recover to poised stance
        var rtR = easeInOutCubic((cycleT - 0.64) / 0.36);
        rightRacketHeadTargetX = lerp(rightBaseX - 92 * scale, rightBaseX - 70 * scale, rtR);
        rightRacketHeadTargetY = lerp(floorY - 150 * scale, floorY - 106 * scale, rtR);
        rightWristAng = lerp(-Math.PI + 0.95, -Math.PI + 0.58, rtR);
      }

      var leftWristTargetX = leftRacketHeadTargetX - Math.cos(leftWristAng) * racketHeadOffset;
      var leftWristTargetY = leftRacketHeadTargetY - Math.sin(leftWristAng) * racketHeadOffset;

      var rightWristTargetX = rightRacketHeadTargetX - Math.cos(rightWristAng) * racketHeadOffset;
      var rightWristTargetY = rightRacketHeadTargetY - Math.sin(rightWristAng) * racketHeadOffset;

      var L1 = 88 * scale;
      var L2 = 76 * scale;
      var leftIK = solveArmIK(leftBaseX, baseY, leftWristTargetX, leftWristTargetY, L1, L2, 1);
      var rightIK = solveArmIK(rightBaseX, baseY, rightWristTargetX, rightWristTargetY, L1, L2, -1);

      // Draw Center Badminton Net
      ctx.save();
      var netW = 14 * scale;
      // Net mesh grid
      ctx.strokeStyle = "rgba(17, 17, 17, 0.18)";
      ctx.lineWidth = 0.8;
      for (var nx = netX - netW * 0.45; nx <= netX + netW * 0.45; nx += 4 * scale) {
        ctx.beginPath();
        ctx.moveTo(nx, netTopY);
        ctx.lineTo(nx, floorY);
        ctx.stroke();
      }
      for (var ny = netTopY + 5 * scale; ny < floorY - 8 * scale; ny += 6 * scale) {
        ctx.beginPath();
        ctx.moveTo(netX - netW * 0.5, ny);
        ctx.lineTo(netX + netW * 0.5, ny);
        ctx.stroke();
      }
      // Crisp vertical net post + crimson tape head
      ctx.fillStyle = "#161616";
      ctx.fillRect(netX - 2.2 * scale, netTopY, 4.4 * scale, netH);
      ctx.fillStyle = "#c2412d";
      ctx.fillRect(netX - netW * 0.55, netTopY - 3 * scale, netW * 1.1, 4.5 * scale);
      ctx.fillStyle = "#111111";
      ctx.fillRect(netX - 10 * scale, floorY - 5 * scale, 20 * scale, 5 * scale);
      ctx.restore();

      // Draw Left & Right Robotic Badminton Players
      drawBadmintonRobotArm(ctx, leftIK, leftWristAng, scale, 1, floorY);
      drawBadmintonRobotArm(ctx, rightIK, rightWristAng, scale, -1, floorY);

      // Crisp crimson impact shockwave bursts right on racket contact
      if (!reducedMotion) {
        if (cycleT < 0.09) {
          var pL = cycleT / 0.09;
          ctx.strokeStyle = "rgba(194, 65, 45, " + (1 - pL).toFixed(2) + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(leftHitPos.x, leftHitPos.y, lerp(6, 26, pL) * scale, 0, Math.PI * 2);
          ctx.stroke();
        }
        var dtRightHit = cycleT - 0.5;
        if (dtRightHit >= 0 && dtRightHit < 0.09) {
          var pR = dtRightHit / 0.09;
          ctx.strokeStyle = "rgba(194, 65, 45, " + (1 - pR).toFixed(2) + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(rightHitPos.x, rightHitPos.y, lerp(6, 26, pR) * scale, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw feathered shuttlecock rotating along velocity tangent
      drawShuttlecock(ctx, shuttlePos.x, shuttlePos.y, vx, vy, scale);
    }

    function loop(ts) {
      rafId = 0;
      if (!document.body.contains(canvas)) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      cycleT = (cycleT + dt / RALLY_CYCLE_SEC) % 1;
      drawFrame();
      if (visible && !reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !reducedMotion && !rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(loop);
        }
      }).observe(container);
    }

    resize();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener("DOMContentLoaded", initBadmintonScene);
})();
