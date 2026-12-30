export default function range(start, stop, step) {
  start = +start, stop = +stop, step = (n = arguments.length) < 2 ? (stop = start, start = 0, 1) : n < 3 ? 1 : +step;

  // Scale before subtraction and multiplication so both the span and
  // intermediate offsets stay finite even when the endpoints straddle zero.
  var scale = 1;
  if (!isFinite(stop - start) && isFinite(start) && isFinite(stop)) {
    start /= 2, stop /= 2, step /= 2, scale = 2;
  }

  var i = -1,
      n = Math.max(0, Math.ceil((stop - start) / step)) | 0,
      range = new Array(n);

  while (++i < n) {
    range[i] = (start + i * step) * scale;
  }

  return range;
}
