const svgNamespace = 'http://www.w3.org/2000/svg';
const width = 1440;
const height = 836;

function clipPolygon(polygon, edgeValue) {
  const clipped = [];
  for (let i = 0; i < polygon.length; i += 1) {
    const current = polygon[i];
    const next = polygon[(i + 1) % polygon.length];
    const from = edgeValue(current);
    const to = edgeValue(next);
    if (from <= 0) clipped.push(current);
    if ((from <= 0) !== (to <= 0)) {
      const ratio = from / (from - to);
      clipped.push(current.map((coordinate, axis) => coordinate + (next[axis] - coordinate) * ratio));
    }
  }
  return clipped;
}

function svgPath(data, className) {
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('class', className);
  path.setAttribute('d', data);
  return path;
}

export function instrumentPartition(layout) {
  const backdrop = document.createElementNS(svgNamespace, 'svg');
  backdrop.setAttribute('class', 'field-partition');
  backdrop.setAttribute('viewBox', `0 0 ${width} ${height}`);
  backdrop.setAttribute('preserveAspectRatio', 'none');
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.setAttribute('focusable', 'false');

  const sites = Object.entries(layout).map(([asset, { position, size }]) => {
    const x = position[0] * width / 100;
    const y = position[1] * height / 100;
    // Give the display footprints of the larger workcells proportionately more room.
    const weight = size[0] * size[1] * .19;
    return { asset, x, y, power: x * x + y * y - weight };
  });
  const edges = new Map();
  for (const site of sites) {
    let cell = [[0, 0], [width, 0], [width, height], [0, height]];
    for (const other of sites) {
      if (site === other) continue;
      // Points in a cell have the smallest squared distance after subtracting the footprint weight.
      cell = clipPolygon(cell, ([x, y]) =>
        2 * ((other.x - site.x) * x + (other.y - site.y) * y) - other.power + site.power);
    }
    if (!cell.length) continue;
    const points = cell.map(point => point.map(coordinate => coordinate.toFixed(2)).join(' '));
    const face = svgPath(`M${points.join('L')}Z`, 'field-cell');
    face.dataset.asset = site.asset;
    backdrop.append(face);
    for (let i = 0; i < points.length; i += 1) {
      const ends = [points[i], points[(i + 1) % points.length]].sort();
      if (ends[0] !== ends[1]) edges.set(ends.join('|'), `M${ends.join('L')}`);
    }
  }
  backdrop.append(svgPath([...edges.values()].join(''), 'field-partition-edges'));
  return backdrop;
}
