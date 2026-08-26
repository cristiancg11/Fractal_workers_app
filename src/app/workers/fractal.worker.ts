/// <reference lib="webworker" />

import { FractalParams } from '../models/fractal-params.model';

function computeMandelbrot(px: number, py: number, params: FractalParams): number {
  const { width, height, centerX, centerY, zoom, maxIterations } = params;
  const x0 = centerX + (px - width / 2) / (0.5 * zoom * width);
  const y0 = centerY + (py - height / 2) / (0.5 * zoom * height);

  let x = 0, y = 0, iteration = 0;
  while (x * x + y * y <= 4 && iteration < maxIterations) {
    const xtemp = x * x - y * y + x0;
    y = 2 * x * y + y0;
    x = xtemp;
    iteration++;
  }
  return iteration;
}

function iterationToColor(iteration: number, maxIterations: number): [number, number, number] {
  if (iteration === maxIterations) return [0, 0, 0];
  const t = iteration / maxIterations;
  const r = Math.floor(9 * (1 - t) * t * t * t * 255);
  const g = Math.floor(15 * (1 - t) * (1 - t) * t * t * 255);
  const b = Math.floor(8.5 * (1 - t) * (1 - t) * (1 - t) * t * 255);
  return [r, g, b];
}

interface StripJob extends FractalParams {
  startRow: number;
  endRow: number;
}

addEventListener('message', ({ data }: { data: StripJob }) => {
  const { width, startRow, endRow, maxIterations } = data;
  const rows = endRow - startRow;
  const imageData = new Uint8ClampedArray(width * rows * 4);

  for (let py = startRow; py < endRow; py++) {
    for (let px = 0; px < width; px++) {
      const iteration = computeMandelbrot(px, py, data);
      const [r, g, b] = iterationToColor(iteration, maxIterations);
      const idx = ((py - startRow) * width + px) * 4;
      imageData[idx] = r;
      imageData[idx + 1] = g;
      imageData[idx + 2] = b;
      imageData[idx + 3] = 255;
    }
  }

  postMessage({ startRow, imageData }, { transfer: [imageData.buffer] });
});
