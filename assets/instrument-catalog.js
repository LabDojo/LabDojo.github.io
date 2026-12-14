const gap = 10;
const tilePadding = 14;
const minimumTileWidth = 124;

export async function readInstrumentScale(file = 'instrument-studio') {
  try {
    const response = await fetch(`data/${file}.json`);
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function arrangeShelves(tiles, width) {
  const shelves = [];
  let shelf = [];
  let used = 0;
  for (const tile of tiles) {
    if (shelf.length && (shelf[0].workcell !== tile.workcell || used + gap + tile.tileWidth > width)) {
      shelves.push(shelf);
      shelf = [];
      used = 0;
    }
    if (shelf.length) used += gap;
    shelf.push(tile);
    used += tile.tileWidth;
  }
  if (shelf.length) shelves.push(shelf);
  return shelves;
}

export function installCatalogScale(grid, manifest, instruments, footprints = {}) {
  const ids = instruments.map(row => row.asset);
  const { pixels_per_m: sourceScale, entries } = manifest || {};
  if (manifest?.background?.source !== 'assets/instrument-studio/backdrop.webp' ||
      manifest?.renderer?.name !== 'Blender' || manifest?.projection !== 'orthographic' ||
      !Number.isFinite(sourceScale) || sourceScale <= 0 || !entries ||
      Object.keys(entries).length !== ids.length ||
      ids.some(id => {
        const item = entries[id];
        return !item || item.source !== `assets/instrument-studio/${id}.webp` ||
          ![item.width_px, item.height_px].every(value => Number.isInteger(value) && value > 0);
      })) return null;

  let lastWidth = 0;
  let pending = false;

  function layout() {
    pending = false;
    const width = grid.clientWidth;
    if (!width) return;
    lastWidth = width;
    const available = width - tilePadding;
    const scale = Math.min(208, 50 + width * .105);
    if (scale <= 0) return;
    const cap = width < 720 ? available : width * .67;
    grid.dataset.pixelsPerMetre = String(scale);

    const cards = [...grid.querySelectorAll('.inst-tile')];
    if (!cards.length) return;

    // Dimensions are the X/Z spans of the assembled models in metres.
    // Compress the diagonal so a room and a bench remain legible side by side.
    const workcellScale = Math.max(82, width * .094);
    const tiles = cards.map(card => {
      const entry = entries[card.dataset.asset];
      let imageWidth;
      let imageHeight;
      let localScale = scale;
      const workcell = card.dataset.workcell === 'true';
      if (workcell) {
        const [x, z] = footprints[card.dataset.asset] || entry?.size_m || [2, 1];
        const span = Math.sqrt(Math.hypot(x, z)) * workcellScale;
        const ratio = entry ? entry.width_px / entry.height_px :
          Number(card.dataset.previewWidth) / Number(card.dataset.previewHeight);
        imageWidth = Math.min(available, span);
        imageHeight = imageWidth / ratio;
      } else if (entry) {
        const { width_px: sourceWidth, height_px: sourceHeight } = entry;
        const metres = sourceWidth / sourceScale;
        localScale = Math.min(scale, cap / metres);
        imageWidth = metres * localScale;
        imageHeight = sourceHeight * localScale / sourceScale;
      } else {
        const pw = Number(card.dataset.previewWidth) || 176;
        const ph = Number(card.dataset.previewHeight) || 132;
        imageWidth = Math.min(cap, pw);
        imageHeight = imageWidth * (ph / pw);
      }
      const minimum = workcell ? 140 : minimumTileWidth;
      const tileWidth = Math.min(width, Math.max(minimum, Math.ceil(imageWidth + tilePadding)));
      if (entry && !workcell) card.dataset.pixelsPerMetre = String(localScale);
      card.style.setProperty('--instrument-width', `${imageWidth}px`);
      card.style.setProperty('--instrument-height', `${imageHeight}px`);
      return { card, tileWidth, imageHeight, workcell };
    });

    const shelves = arrangeShelves(tiles, width);
    const existing = [...grid.querySelectorAll('.instrument-shelf')];
    const layoutChanged = existing.length !== shelves.length || shelves.some((shelf, index) =>
      shelf.length !== existing[index].childElementCount ||
      shelf.some(({ card }, position) => card !== existing[index].children[position]));

    const focused = grid.contains(document.activeElement) ? document.activeElement : null;
    const fragment = document.createDocumentFragment();
    for (const [index, shelf] of shelves.entries()) {
      const row = layoutChanged ? document.createElement('div') : existing[index];
      row.className = 'instrument-shelf';
      const figureHeight = Math.ceil(Math.max(...shelf.map(tile => tile.imageHeight))) + 10;
      row.style.setProperty('--instrument-figure-height', `${figureHeight}px`);
      const fill = index < shelves.length - 1;
      // Let the card widths keep their relative sizes as the row fills out.
      const workcells = shelf[0].workcell;
      const packed = shelf.reduce((sum, t) => sum + t.tileWidth, gap * (shelf.length - 1));
      row.style.gridTemplateColumns = shelf.map(({ tileWidth }) => {
        if (workcells) return packed >= width * .65 ? `${tileWidth}fr` : `${tileWidth}px`;
        return fill ? `minmax(${tileWidth}px, 1fr)` : `${tileWidth}px`;
      }).join(' ');
      if (layoutChanged) {
        row.append(...shelf.map(({ card }) => card));
        fragment.appendChild(row);
      }
    }
    if (layoutChanged) grid.replaceChildren(fragment);
    if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true });
  }

  new ResizeObserver(() => {
    if (pending || lastWidth === grid.clientWidth) return;
    pending = true;
    requestAnimationFrame(layout);
  }).observe(grid);
  grid.classList.add('is-to-scale');
  return { entries, refresh: layout };
}
