import { Component, signal } from '@angular/core';
import { FractalCanvasComponent } from './components/fractal-canvas/fractal-canvas';

@Component({
  imports: [FractalCanvasComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('fractal-workers');
}
