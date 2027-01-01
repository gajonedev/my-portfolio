// Framings of the maquette, one per moment of the story on the home page.
// A shot names what it looks at and how much of it must fit; the camera
// distance follows from the room the text leaves on each screen.

export interface Shot {
  /** Point looked at. */
  at: [number, number, number];
  /** Direction the camera looks from, in degrees: around (0 = front), above. */
  yaw: number;
  pitch: number;
  /** Width and height that must stay visible around that point. */
  w: number;
  h: number;
  /** Place of the ball on the road, 0 to 1. */
  ball: number;
}

/** Part of the screen left to the maquette: left, right, top, bottom (0 to 1). */
export type Room = [number, number, number, number];

export const shots: Shot[] = [
  // opening: the whole road, from end to end
  { at: [4.2, 2.9, -2.8], yaw: -13, pitch: 12, w: 28, h: 12.2, ball: 0.15 },
  // the starting point
  { at: [-7.2, 0.5, 6.0], yaw: -20, pitch: 22, w: 8.4, h: 5.6, ball: 0.06 },
  // the screens
  { at: [-4.3, 1.5, 0.6], yaw: 12, pitch: 10, w: 9.0, h: 5.2, ball: 0.225 },
  // the engine
  { at: [2.6, 2.3, -0.5], yaw: -50, pitch: 10, w: 7.6, h: 6.6, ball: 0.4 },
  // the data
  { at: [9.0, 1.5, -2.0], yaw: 14, pitch: 17, w: 8.6, h: 6.2, ball: 0.56 },
  // the opening to the public
  { at: [13.6, 4.6, -11.9], yaw: -70, pitch: 6, w: 10.5, h: 10.2, ball: 0.83 },
];

/** Opening on a tall screen: the road climbs towards the reader's eye level. */
export const tallOpening: Shot = { at: [2.6, 2.0, -1.8], yaw: -36, pitch: 18, w: 11.5, h: 16, ball: 0.17 };

/** Above this width to height ratio, the text stands beside the maquette. */
export const WIDE = 0.95;

/** What the text leaves to the maquette, in parts of the height of the stage. */
export interface TextPlace {
  /** Bottom of the first text. */
  end: number;
  /** Tall screens: where the opening starts, and the edge of the first view. */
  open: number;
  floor: number;
  /** Tall screens: top of the cards. */
  card: number;
}
const usual: TextPlace = { end: 0.68, open: 0.56, floor: 0.94, card: 0.47 };

/** Room of each shot. On a wide but low screen the opening moves to the right. */
export const rooms = (wide: boolean, text = usual) => (index: number): Room =>
  index === 0
    ? wide
      ? text.end > 0.72 ? [0.38, 1.02, 0.28, 0.97] : [0.14, 1.02, 0.4, 0.98]
      : [0, 1, text.open, text.floor]
    : wide ? [0.43, 0.98, 0.12, 0.94] : [0.02, 0.98, 0.1, text.card];

/** Where the ball enters, and where the still image of the opening shows it. */
export const entrance = (wide: boolean) => ({
  place: 0.1,
  from: [-5.19, 0.59, 6.8],
  still: wide ? [-3.85, 0.59, 5.85] : [-3.31, 0.59, 5.34],
});
