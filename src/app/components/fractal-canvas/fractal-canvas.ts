import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { FractalParams } from '../../models/fractal-params.model';

@Component({
  selector: 'app-fractal-canvas',
  standalone: true,
  templateUrl: './fractal-canvas.html',
  styleUrl: './fractal-canvas.css'
})
export class FractalCanvasComponent implements AfterViewInit {
  @ViewChild('canvasRef') canvasRef!: ElementRef<HTMLCanvasElement>;

  width = 600;
  height = 400;
  isLoading = false;
  lastTimeMs = 0;
  workerCount = 4;

  ngAfterViewInit(): void {
    this.renderWithPool();
  }

  private baseParams(): FractalParams {
    return {
      type: 'mandelbrot',
      maxIterations: 200,
      width: this.width,
      height: this.height,
      centerX: -0.5,
      centerY: 0,
      zoom: 1
    };
  }

  renderWithoutWorker(): void {
    this.isLoading = true;
    const start = performance.now();
    const params = this.baseParams();
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const imageData = ctx.createImageData(this.width, this.height);

    for (let py = 0; py < this.height; py++) {
      for (let px = 0; px < this.width; px++) {
        const x0 = params.centerX + (px - this.width / 2) / (0.5 * params.zoom * this.width);
        const y0 = params.centerY + (py - this.height / 2) / (0.5 * params.zoom * this.height);
        let x = 0, y = 0, iteration = 0;
        while (x * x + y * y <= 4 && iteration < params.maxIterations) {
          const xtemp = x * x - y * y + x0;
          y = 2 * x * y + y0;
          x = xtemp;
          iteration++;
        }
        const idx = (py * this.width + px) * 4;
        const color = iteration === params.maxIterations ? 0 : Math.floor((iteration / params.maxIterations) * 255);
        imageData.data[idx] = color;
        imageData.data[idx + 1] = 0;
        imageData.data[idx + 2] = 255 - color;
        imageData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    this.lastTimeMs = performance.now() - start;
    this.isLoading = false;
  }

  renderWithOneWorker(): void {
    this.isLoading = true;
    const start = performance.now();
    const params = this.baseParams();
    const worker = new Worker(new URL('../../workers/fractal.worker', import.meta.url));

    worker.onmessage = ({ data }) => {
      const imageData = new ImageData(new Uint8ClampedArray(data.imageData), this.width, this.height);
      this.canvasRef.nativeElement.getContext('2d')!.putImageData(imageData, 0, 0);
      this.lastTimeMs = performance.now() - start;
      this.isLoading = false;
      worker.terminate();
    };

    worker.postMessage({ ...params, startRow: 0, endRow: this.height });
  }

  renderWithPool(): void {
    this.isLoading = true;
    const start = performance.now();
    const params = this.baseParams();
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const rowsPerWorker = Math.ceil(this.height / this.workerCount);
    let completed = 0;

    for (let i = 0; i < this.workerCount; i++) {
      const startRow = i * rowsPerWorker;
      const endRow = Math.min(startRow + rowsPerWorker, this.height);
      if (startRow >= endRow) continue;

      const worker = new Worker(new URL('../../workers/fractal.worker', import.meta.url));
      worker.onmessage = ({ data }) => {
        const stripHeight = data.startRow !== undefined ? endRow - startRow : 0;
        const imageData = new ImageData(new Uint8ClampedArray(data.imageData), this.width, stripHeight);
        ctx.putImageData(imageData, 0, data.startRow);
        completed++;
        if (completed === this.workerCount) {
          this.lastTimeMs = performance.now() - start;
          this.isLoading = false;
        }
        worker.terminate();
      };
      worker.postMessage({ ...params, startRow, endRow });
    }
  }
}
