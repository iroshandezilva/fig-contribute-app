import { createServerSupabaseClient } from '@/lib/supabase';
import ContributionsHeatmap from '@/components/ContributionsHeatmap';
import { notFound } from 'next/navigation';

interface EmbedPageProps {
  params: {
    username: string;
  };
}

export default async function EmbedPage({ params }: EmbedPageProps) {
  const { username } = params;
  const supabase = await createServerSupabaseClient();

  // Find user by username
  const { data: user } = await supabase
    .from('users')
    .select('id, username, email')
    .eq('username', username)
    .single();

  if (!user) {
    notFound();
  }

  // Get daily points for the current year
  const currentYear = new Date().getFullYear();
  const startDate = new Date(currentYear, 0, 1).toISOString().split('T')[0];
  const endDate = new Date(currentYear, 11, 31).toISOString().split('T')[0];

  const { data: dailyPoints } = await supabase
    .from('daily_points')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true });

  const pointsData =
    dailyPoints?.map((point) => ({
      date: point.date,
      points: point.total_points,
      autosaves: point.total_autosaves,
      minutes: point.total_minutes,
    })) || [];

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4 dark:bg-gray-900">
      <div className="w-full max-w-4xl">
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            {username}&apos;s Figma Activity
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Here&apos;s {username}&apos;s Figma activity over the past year
          </p>
        </div>

        <div className="flex justify-center">
          <ContributionsHeatmap
            data={pointsData}
            year={currentYear}
            showTooltip={true}
          />
        </div>

        <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by Figma Contribution Tracker</p>
        </div>
      </div>
    </div>
  );
}
