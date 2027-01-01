// Geometry for the glass card: 480x440, radius 24, top-left and bottom-right
// corners cut diagonally by 92px.  Everything is in card-local pixels, so the
// card is laid out once at 1:1 and scaled as a whole on small screens.

export const CARD = { W: 480, H: 440, R: 24, CUT: 92 };
export const FLAKE = { LEG: 70, R: 12, GAP: 16 };

const f = (n) => Number(n.toFixed(2));

// Rounded-corner path for a polygon given as points; the radius is clamped so
// a short edge (the 70px legs of the flake) is never over-rounded.
function roundedPolygon(pts, r) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]];
    const v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(v1[0], v1[1]) || 1;
    const l2 = Math.hypot(v2[0], v2[1]) || 1;
    const rr = Math.min(r, l1 / 2.2, l2 / 2.2);
    const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr];
    const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr];
    out.push(i === 0 ? `M${f(a[0])} ${f(a[1])}` : `L${f(a[0])} ${f(a[1])}`);
    out.push(`Q${f(p1[0])} ${f(p1[1])} ${f(b[0])} ${f(b[1])}`);
  }
  out.push('Z');
  return out.join(' ');
}

// Card outline: clockwise from the top cut, straight sides rounded by 24px,
// the two chamfer edges left crisp.
export function cardPath() {
  const { W, H, R, CUT } = CARD;
  return [
    `M${CUT} 0`,
    `L${W - R} 0`,
    `Q${W} 0 ${W} ${R}`,
    `L${W} ${H - CUT}`,
    `L${W - CUT} ${H}`,
    `L${R} ${H}`,
    `Q0 ${H} 0 ${H - R}`,
    `L0 ${CUT}`,
    'Z',
  ].join(' ');
}

// The flake at the top-left cut is a 70px right triangle whose right angle
// sits on the card's box corner; its hypotenuse (x+y=70) runs 15.6px from the
// cut edge (x+y=92), which is the 16px gap from the reference.
export function flakePath(side) {
  const { LEG, R } = FLAKE;
  const pts =
    side === 'br'
      ? [
          [LEG, LEG],
          [0, LEG],
          [LEG, 0],
        ]
      : [
          [0, 0],
          [LEG, 0],
          [0, LEG],
        ];
  return roundedPolygon(pts, R);
}

// 80px rounded square that the two flakes fuse into mid-transition (local
// 0..80 box, placed at the card centre by the component).
export function fusedPath(size = 80, r = 18) {
  return roundedPolygon(
    [
      [0, 0],
      [size, 0],
      [size, size],
      [0, size],
    ],
    r
  );
}

// Where each flake starts (its box in card coords) and where it ends when the
// two have fused into the 80px square with a diagonal gap.
export const FLAKE_BOX = {
  tl: { left: 0, top: 0 },
  br: { left: CARD.W - FLAKE.LEG, top: CARD.H - FLAKE.LEG },
};

export function fusedTargets() {
  const { W, H } = CARD;
  const leg = 80;
  const gap = 6;
  const half = gap / 2 / Math.SQRT2;
  const scale = leg / FLAKE.LEG;
  // top-left flake: right angle at (200,180), nudged out by the diagonal gap
  const a = { x: W / 2 - leg / 2 - half, y: H / 2 - leg / 2 - half, scale };
  // bottom-right flake: right angle at (280,260), nudged the other way
  const b = {
    x: W / 2 + leg / 2 - (W - FLAKE.LEG) + half,
    y: H / 2 + leg / 2 - (H - FLAKE.LEG) + half,
    scale,
  };
  return { a, b };
}
