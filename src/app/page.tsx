import AuthButton from '@/components/AuthButton';
import { createServerSupabaseClient } from '@/lib/supabase';
import { redirect } from 'next/navigation';

export default async function Home({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If user is already authenticated, redirect to dashboard
  if (user) {
    redirect('/dashboard');
  }

  const errorMessage =
    searchParams.error === 'no_figma_token'
      ? 'Please connect your Figma account to continue.'
      : searchParams.error === 'auth_failed'
        ? 'Authentication failed. Please try again.'
        : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 p-4 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-600">
            <svg
              className="h-8 w-8 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
            Figma Contribution Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your Figma activity and visualize your design contributions
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
            <p className="text-sm text-red-800 dark:text-red-200">
              {errorMessage}
            </p>
          </div>
        )}

        <div className="space-y-6">
          <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-900/20">
            <h3 className="mb-2 font-semibold text-purple-900 dark:text-purple-100">
              What you&apos;ll get:
            </h3>
            <ul className="space-y-1 text-sm text-purple-800 dark:text-purple-200">
              <li>• GitHub-style contribution chart</li>
              <li>• Track your design activity</li>
              <li>• Visualize your productivity</li>
              <li>• Secure OAuth authentication</li>
            </ul>
          </div>

          <AuthButton />

          <p className="text-center text-xs text-gray-500 dark:text-gray-400">
            By connecting, you authorize us to access your Figma files and
            activity data.
          </p>
        </div>
      </div>
    </div>
  );
}
