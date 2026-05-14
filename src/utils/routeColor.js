// © Christina Ortiz. All rights reserved.

const PALETTE = [
  { border: '#c0395a', glow: 'rgba(192,57,90,0.35)',  label: '#f4a0b8' },  // burgundy
  { border: '#8b3a9a', glow: 'rgba(139,58,154,0.35)', label: '#d4a0e8' },  // plum
  { border: '#d4875a', glow: 'rgba(212,135,90,0.35)', label: '#f4c096' },  // amber
  { border: '#5a8b6b', glow: 'rgba(90,139,107,0.35)', label: '#90c8a8' },  // sage
  { border: '#5a7abf', glow: 'rgba(90,122,191,0.35)', label: '#90b4f0' },  // steel blue
  { border: '#c4a030', glow: 'rgba(196,160,48,0.35)', label: '#ecd070' },  // gold
  { border: '#5abfbf', glow: 'rgba(90,191,191,0.35)', label: '#90e0e0' },  // teal
  { border: '#bf5a90', glow: 'rgba(191,90,144,0.35)', label: '#e8a0c8' },  // rose
];

export function getRouteColor(routeId) {
  return PALETTE[(routeId - 1) % PALETTE.length];
}
