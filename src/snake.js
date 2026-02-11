/**
 * Contribution Snake — SVG Generator
 *
 * Generates an animated SVG where a snake travels through the contribution
 * graph, "eating" contribution cells. The snake follows a path that covers
 * every cell with contributions, and cells disappear as the snake passes.
 *
 * The animation is pure CSS (no JS) so it works everywhere SVGs render,
 * including GitHub README files.
 */

const CELL = 13;
const GAP = 2;
const STEP = CELL + GAP;
const ROWS = 7;
const PADDING = 20;
const HEADER_H = 0;

// ── Color Palettes ──────────────────────────────────────────────
const PALETTES = {
  dark: {
    bg: "#0d1117",
    empty: "#161b22",
    snake: "#a500fd",
    snakeEye: "#ffffff",
    text: "#8b949e",
    levels: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  },
  light: {
    bg: "#ffffff",
    empty: "#ebedf0",
    snake: "#a500fd",
    snakeEye: "#ffffff",
    text: "#57606a",
    levels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
  },
  purple: {
    bg: "#0d1117",
    empty: "#161b22",
    snake: "#a500fd",
    snakeEye: "#ffffff",
    text: "#8b949e",
    levels: ["#161b22", "#2d1050", "#5b21a8", "#a500fd", "#c77dff"],
  },
};

/**
 * Map a GitHub contribution color to a level index (0-4).
 */
function colorToLevel(ghColor) {
  const map = {
    "#ebedf0": 0,
    "#9be9a8": 1,
    "#40c463": 2,
    "#30a14e": 3,
    "#216e39": 4,
    // Dark theme colors from GitHub
    "#161b22": 0,
    "#0e4429": 1,
    "#006d32": 2,
    "#26a641": 3,
    "#39d353": 4,
  };
  return map[ghColor?.toLowerCase()] ?? (ghColor ? 1 : 0);
}

/**
 * Generate the snake path through the grid.
 * Uses a boustrophedon (zigzag) traversal — left-to-right on even rows,
 * right-to-left on odd rows, covering every cell.
 */
function generateSnakePath(numCols, numRows) {
  const path = [];
  for (let row = 0; row < numRows; row++) {
    if (row % 2 === 0) {
      for (let col = 0; col < numCols; col++) {
        path.push({ row, col });
      }
    } else {
      for (let col = numCols - 1; col >= 0; col--) {
        path.push({ row, col });
      }
    }
  }
  return path;
}

/**
 * Generate the full animated snake SVG.
 */
