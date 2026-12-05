const originals = [
  ["Saturn", "Planets", "A ringed giant in the outer solar system."],
  ["Jupiter", "Planets", "The largest planet in our solar system."],
  ["Azure World", "Planets", "An imagined distant world."],
  [
    "Andromeda",
    "Galaxies",
    "An artistic interpretation of our galactic neighbor.",
  ],
  ["Spiral Dawn", "Galaxies", "A luminous spiral of stars."],
  ["Crimson Cloud", "Nebulae", "A colorful cloud of cosmic dust."],
  ["Violet Veil", "Nebulae", "An imagined stellar nursery."],
  [
    "Event Horizon",
    "Black Holes",
    "An artistic view of a glowing accretion disk.",
  ],
  ["Solar Eclipse", "Planets", "A silhouette against a luminous star."],
  ["Deep Field", "Galaxies", "A vision of distant stars and galaxies."],
  ["Blue Mist", "Nebulae", "A cloud illuminated by nearby stars."],
  [
    "Gravity Well",
    "Black Holes",
    "A stylized black hole and its surrounding light.",
  ],
].map(([name, cat, desc], i) => ({ name, cat, desc, src: `assets/${i}.svg` }));
const additions = [
  [
    "Astronaut Gazing at Earthrise",
    "Astronauts",
    "An astronaut watches a brilliant sunrise over Earth beneath a violet star field.",
    "astronaut-earthrise.png",
  ],
  [
    "Celestial Pillars in Vivid Nebula Light",
    "Nebulae",
    "Towering clouds of cosmic dust glow with blue, violet and golden light.",
    "celestial-pillars.png",
  ],
  [
    "Cosmic Panorama: Worlds and Galaxies",
    "Galaxies",
    "A cosmic panorama brings together Earth, ringed worlds, moons and distant galaxies.",
    "cosmic-panorama.png",
  ],
  [
    "Fiery Black Hole Over Cratered Asteroids",
    "Black Holes",
    "A blazing accretion disk surrounds a black hole above a rocky asteroid landscape.",
    "fiery-black-hole.png",
  ],
  [
    "Saturn's Nebular Rings",
    "Planets",
    "Luminous rings encircle a gas giant amid colorful nebulae and cratered moons.",
    "saturn-nebular-rings.png",
  ],
  [
    "Vivid Spiral Galaxy and Companion",
    "Galaxies",
    "A radiant spiral galaxy stretches across the stars beside a smaller companion.",
    "spiral-galaxy-companion.png",
  ],
].map(([name, cat, desc, file]) => ({
  name,
  cat,
  desc,
  src: `assets/${file}`,
}));
export const data = [...additions, ...originals];
