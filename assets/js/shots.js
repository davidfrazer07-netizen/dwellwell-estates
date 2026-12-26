/* Hero film shots (26 Dec 2026). Free photos under the Unsplash License, loaded from images.unsplash.com at 4K.
   1 approach at dusk, a darker first frame so the white "Welcome home" reads (Unsplash, 26 Dec) · 2 hallway (Ariel Domenden)
   3 living room (Spacejoy) · 4 terrace at dusk (Diego Marin) · 5 out again, house lit at night (Arthur Baudry)
   26 Dec 2026 (Dave): the front door shot is removed, so the film goes straight from the approach to the hallway. */
window.DW_SHOTS = [
  { src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c", fx: 0.55, fy: 0.5, z0: 1.0, z1: 1.35 },
  { src: "https://images.unsplash.com/photo-1704383014646-2123f9dc8137", fx: 0.56, fy: 0.46, z0: 1.0, z1: 1.5 },
  { src: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6", fx0: 0.38, fx: 0.62, fy: 0.5, z0: 1.18, z1: 1.25 },
  { src: "https://images.unsplash.com/photo-1743510935745-b0cd869db5e8", fx: 0.5, fy: 0.6, z0: 1.3, z1: 1.05 },
  { src: "https://images.unsplash.com/photo-1748063578185-3d68121b11ff", fx: 0.5, fy: 0.5, z0: 1.4, z1: 1.0 }
];

/* Phones (27 Dec 2026, Dave: "the background is the issue"). A wide photo cropped to a tall screen shows only a slice,
   so phones draw the picture across the top of the screen and fade to solid dark behind the words.
   see = how much of the photo's width is visible (start, end); cy = where the subject sits, as a share of screen height;
   fy = the subject's height in the photo; sky = colour that continues the photo's sky upwards. */
window.DW_SHOTS_PHONE = [
  { src: "https://images.unsplash.com/photo-1748063578185-3d68121b11ff", fx: 0.52, fy: 0.57, see: [0.86, 0.7], cy: 0.35, sky: true },
  { src: "https://images.unsplash.com/photo-1704383014646-2123f9dc8137", fx: 0.56, fy: 0.5, z0: 1.0, z1: 1.25 },
  { src: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6", fx0: 0.4, fx: 0.6, fy: 0.55, z0: 1.05, z1: 1.1 },
  { src: "https://images.unsplash.com/photo-1743510935745-b0cd869db5e8", fx: 0.5, fy: 0.6, z0: 1.15, z1: 1.0 },
  { src: "https://images.unsplash.com/photo-1748063578185-3d68121b11ff", fx: 0.56, fy: 0.57, see: [0.62, 0.8], cy: 0.35, sky: true }
];
