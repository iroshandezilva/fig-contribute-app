import { createServerSupabaseClient } from '@/lib/supabase';
import { FigmaClientHelper } from '@/lib/figma';
import ContributionsHeatmap from '@/components/ContributionsHeatmap';
import EmbedButton from '@/components/EmbedButton';
import SyncButton from '@/components/SyncButton';
import TeamSyncForm from '@/components/TeamSyncForm';
import SignOutButton from '@/components/SignOutButton';
import { redirect } from 'next/navigation';

async function getContributionData() {
  const figmaHelper = await FigmaClientHelper.createFromSession();
  if (!figmaHelper) {
    throw new Error('No Figma access token available');
  }
  return await figmaHelper.getDailyPoints();
}

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  // Check if user has Figma access token in session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.provider_token) {
    redirect('/?error=no_figma_token');
  }

  const dailyPoints = await getContributionData();

  // Ensure we have valid data and filter out any null/undefined values
  const validDailyPoints = dailyPoints.filter(
    (point) =>
      point &&
      typeof point.points === 'number' &&
      typeof point.minutes === 'number'
  );

  const totalPoints = validDailyPoints.reduce(
    (sum, point) => sum + point.points,
    0
  );
  const totalDays = validDailyPoints.filter((point) => point.points > 0).length;
  const totalMinutes = validDailyPoints.reduce(
    (sum, point) => sum + point.minutes,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Welcome back, {user.email}!
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Here&apos;s your Figma activity over the past year
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <SyncButton />
              <TeamSyncForm />
              <EmbedButton username={user.email?.split('@')[0] || 'user'} />
              <SignOutButton />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Points
              </h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {totalPoints.toFixed(1)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Based on autosaves
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Days
              </h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {totalDays}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Days with activity
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Time
              </h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {Math.round(totalMinutes)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Minutes tracked
              </p>
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Your Figma Activity in {new Date().getFullYear()}
          </h2>
          <div className="flex justify-center">
            <ContributionsHeatmap
              data={validDailyPoints}
              year={new Date().getFullYear()}
            />
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
            <span>Less</span>
            <div className="flex space-x-1">
              <div className="h-3 w-3 rounded-sm bg-gray-100 dark:bg-gray-700"></div>
              <div className="h-3 w-3 rounded-sm bg-green-200 dark:bg-green-900"></div>
              <div className="h-3 w-3 rounded-sm bg-green-400 dark:bg-green-700"></div>
              <div className="h-3 w-3 rounded-sm bg-green-600 dark:bg-green-500"></div>
              <div className="h-3 w-3 rounded-sm bg-green-800 dark:bg-green-300"></div>
            </div>
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
