import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { FigmaClientHelper } from '@/lib/figma';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { teamId } = await request.json();

    if (!teamId) {
      return NextResponse.json(
        { error: 'Team ID is required' },
        { status: 400 }
      );
    }

    // Create FigmaClientHelper from Supabase session
    const figmaHelper = await FigmaClientHelper.createFromSession();

    if (!figmaHelper) {
      return NextResponse.json(
        {
          error:
            'No Figma access token found. Please reconnect your Figma account.',
        },
        { status: 400 }
      );
    }

    // Start team sync
    const result = await figmaHelper.syncTeamActivity(teamId);

    return NextResponse.json({
      success: true,
      message: 'Team sync completed successfully',
      data: result,
    });
  } catch (error) {
    console.error('Team sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync team Figma activity' },
      { status: 500 }
    );
  }
}
