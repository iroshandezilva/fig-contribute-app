'use client';

import { ContributionChartData } from '@/types';
import { useState } from 'react';
import Image from 'next/image';

interface ContributionChartProps {
  data: ContributionChartData;
  year?: number;
}

export default function ContributionChart({
  data,
  year = new Date().getFullYear(),
}: ContributionChartProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Generate all dates for the year
  const generateDates = () => {
    const dates: string[] = [];
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    for (
      let d = new Date(startDate);
      d <= endDate;
      d.setDate(d.getDate() + 1)
    ) {
      dates.push(d.toISOString().split('T')[0]);
    }

    return dates;
  };

  const dates = generateDates();
  const maxContributions = Math.max(
    ...Object.values(data).map((d) => d.count),
    1
  );

  const getColorClass = (count: number) => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (count <= maxContributions * 0.25)
      return 'bg-green-200 dark:bg-green-900';
    if (count <= maxContributions * 0.5)
      return 'bg-green-400 dark:bg-green-700';
    if (count <= maxContributions * 0.75)
      return 'bg-green-600 dark:bg-green-500';
    return 'bg-green-800 dark:bg-green-300';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl p-6">
      <div className="mb-4">
        <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
          Your Figma Activity in {year}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {Object.values(data).reduce((sum, d) => sum + d.count, 0)}{' '}
          contributions in the last year
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-4 grid grid-cols-53 gap-1">
          {dates.map((date) => {
            const contribution = data[date];
            const count = contribution?.count || 0;
            const isSelected = selectedDate === date;

            return (
              <div
                key={date}
                className={`aspect-square cursor-pointer rounded-sm transition-all duration-200 ${getColorClass(count)} ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''} hover:scale-110 hover:ring-2 hover:ring-gray-400`}
                onClick={() => setSelectedDate(date)}
                title={`${formatDate(date)}: ${count} contributions`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="h-3 w-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
            <div className="h-3 w-3 rounded-sm bg-green-200 dark:bg-green-900" />
            <div className="h-3 w-3 rounded-sm bg-green-400 dark:bg-green-700" />
            <div className="h-3 w-3 rounded-sm bg-green-600 dark:bg-green-500" />
            <div className="h-3 w-3 rounded-sm bg-green-800 dark:bg-green-300" />
          </div>
          <span>More</span>
        </div>
      </div>

      {selectedDate && data[selectedDate] && (
        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
            {formatDate(selectedDate)}
          </h3>
          <p className="mb-3 text-gray-600 dark:text-gray-400">
            {data[selectedDate].count} contribution
            {data[selectedDate].count !== 1 ? 's' : ''}
          </p>
          {data[selectedDate].files.length > 0 && (
            <div>
              <h4 className="mb-2 font-medium text-gray-900 dark:text-white">
                Files worked on:
              </h4>
              <div className="space-y-2">
                {data[selectedDate].files.map((file) => (
                  <div
                    key={file.key}
                    className="flex items-center space-x-3 rounded bg-gray-50 p-2 dark:bg-gray-800"
                  >
                    {file.thumbnail_url && (
                      <Image
                        src={file.thumbnail_url}
                        alt={file.name}
                        width={32}
                        height={32}
                        className="rounded object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Last modified:{' '}
                        {new Date(file.last_modified).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
