export interface FractalParams {
  type: 'mandelbrot' | 'julia';
  maxIterations: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  zoom: number;
  juliaCReal?: number;
  juliaCImag?: number;
}

export interface FractalStripResult {
  startRow: number;
  imageData: Uint8ClampedArray;
}
