import { createServerSupabaseClient } from './supabase';
import { FigmaAPI } from './figma/api';
import { ContributionChartData, FigmaFile, DailyPoint } from '@/types';

interface FileActivity {
  fileKey: string;
  fileName: string;
  lastModified: string;
  activityDate: string;
  autosaveCount: number;
  points: number;
}

interface RateLimitInfo {
  remaining: number;
  reset: number;
  limit: number;
}

export class FigmaClientHelper {
  private figmaApi: FigmaAPI;
  private userId: string;
  private rateLimitInfo: RateLimitInfo = {
    remaining: 60,
    reset: Date.now() + 60000,
    limit: 60,
  };

  constructor(accessToken: string, userId: string) {
    this.figmaApi = new FigmaAPI(accessToken);
    this.userId = userId;
  }

  /**
   * Get Figma access token from Supabase auth session
   */
  static async getFigmaAccessToken(): Promise<string | null> {
    const supabase = await createServerSupabaseClient();

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      console.error('No active session found');
      return null;
    }

    // Get the Figma access token from the session
    const figmaAccessToken = session.provider_token;

    if (!figmaAccessToken) {
      console.error('No Figma access token found in session');
      return null;
    }

    return figmaAccessToken;
  }

  /**
   * Create FigmaClientHelper from Supabase session
   */
  static async createFromSession(): Promise<FigmaClientHelper | null> {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      console.error('No authenticated user found');
      return null;
    }

    const accessToken = await this.getFigmaAccessToken();

    if (!accessToken) {
      console.error('No Figma access token available');
      return null;
    }

    return new FigmaClientHelper(accessToken, user.id);
  }

  /**
   * Check if we need to wait due to rate limiting
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now();

    // Reset rate limit if the reset time has passed
    if (now > this.rateLimitInfo.reset) {
      this.rateLimitInfo.remaining = this.rateLimitInfo.limit;
      this.rateLimitInfo.reset = now + 60000; // 1 minute from now
    }

    // If we're out of requests, wait until reset
    if (this.rateLimitInfo.remaining <= 0) {
      const waitTime = this.rateLimitInfo.reset - now;
      console.log(`Rate limit reached. Waiting ${waitTime}ms...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
      this.rateLimitInfo.remaining = this.rateLimitInfo.limit;
    }
  }

  /**
   * Update rate limit info from response headers
   */
  private updateRateLimit(headers: Headers): void {
    const remaining = headers.get('X-RateLimit-Remaining');
    const reset = headers.get('X-RateLimit-Reset');
    const limit = headers.get('X-RateLimit-Limit');

    if (remaining) this.rateLimitInfo.remaining = parseInt(remaining);
    if (reset) this.rateLimitInfo.reset = parseInt(reset) * 1000;
    if (limit) this.rateLimitInfo.limit = parseInt(limit);
  }

  /**
   * Calculate autosave count from version timestamps
   * Assumes Figma autosaves every 30 seconds when active
   */
  private calculateAutosaves(versions: Array<{ created_at: string }>): number {
    if (versions.length <= 1) return 0;

    let autosaveCount = 0;
    const sortedVersions = versions.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    for (let i = 1; i < sortedVersions.length; i++) {
      const timeDiff =
        new Date(sortedVersions[i].created_at).getTime() -
        new Date(sortedVersions[i - 1].created_at).getTime();

      // If versions are within 2 minutes of each other, count as autosaves
      if (timeDiff <= 120000) {
        // 2 minutes in milliseconds
        autosaveCount++;
      }
    }

    return autosaveCount;
  }

  /**
   * Calculate points from autosave count
   * 10 autosaves = 5 minutes = 1 point
   */
  private calculatePoints(autosaveCount: number): number {
    return (autosaveCount * 0.5) / 5.0; // Each autosave = 30 seconds, 10 autosaves = 1 point
  }

  /**
   * Fetch all files the user has access to
   */
  async fetchUserFiles(): Promise<FigmaFile[]> {
    await this.checkRateLimit();

    try {
      // Get user's projects
      const { projects } = await this.figmaApi.getProjects();
      const allFiles: FigmaFile[] = [];

      // Fetch files from each project
      for (const project of projects) {
        await this.checkRateLimit();

        try {
          const { files } = await this.figmaApi.getProjectFiles(project.key);
          allFiles.push(...files);
        } catch (error) {
          console.error(
            `Error fetching files for project ${project.name}:`,
            error
          );
          // Continue with other projects
        }
      }

      return allFiles;
    } catch (error) {
      console.error('Error fetching user files:', error);
      throw error;
    }
  }

  /**
   * Fetch all files from a specific team
   */
  async fetchTeamFiles(teamId: string): Promise<FigmaFile[]> {
    await this.checkRateLimit();

    try {
      // Get team's projects
      const { projects } = await this.figmaApi.getTeamProjects(teamId);
      const allFiles: FigmaFile[] = [];

      // Fetch files from each project
      for (const project of projects) {
        await this.checkRateLimit();

        try {
          const { files } = await this.figmaApi.getProjectFiles(project.key);
          allFiles.push(...files);
        } catch (error) {
          console.error(
            `Error fetching files for team project ${project.name}:`,
            error
          );
          // Continue with other projects
        }
      }

      return allFiles;
    } catch (error) {
      console.error('Error fetching team files:', error);
      throw error;
    }
  }

  /**
   * Fetch file versions and determine activity dates with autosave calculation
   */
  async fetchFileActivity(file: FigmaFile): Promise<FileActivity[]> {
    await this.checkRateLimit();

    try {
      const { versions } = await this.figmaApi.getFileVersions(file.key);

      // Group versions by date and create activity records
      const dateMap = new Map<string, FileActivity>();

      // Calculate total autosaves for this file
      const totalAutosaves = this.calculateAutosaves(versions);
      const totalPoints = this.calculatePoints(totalAutosaves);

      versions.forEach((version) => {
        const activityDate = new Date(version.created_at)
          .toISOString()
          .split('T')[0];

        if (!dateMap.has(activityDate)) {
          dateMap.set(activityDate, {
            fileKey: file.key,
            fileName: file.name,
            lastModified: version.created_at,
            activityDate,
            autosaveCount: 0,
            points: 0,
          });
        } else {
          // Update with the most recent modification for this date
          const existing = dateMap.get(activityDate)!;
          if (new Date(version.created_at) > new Date(existing.lastModified)) {
            existing.lastModified = version.created_at;
          }
        }
      });

      // Distribute autosaves and points across activity dates
      const activityDates = Array.from(dateMap.keys());
      if (activityDates.length > 0) {
        const autosavesPerDay = Math.floor(
          totalAutosaves / activityDates.length
        );
        const pointsPerDay = totalPoints / activityDates.length;

        activityDates.forEach((date) => {
          const activity = dateMap.get(date)!;
          activity.autosaveCount = autosavesPerDay;
          activity.points = pointsPerDay;
        });
      }

      return Array.from(dateMap.values());
    } catch (error) {
      console.error(`Error fetching versions for file ${file.name}:`, error);
      return [];
    }
  }

  /**
   * Store file activities in Supabase with points
   */
  async storeFileActivities(activities: FileActivity[]): Promise<void> {
    const supabase = await createServerSupabaseClient();

    // Batch insert activities
    const contributions = activities.map((activity) => ({
      user_id: this.userId,
      file_key: activity.fileKey,
      file_name: activity.fileName,
      activity_date: activity.activityDate,
      autosave_count: activity.autosaveCount,
      points: activity.points,
    }));

    if (contributions.length > 0) {
      const { error } = await supabase
        .from('contributions')
        .upsert(contributions, {
          onConflict: 'user_id,file_key,activity_date',
        });

      if (error) {
        console.error('Error storing contributions:', error);
        throw error;
      }
    }
  }

  /**
   * Main method to sync user's Figma activity
   */
  async syncUserActivity(): Promise<{
    filesProcessed: number;
    activitiesStored: number;
    totalPoints: number;
    errors: string[];
  }> {
    const errors: string[] = [];
    let filesProcessed = 0;
    let activitiesStored = 0;
    let totalPoints = 0;

    try {
      console.log('Starting Figma activity sync...');

      // Fetch all user files
      const files = await this.fetchUserFiles();
      console.log(`Found ${files.length} files to process`);

      // Process each file
      for (const file of files) {
        try {
          const fileActivities = await this.fetchFileActivity(file);
          await this.storeFileActivities(fileActivities);

          filesProcessed++;
          activitiesStored += fileActivities.length;
          totalPoints += fileActivities.reduce(
            (sum, activity) => sum + activity.points,
            0
          );

          console.log(
            `Processed file: ${file.name} (${fileActivities.length} activities, ${fileActivities.reduce((sum, a) => sum + a.points, 0).toFixed(2)} points)`
          );
        } catch (error) {
          const errorMsg = `Error processing file ${file.name}: ${error}`;
          console.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      console.log(
        `Sync completed: ${filesProcessed} files, ${activitiesStored} activities, ${totalPoints.toFixed(2)} total points`
      );

      return {
        filesProcessed,
        activitiesStored,
        totalPoints,
        errors,
      };
    } catch (error) {
      console.error('Error during sync:', error);
      throw error;
    }
  }

  /**
   * Main method to sync team's Figma activity
   */
  async syncTeamActivity(teamId: string): Promise<{
    filesProcessed: number;
    activitiesStored: number;
    totalPoints: number;
    errors: string[];
  }> {
    const errors: string[] = [];
    let filesProcessed = 0;
    let activitiesStored = 0;
    let totalPoints = 0;

    try {
      console.log(`Starting Figma team activity sync for team ${teamId}...`);

      // Fetch all team files
      const files = await this.fetchTeamFiles(teamId);
      console.log(`Found ${files.length} team files to process`);

      // Process each file
      for (const file of files) {
        try {
          const fileActivities = await this.fetchFileActivity(file);
          await this.storeFileActivities(fileActivities);

          filesProcessed++;
          activitiesStored += fileActivities.length;
          totalPoints += fileActivities.reduce(
            (sum, activity) => sum + activity.points,
            0
          );

          console.log(
            `Processed team file: ${file.name} (${fileActivities.length} activities, ${fileActivities.reduce((sum, a) => sum + a.points, 0).toFixed(2)} points)`
          );
        } catch (error) {
          const errorMsg = `Error processing team file ${file.name}: ${error}`;
          console.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      console.log(
        `Team sync completed: ${filesProcessed} files, ${activitiesStored} activities, ${totalPoints.toFixed(2)} total points`
      );

      return {
        filesProcessed,
        activitiesStored,
        totalPoints,
        errors,
      };
    } catch (error) {
      console.error('Error during team sync:', error);
      throw error;
    }
  }

  /**
   * Get daily points data for the dashboard
   */
  async getDailyPoints(
    year: number = new Date().getFullYear()
  ): Promise<DailyPoint[]> {
    const supabase = await createServerSupabaseClient();

    const startDate = new Date(year, 0, 1).toISOString().split('T')[0];
    const endDate = new Date(year, 11, 31).toISOString().split('T')[0];

    const { data: dailyPoints, error } = await supabase
      .from('daily_points')
      .select('*')
      .eq('user_id', this.userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching daily points:', error);
      throw error;
    }

    return (
      dailyPoints?.map((point) => ({
        date: point.date,
        points: point.total_points,
        autosaves: point.total_autosaves,
        minutes: point.total_minutes,
      })) || []
    );
  }

  /**
   * Get contribution data for the dashboard (legacy method)
   */
  async getContributionData(
    year: number = new Date().getFullYear()
  ): Promise<ContributionChartData> {
    const supabase = await createServerSupabaseClient();

    const startDate = new Date(year, 0, 1).toISOString().split('T')[0];
    const endDate = new Date(year, 11, 31).toISOString().split('T')[0];

    const { data: contributions, error } = await supabase
      .from('contributions')
      .select(
        `
        activity_date,
        file_key,
        file_name,
        points,
        files!inner(
          thumbnail_url,
          last_modified
        )
      `
      )
      .eq('user_id', this.userId)
      .gte('activity_date', startDate)
      .lte('activity_date', endDate)
      .order('activity_date', { ascending: true });

    if (error) {
      console.error('Error fetching contribution data:', error);
      throw error;
    }

    // Group by date
    const contributionData: ContributionChartData = {};

    contributions?.forEach((contribution) => {
      const date = contribution.activity_date;

      if (!contributionData[date]) {
        contributionData[date] = {
          date,
          count: 0,
          points: 0,
          files: [],
        };
      }

      contributionData[date].count += 1;
      contributionData[date].points += contribution.points || 0;

      // Add file if not already present
      const fileExists = contributionData[date].files.some(
        (f) => f.key === contribution.file_key
      );
      if (!fileExists) {
        contributionData[date].files.push({
          key: contribution.file_key,
          name: contribution.file_name,
          thumbnail_url: contribution.files?.[0]?.thumbnail_url || '',
          last_modified: contribution.files?.[0]?.last_modified || '',
        });
      }
    });

    return contributionData;
  }
}
