// © Christina Ortiz. All rights reserved.
// Ratings are stored in localStorage per route.
// Seed ratings simulate community feedback using the route_id as a deterministic seed.

function seedRatings(routeId) {
  const s = routeId;
  return [
    ((s * 3) % 3) + 3,
    ((s * 7) % 3) + 3,
    ((s * 11) % 4) + 2,
    ((s * 13) % 2) + 4,
  ];
}

export function getRatingData(routeId) {
  const others = seedRatings(routeId);
  const myRaw = localStorage.getItem(`rating_route_${routeId}`);
  const myRating = myRaw ? Number(myRaw) : 0;
  const all = myRating > 0 ? [...others, myRating] : others;
  const avg = all.reduce((a, b) => a + b, 0) / all.length;
  return { myRating, others, avg: Math.round(avg * 10) / 10, count: all.length };
}

export function saveMyRating(routeId, stars) {
  localStorage.setItem(`rating_route_${routeId}`, String(stars));
}
