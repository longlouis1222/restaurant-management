import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import * as echarts from 'echarts';

export interface BarChartConfig {
  labels: string[];
  data: number[];
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesName?: string;
  colors?: {
    normal?: string[];
    hover?: string[];
  };
  tooltipExtraItems?: Array<{
    label: string;
    data: number[];
  }>;
  tooltipExtraLabel?: string;
  tooltipExtraData?: number[];
  rotateAngle?: number;
  height?: string;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule, NzSpinModule],
  template: `
    <nz-spin [nzSpinning]="isLoading">
      <div #chartContainer class="bar-chart-container" [style.height]="chartHeight"></div>
    </nz-spin>
  `,
  styles: [`
    .bar-chart-container {
      width: 100%;
      height: 400px;
      border-radius: 4px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartContainer', { static: false }) chartContainer!: ElementRef;

  @Input() config!: BarChartConfig;
  @Input() isLoading = false;
  @Input() chartHeight = '400px';

  private chart: echarts.ECharts | null = null;
  private resizeListener: (() => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;

  ngAfterViewInit(): void {
    this.initChart();
    if (this.config) {
      this.renderChart();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.chart) {
      return;
    }

    if (changes['config'] && this.config) {
      this.renderChart();
    }

    if (changes['isLoading'] || changes['chartHeight']) {
      this.scheduleResize();
    }
  }

  private initChart(): void {
    if (!this.chartContainer) {
      return;
    }

    if (!this.chart) {
      this.chart = echarts.init(this.chartContainer.nativeElement);
    }

    if (!this.resizeListener) {
      this.resizeListener = () => this.chart?.resize();
      window.addEventListener('resize', this.resizeListener);
    }

    if (!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(() => this.chart?.resize());
      this.resizeObserver.observe(this.chartContainer.nativeElement);
    }
  }

  private renderChart(): void {
    if (!this.chart || !this.config) {
      return;
    }

    const { labels, data, title, seriesName = 'Số lượng', colors } = this.config;

    // Default gradient colors
    const defaultNormalGradient = [
      { offset: 0, color: '#83bff6' },
      { offset: 0.5, color: '#188df0' },
      { offset: 1, color: '#188df0' },
    ];

    const defaultHoverGradient = [
      { offset: 0, color: '#2378f7' },
      { offset: 0.7, color: '#2378f7' },
      { offset: 1, color: '#83bff6' },
    ];

    const option: echarts.EChartsOption = {
      ...(title && {
        title: {
          text: title,
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
      }),
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: any) => {
          const firstItem = Array.isArray(params) ? params[0] : params;
          const dataIndex = Number(firstItem?.dataIndex ?? 0);
          const name = String(firstItem?.axisValueLabel ?? firstItem?.name ?? labels[dataIndex] ?? '');
          const value = Number(firstItem?.value ?? data[dataIndex] ?? 0);
          const lines = [
            name,
            `${seriesName}: ${this.formatNumber(value)}`,
          ];

          if (this.config.tooltipExtraLabel && this.config.tooltipExtraData?.[dataIndex] !== undefined) {
            lines.push(
              `${this.config.tooltipExtraLabel}: ${this.formatNumber(this.config.tooltipExtraData[dataIndex])}`,
            );
          }

          if (this.config.tooltipExtraItems?.length) {
            for (const item of this.config.tooltipExtraItems) {
              if (item.data?.[dataIndex] !== undefined) {
                lines.push(`${item.label}: ${this.formatNumber(item.data[dataIndex])}`);
              }
            }
          }

          return lines.join('<br/>');
        },
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: {
          interval: 0,
          rotate: this.config.rotateAngle || 45,
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: '{value}',
        },
      },
      series: [
        {
          name: seriesName,
          data: data,
          type: 'bar',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(
              0,
              0,
              0,
              1,
              colors?.normal || defaultNormalGradient as any
            ),
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(
                0,
                0,
                0,
                1,
                colors?.hover || defaultHoverGradient as any
              ),
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
          },
        },
      ],
      grid: {
        left: '3%',
        right: '3%',
        bottom: '10%',
        top: title ? '15%' : '10%',
        containLabel: true,
      },
    };

    this.chart.clear();
    this.chart.setOption(option, { notMerge: true, lazyUpdate: false });
    this.scheduleResize();
  }

  private scheduleResize(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => this.chart?.resize());
    });
  }

  private formatNumber(value: number): string {
    return new Intl.NumberFormat('vi-VN').format(value);
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }
}
