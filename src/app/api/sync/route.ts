import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { FigmaClientHelper } from '@/lib/figma';

export async function POST() {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    // Start sync
    const result = await figmaHelper.syncUserActivity();

    return NextResponse.json({
      success: true,
      message: 'Sync completed successfully',
      data: result,
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync Figma activity' },
      { status: 500 }
    );
  }
}
