// Motion tokens — consistent animation feel

export const motion = {
  // Press feedback
  pressScaleDown: 0.97,
  pressSpring: { damping: 18, stiffness: 220 },

  // Fade
  fadeIn: 180,
  fadeOut: 140,

  // Screen transitions
  enterDuration: 320,
  exitDuration: 240,

  // Stagger between list items
  stagger: 60,

  // Spring for layout transitions
  layoutSpring: { damping: 20, stiffness: 180 },
} as const;
