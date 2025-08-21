declare module 'react-calendar-heatmap' {
  import React from 'react';

  interface CalendarHeatmapProps {
    values: Array<{
      date: string;
      count?: number;
      [key: string]: unknown;
    }>;
    startDate?: Date;
    endDate?: Date;
    numDays?: number;
    width?: number;
    height?: number;
    titleForValue?: (value: unknown) => string;
    classForValue?: (value: unknown) => string;
    onClick?: (value: unknown) => void;
    onMouseOver?: (value: unknown) => void;
    onMouseOut?: (value: unknown) => void;
    tooltipDataAttrs?: (value: unknown) => { [key: string]: string };
    transformDayElement?: (
      element: React.ReactElement,
      value: unknown,
      index: number
    ) => React.ReactElement;
    horizontal?: boolean;
    showWeekdayLabels?: boolean;
    weekdayLabels?: string[];
    monthLabels?: string[];
    showOutOfRangeDays?: boolean;
    gutterSize?: number;
    square?: boolean;
    radius?: number;
  }

  const CalendarHeatmap: React.FC<CalendarHeatmapProps>;
  export default CalendarHeatmap;
}
