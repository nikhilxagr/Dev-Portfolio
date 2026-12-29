export const CURVED_EASE_OUT = [0.22, 1, 0.36, 1];
export const CURVED_EASE_RETURN = [0.32, 0, 0.22, 1];

export const buildCurtainGeometry = (progress, w, h, sagDir) => {
  const safeW = Math.max(w, 320);
  const safeH = Math.max(h, 520);
  const clamped = Math.min(1, Math.max(0, progress));
  const edgeY = clamped * (safeH + 28);
  const sag = sagDir * 52 * Math.sin(Math.PI * clamped);
  const ctrlY = Math.max(0, edgeY + sag);
  const midX = (safeW * 0.5).toFixed(1);
  const yStr = edgeY.toFixed(1);
  const ctrlStr = ctrlY.toFixed(1);
  const wStr = safeW.toFixed(1);

  return {
    clip: `path('M 0 0 L ${wStr} 0 L ${wStr} ${yStr} Q ${midX} ${ctrlStr} 0 ${yStr} Z')`,
    arc: `M 0 ${yStr} Q ${midX} ${ctrlStr} ${wStr} ${yStr}`,
  };
};

export const buildCurvedTrackPath = ({ railX = 24, endX, turnY, nodes }) => {
  const startX = 28;
  const cornerR = 16;
  const endHookY = Math.max(turnY - 10, 48);

  if (!Array.isArray(nodes) || nodes.length === 0) {
    return [
      `M ${startX} 0`,
      `C ${startX} 18, ${railX} 22, ${railX} 42`,
      `L ${railX} ${Math.max(54, turnY - cornerR)}`,
      `Q ${railX} ${turnY}, ${railX + cornerR} ${turnY}`,
      `L ${endX} ${turnY}`,
      `L ${endX} ${endHookY}`,
    ].join(" ");
  }

  const segments = [`M ${startX} 0`];
  const first = nodes[0];
  const midY0 = (first.y * 0.45).toFixed(1);
  segments.push(`C ${startX} ${midY0}, ${first.x} ${midY0}, ${first.x} ${first.y.toFixed(1)}`);

  for (let i = 1; i < nodes.length; i += 1) {
    const prevPt = nodes[i - 1];
    const currPt = nodes[i];
    const midY = ((prevPt.y + currPt.y) * 0.5).toFixed(1);
    segments.push(
      `C ${prevPt.x} ${midY}, ${currPt.x} ${midY}, ${currPt.x} ${currPt.y.toFixed(1)}`,
    );
  }

  const lastPt = nodes[nodes.length - 1];
  const curveEntryY = Math.max(lastPt.y + 24, turnY - cornerR);
  const midEndY = ((lastPt.y + curveEntryY) * 0.5).toFixed(1);
  segments.push(`C ${lastPt.x} ${midEndY}, ${railX} ${midEndY}, ${railX} ${curveEntryY.toFixed(1)}`);
  segments.push(`Q ${railX} ${turnY.toFixed(1)}, ${railX + cornerR} ${turnY.toFixed(1)}`);
  segments.push(`L ${endX.toFixed(1)} ${turnY.toFixed(1)}`);
  segments.push(`L ${endX.toFixed(1)} ${endHookY.toFixed(1)}`);
  return segments.join(" ");
};

export const computeTrackNodeFractions = (pathEl, nodes) => {
  if (!pathEl || typeof pathEl.getTotalLength !== "function" || !nodes?.length) {
    return [];
  }
  const totalLen = pathEl.getTotalLength();
  if (!totalLen) return nodes.map((_, idx) => (idx + 1) / (nodes.length + 2));

  const samples = 140;
  const samplePts = [];
  for (let i = 0; i <= samples; i += 1) {
    const frac = i / samples;
    const p = pathEl.getPointAtLength(frac * totalLen);
    samplePts.push({ frac, x: p.x, y: p.y });
  }

  return nodes.map((node) => {
    let bestFrac = node.fraction;
    let bestDist = Infinity;
    for (let i = 0; i < samplePts.length; i += 1) {
      const dy = samplePts[i].y - node.y;
      const dx = samplePts[i].x - node.x;
      const d2 = dy * dy + dx * dx * 0.35;
      if (d2 < bestDist) {
        bestDist = d2;
        bestFrac = samplePts[i].frac;
      }
    }
    return bestFrac;
  });
};
