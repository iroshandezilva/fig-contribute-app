import { FigmaUser, FigmaProject, FigmaFile } from '@/types';

const FIGMA_API_BASE = 'https://api.figma.com/v1';

export class FigmaAPI {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${FIGMA_API_BASE}${endpoint}`, {
      headers: {
        'X-Figma-Token': this.accessToken,
      },
    });

    if (!response.ok) {
      throw new Error(`Figma API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getCurrentUser(): Promise<FigmaUser> {
    return this.request<FigmaUser>('/me');
  }

  async getProjects(): Promise<{ projects: FigmaProject[] }> {
    return this.request<{ projects: FigmaProject[] }>('/projects');
  }

  async getProjectFiles(projectKey: string): Promise<{ files: FigmaFile[] }> {
    return this.request<{ files: FigmaFile[] }>(
      `/projects/${projectKey}/files`
    );
  }

  async getTeamProjects(teamId: string): Promise<{ projects: FigmaProject[] }> {
    return this.request<{ projects: FigmaProject[] }>(
      `/teams/${teamId}/projects`
    );
  }

  async getFileVersions(
    fileKey: string
  ): Promise<{ versions: Array<{ created_at: string }> }> {
    return this.request<{ versions: Array<{ created_at: string }> }>(
      `/files/${fileKey}/versions`
    );
  }
}
