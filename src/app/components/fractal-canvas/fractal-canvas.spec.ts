import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FractalCanvas } from './fractal-canvas';

describe('FractalCanvas', () => {
  let component: FractalCanvas;
  let fixture: ComponentFixture<FractalCanvas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FractalCanvas],
    }).compileComponents();

    fixture = TestBed.createComponent(FractalCanvas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