function generateSnakeSVG(data, options = {}) {
  const { palette = "dark" } = options;
  const colors = PALETTES[palette] || PALETTES.dark;

  const numCols = data.weeks;
  const numRows = ROWS;
  const width = PADDING * 2 + numCols * STEP;
  const height = PADDING * 2 + HEADER_H + numRows * STEP + 10;

  // Build the grid of cells with levels
  const cells = [];
  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols; col++) {
      const entry = data.grid[row]?.[col];
      const level = entry ? colorToLevel(entry.color) : 0;
      cells.push({ row, col, level, count: entry?.count || 0, date: entry?.date });
    }
  }

  // Generate snake path (full zigzag traversal)
  const snakePath = generateSnakePath(numCols, numRows);
  const totalSteps = snakePath.length;

  // Animation duration: ~30s for the full traversal
  const ANIM_DURATION = 25;
  const stepDuration = ANIM_DURATION / totalSteps;

  // Build cell elements with fade-out animations
  // When the snake reaches a cell, it "eats" it (fades to empty)
  const cellElements = [];
  const cellIndexMap = {}; // "row,col" → step index

  for (let i = 0; i < snakePath.length; i++) {
    const { row, col } = snakePath[i];
    cellIndexMap[`${row},${col}`] = i;
  }

  for (const cell of cells) {
    const x = PADDING + cell.col * STEP;
    const y = PADDING + HEADER_H + cell.row * STEP;
    const fillColor = colors.levels[cell.level] || colors.empty;
    const stepIdx = cellIndexMap[`${cell.row},${cell.col}`];
    const delay = stepIdx !== undefined ? stepIdx * stepDuration : 0;

    if (cell.level > 0) {
      // Cells with contributions get eaten (fade to empty)
      cellElements.push(
        `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${fillColor}">` +
          `<animate attributeName="fill" values="${fillColor};${fillColor};${colors.empty}" ` +
          `keyTimes="0;${Math.min(0.999, delay / ANIM_DURATION).toFixed(4)};${Math.min(1, (delay + stepDuration * 2) / ANIM_DURATION).toFixed(4)}" ` +
          `dur="${ANIM_DURATION}s" repeatCount="indefinite" fill="freeze"/>` +
          `<animate attributeName="rx" values="2;2;3;2" ` +
          `keyTimes="0;${Math.min(0.999, delay / ANIM_DURATION).toFixed(4)};${Math.min(1, (delay + stepDuration) / ANIM_DURATION).toFixed(4)};${Math.min(1, (delay + stepDuration * 2) / ANIM_DURATION).toFixed(4)}" ` +
          `dur="${ANIM_DURATION}s" repeatCount="indefinite"/>` +
          `</rect>`
      );
    } else {
      // Empty cells stay put
      cellElements.push(
        `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${colors.empty}" />`
      );
    }
  }

  // Snake body — follows the path
  // We animate a group of segments along the path coordinates
  const SNAKE_LEN = 5;

  // Build the motion path as x,y coordinate pairs
  const snakeCoords = snakePath.map(({ row, col }) => ({
    x: PADDING + col * STEP + CELL / 2,
    y: PADDING + HEADER_H + row * STEP + CELL / 2,
  }));

  // Create SVG motion path for the snake head
  let motionPathD = `M ${snakeCoords[0].x} ${snakeCoords[0].y}`;
  for (let i = 1; i < snakeCoords.length; i++) {
    motionPathD += ` L ${snakeCoords[i].x} ${snakeCoords[i].y}`;
  }

  // Build snake segments using animateMotion
  // Each segment follows the same path but with increasing delay
  const snakeSegments = [];
  for (let s = 0; s < SNAKE_LEN; s++) {
    const segDelay = s * stepDuration * 0.8;
    const size = s === 0 ? CELL - 2 : CELL - 2 - s * 1.2;
    const opacity = s === 0 ? 1 : 1 - s * 0.12;
    const radius = s === 0 ? 4 : 3;
    const fill =
      s === 0 ? colors.snake : adjustAlpha(colors.snake, opacity);

    snakeSegments.push(`
      <rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="${radius}" fill="${fill}" ${s === 0 ? 'filter="url(#snakeGlow)"' : ""}>
        <animateMotion dur="${ANIM_DURATION}s" repeatCount="indefinite" begin="${segDelay.toFixed(3)}s" fill="freeze">
          <mpath href="#snakePath"/>
        </animateMotion>
      </rect>
    `);
  }

  // Snake eyes on the head
  const eyeSize = 2;
  snakeSegments.push(`
    <g>
      <circle cx="-2.5" cy="-3" r="${eyeSize}" fill="${colors.snakeEye}" opacity="0.95"/>
      <circle cx="2.5" cy="-3" r="${eyeSize}" fill="${colors.snakeEye}" opacity="0.95"/>
      <circle cx="-2.5" cy="-3" r="0.8" fill="#000"/>
      <circle cx="2.5" cy="-3" r="0.8" fill="#000"/>
      <animateMotion dur="${ANIM_DURATION}s" repeatCount="indefinite" fill="freeze">
        <mpath href="#snakePath"/>
      </animateMotion>
    </g>
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="snakeGlow">
      <feGaussianBlur stdDeviation="2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <path id="snakePath" d="${motionPathD}" fill="none" stroke="none"/>
  </defs>

  <!-- Background -->
  <rect width="${width}" height="${height}" fill="${colors.bg}" rx="6"/>

  <!-- Contribution Grid -->
  <g>
    ${cellElements.join("\n    ")}
  </g>

  <!-- Snake -->
  <g>
    ${snakeSegments.join("")}
  </g>
</svg>`;
}

function adjustAlpha(hex, alpha) {
  // Return hex with alpha approximation
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");
  return hex + a;
}

module.exports = { generateSnakeSVG, PALETTES };
