import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import type {
  AutoscaleInfo,
  IChartApiBase,
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesApi,
  ISeriesPrimitive,
  Logical,
  PrimitivePaneViewZOrder,
  SeriesAttachedParameter,
  SeriesType,
  Time,
  UTCTimestamp,
} from 'lightweight-charts';
import type { ForecastPoint } from '@/types/apex';

interface PixelBandPoint {
  x: number;
  upperY: number;
  lowerY: number;
}

class ForecastBandRenderer implements IPrimitivePaneRenderer {
  private coords: PixelBandPoint[] = [];
  private visible = true;
  private opacity = 1;

  update(coords: PixelBandPoint[], visible: boolean, opacity: number): void {
    this.coords = coords;
    this.visible = visible;
    this.opacity = opacity;
  }

  draw(target: CanvasRenderingTarget2D): void {
    target.useMediaCoordinateSpace(({ context }) => {
      if (!this.visible || this.coords.length < 2) return;

      context.save();
      context.globalAlpha = this.opacity;

      // Shaded translucent violet confidence corridor
      context.fillStyle = 'rgba(139, 92, 246, 0.18)';
      context.beginPath();
      context.moveTo(this.coords[0].x, this.coords[0].upperY);
      for (let i = 1; i < this.coords.length; i += 1) {
        context.lineTo(this.coords[i].x, this.coords[i].upperY);
      }
      for (let i = this.coords.length - 1; i >= 0; i -= 1) {
        context.lineTo(this.coords[i].x, this.coords[i].lowerY);
      }
      context.closePath();
      context.fill();

      // Subtle upper and lower envelope boundaries
      context.strokeStyle = 'rgba(139, 92, 246, 0.36)';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(this.coords[0].x, this.coords[0].upperY);
      for (let i = 1; i < this.coords.length; i += 1) {
        context.lineTo(this.coords[i].x, this.coords[i].upperY);
      }
      context.moveTo(this.coords[0].x, this.coords[0].lowerY);
      for (let i = 1; i < this.coords.length; i += 1) {
        context.lineTo(this.coords[i].x, this.coords[i].lowerY);
      }
      context.stroke();

      context.restore();
    });
  }
}

class ForecastBandPaneView implements IPrimitivePaneView {
  private readonly rendererInstance = new ForecastBandRenderer();

  update(coords: PixelBandPoint[], visible: boolean, opacity: number): void {
    this.rendererInstance.update(coords, visible, opacity);
  }

  zOrder(): PrimitivePaneViewZOrder {
    return 'bottom';
  }

  renderer(): IPrimitivePaneRenderer | null {
    return this.rendererInstance;
  }
}

export class ForecastBandPrimitive implements ISeriesPrimitive<Time> {
  private chart: IChartApiBase<Time> | null = null;
  private series: ISeriesApi<SeriesType, Time> | null = null;
  private requestUpdate: (() => void) | null = null;

  private points: ForecastPoint[] = [];
  private visible = true;
  private opacity = 1;

  private readonly paneView = new ForecastBandPaneView();
  private readonly paneViewsArray: readonly IPrimitivePaneView[] = [
    this.paneView,
  ];

  attached(param: SeriesAttachedParameter<Time>): void {
    this.chart = param.chart;
    this.series = param.series;
    this.requestUpdate = param.requestUpdate;
  }

  detached(): void {
    this.chart = null;
    this.series = null;
    this.requestUpdate = null;
  }

  setData(points: ForecastPoint[], visible: boolean, opacity: number): void {
    this.points = points;
    this.visible = visible;
    this.opacity = opacity;
    this.updateAllViews();
    this.requestUpdate?.();
  }

  updateAllViews(): void {
    if (!this.chart || !this.series || !this.visible || this.points.length < 2) {
      this.paneView.update([], false, 0);
      return;
    }

    const timeScale = this.chart.timeScale();
    const coords: PixelBandPoint[] = [];

    for (const pt of this.points) {
      const x = timeScale.timeToCoordinate(pt.time as UTCTimestamp);
      const upperY = this.series.priceToCoordinate(pt.upper);
      const lowerY = this.series.priceToCoordinate(pt.lower);

      if (x !== null && upperY !== null && lowerY !== null) {
        coords.push({ x, upperY, lowerY });
      }
    }

    this.paneView.update(coords, coords.length >= 2, this.opacity);
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return this.paneViewsArray;
  }

  autoscaleInfo(_startTimePoint: Logical, _endTimePoint: Logical): AutoscaleInfo | null {
    if (!this.visible || this.points.length === 0) return null;

    let minValue = Number.POSITIVE_INFINITY;
    let maxValue = Number.NEGATIVE_INFINITY;
    for (const pt of this.points) {
      if (pt.lower < minValue) minValue = pt.lower;
      if (pt.upper > maxValue) maxValue = pt.upper;
    }

    if (!Number.isFinite(minValue) || !Number.isFinite(maxValue)) {
      return null;
    }

    return {
      priceRange: {
        minValue,
        maxValue,
      },
    };
  }
}
