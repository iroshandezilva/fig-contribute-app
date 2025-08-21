'use client';

import React from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { DailyPoint } from '@/types';

interface ContributionsHeatmapProps {
  data: DailyPoint[];
  year?: number;
  className?: string;
  showTooltip?: boolean;
}

export default function ContributionsHeatmap({
  data,
  year = new Date().getFullYear(),
  className = '',
  showTooltip = true,
}: ContributionsHeatmapProps) {
  // Convert data to heatmap format
  const heatmapData = data
    .filter((d) => d && typeof d.points === 'number')
    .map((d) => ({
      date: d.date,
      count: d.points,
    }));

  const classForValue = (value: unknown) => {
    const typedValue = value as { date: string; count: number } | null;
    if (
      !typedValue ||
      typedValue.count === null ||
      typedValue.count === undefined ||
      typedValue.count === 0
    ) {
      return 'color-empty';
    }
    if (typedValue.count < 1) return 'color-scale-1';
    if (typedValue.count < 2) return 'color-scale-2';
    if (typedValue.count < 3) return 'color-scale-3';
    return 'color-scale-4';
  };

  const getTooltipDataAttrs = (value: unknown) => {
    const typedValue = value as { date: string; count: number } | null;
    if (
      !typedValue ||
      typedValue.count === null ||
      typedValue.count === undefined
    ) {
      return { 'data-tip': 'No activity' };
    }
    return {
      'data-tip': `${typedValue.date}: ${typedValue.count.toFixed(1)} points`,
    };
  };

  return (
    <div className={`contributions-heatmap ${className}`}>
      <CalendarHeatmap
        startDate={new Date(year, 0, 1)}
        endDate={new Date(year, 11, 31)}
        values={heatmapData}
        classForValue={classForValue}
        tooltipDataAttrs={showTooltip ? getTooltipDataAttrs : undefined}
        showWeekdayLabels={true}
        gutterSize={2}
        square={true}
      />

      <style jsx>{`
        .contributions-heatmap {
          font-family:
            -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans',
            Helvetica, Arial, sans-serif;
        }

        .contributions-heatmap :global(.react-calendar-heatmap) {
          width: 100%;
          max-width: 800px;
        }

        .contributions-heatmap :global(.react-calendar-heatmap .color-empty) {
          fill: #ebedf0;
        }

        .contributions-heatmap :global(.react-calendar-heatmap .color-scale-1) {
          fill: #9be9a8;
        }

        .contributions-heatmap :global(.react-calendar-heatmap .color-scale-2) {
          fill: #40c463;
        }

        .contributions-heatmap :global(.react-calendar-heatmap .color-scale-3) {
          fill: #30a14e;
        }

        .contributions-heatmap :global(.react-calendar-heatmap .color-scale-4) {
          fill: #216e39;
        }

        .contributions-heatmap
          :global(
            .react-calendar-heatmap .react-calendar-heatmap-weekday-label
          ) {
          fill: #57606a;
          font-size: 12px;
        }

        .contributions-heatmap
          :global(.react-calendar-heatmap .react-calendar-heatmap-month-label) {
          fill: #57606a;
          font-size: 12px;
        }

        .contributions-heatmap
          :global(.react-calendar-heatmap .react-calendar-heatmap-day) {
          stroke: #ffffff;
          stroke-width: 1px;
        }

        .contributions-heatmap
          :global(.react-calendar-heatmap .react-calendar-heatmap-day:hover) {
          stroke: #000000;
          stroke-width: 2px;
        }

        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .contributions-heatmap :global(.react-calendar-heatmap .color-empty) {
            fill: #161b22;
          }

          .contributions-heatmap
            :global(
              .react-calendar-heatmap .react-calendar-heatmap-weekday-label
            ) {
            fill: #8b949e;
          }

          .contributions-heatmap
            :global(
              .react-calendar-heatmap .react-calendar-heatmap-month-label
            ) {
            fill: #8b949e;
          }

          .contributions-heatmap
            :global(.react-calendar-heatmap .react-calendar-heatmap-day) {
            stroke: #0d1117;
          }
        }
      `}</style>
    </div>
  );
}
