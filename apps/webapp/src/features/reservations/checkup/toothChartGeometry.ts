const quadrant = [
  [14, 35, 7, 27],
  [41, 42, 21, 25],
  [65, 56, 41, 26],
  [83, 78, 60, 27],
  [95, 104, 74, 28],
  [102, 133, 82, 31],
  [105, 165, 87, 32],
  [105, 197, 90, 31],
];

export const teeth = [1, 2, 4, 3].flatMap((q) =>
  quadrant.map(([offset, y, angle, width], i) => {
    const side = q === 1 || q === 4 ? -1 : 1;
    const lower = q > 2;
    const rotation = lower ? 180 - side * angle : side * angle;

    return {
      number: q * 10 + i + 1,
      index: i,
      width,
      rotation,
      x: 160 + side * offset,
      y: lower ? 430 - y : y,
    };
  }),
);

export const crowns = [
  'M4 4 Q15 0 26 4 C30 8 24 21 20 25 Q15 30 10 25 C6 21 0 8 4 4Z',
  'M3 9 Q4 3 14 2 Q25 2 27 9 L24 21 Q21 27 15 28 Q8 27 6 21Z',
  'M3 10 Q3 1 14 3 Q25 0 27 10 C30 18 24 29 15 27 Q4 29 3 19Z',
  'M2 10 C1 4 8 0 15 3 C23 0 29 4 28 12 Q30 19 26 24 Q21 29 15 27 Q7 30 3 23 Q0 18 2 10Z',
];

export const grooves = [
  'M6 7 Q15 4 24 7 M9 12 Q15 9 21 12',
  'M7 9 L15 6 L23 9 M9 17 L15 13 L21 17 M15 13 V22',
  'M7 11 Q15 16 23 11 M8 20 L15 14 L22 20',
  'M6 9 L12 14 L9 22 M12 14 L19 15 L24 9 M19 15 L22 22 M15 5 L15 14',
];
