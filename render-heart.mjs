// Every variant uses the same face and monogram.
const packageShape = 'M43 38h42l5 5v42l-5 5H43l-5-5V43z';
const faceShape = 'M45 42h38l3 3v38l-3 3H45l-3-3V45z';
const letterShapes = 'M46 54h14v4h-5v16h-4V58h-5zm22 0h4v8h6v-8h4v20h-4v-8h-6v8h-4z';
const boltShape = 'M65 49l-9 17h6l-3 13 10-17h-6z';
const pinShape = 'M48 29v10m8-10v10m16-10v10m8-10v10';
const turns = [0, 90, 180, 270];
const fourSides = content => turns.map(angle => `<g transform="rotate(${angle} 64 64)">${content}</g>`).join('');
const pins = fourSides(`<path d="${pinShape}"/>`);

export function renderProcessorMark({ signature = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" ${signature ? '' : 'class="nav-processor" width="40" height="40" aria-hidden="true" '}viewBox="${signature ? '34 34 60 60' : '25 25 78 78'}">
  ${signature ? '' : `<g class="chip-mark-pins" fill="none" stroke="#a9b5c2" stroke-width="3">${pins}</g>`}
  <path class="chip-mark-frame" d="${packageShape}" fill="#78889a"/>
  <path class="chip-mark-face" d="${faceShape}" fill="#17212d"/>
  <path class="chip-mark-letters" d="${letterShapes}" fill="#f8fafc"/>
  <path class="nav-processor-bolt" d="${boltShape}" fill="#22d3ee"/>
</svg>`;
}

// The routes begin at the package edge and connect to the exposed pins.
const routes = [
  ['M48 38V23L35 10H24', 24, 10],
  ['M56 38V18L50 12V5', 50, 5],
  ['M72 38V18L78 12V5', 78, 5],
  ['M80 38V23L93 10h11', 104, 10]
];
const routeUses = fourSides(routes.map((_, index) => `<use href="#heart-route-${index}"/>`).join(''));
const terminals = fourSides(routes.map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="1.45"/>`).join(''));

export function renderHeart() {
  return `<svg class="heart-art" width="128" height="128" viewBox="0 0 128 128" aria-hidden="true">
    <defs>
      <linearGradient id="heart-frame" x2="1" y2="1">
        <stop offset="0" class="heart-frame-light"/>
        <stop offset=".48" class="heart-frame-dark"/>
        <stop offset=".76" class="heart-frame-light"/>
        <stop offset="1" class="heart-frame-dark"/>
      </linearGradient>
      <linearGradient id="heart-face" x2="0" y2="1">
        <stop offset="0" class="heart-face-light"/>
        <stop offset="1" class="heart-face-dark"/>
      </linearGradient>
      <pattern id="heart-brush" width="13" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 1H8m3 0h2M3 2h9" class="heart-grain"/>
      </pattern>
      ${routes.map(([path], index) => `<path id="heart-route-${index}" pathLength="1" d="${path}"/>`).join('')}
      <path id="heart-bolt-shape" d="${boltShape}"/>
    </defs>
    <g class="heart-board-traces">${routeUses}</g>
    <g class="heart-vias">${terminals}</g>
    <g class="heart-pins">${pins}</g>
    <path class="heart-package-shadow" d="${packageShape}" transform="translate(0 2)"/>
    <path class="heart-package" d="${packageShape}"/>
    <path class="heart-face" d="${faceShape}"/>
    <path class="heart-brush" d="${faceShape}"/>
    <path class="heart-monogram" d="${letterShapes}"/>
    <use class="heart-bolt-base" href="#heart-bolt-shape"/>
    <g class="heart-energy" hidden>
      <g class="heart-traces">${routeUses}</g>
      <use class="heart-bolt" href="#heart-bolt-shape"/>
      <g class="heart-contact">
        <use href="#heart-route-1"/>
        <use href="#heart-route-2" transform="rotate(90 64 64)"/>
        <use href="#heart-route-1" transform="rotate(180 64 64)"/>
        <use href="#heart-route-2" transform="rotate(270 64 64)"/>
      </g>
    </g>
  </svg>`;
}
