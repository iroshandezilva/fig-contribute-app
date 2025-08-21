# Figma Contribution Tracker

Track your Figma activity and visualize your design contributions with a GitHub-style contribution chart.

## Features

- 🔐 **Secure OAuth Authentication** - Uses Supabase Auth with Figma OAuth
- 📊 **GitHub-style Contribution Chart** - Visualize your daily Figma activity
- 📈 **Activity Tracking** - Track autosaves and calculate productivity points
- 🔄 **Automatic Sync** - Sync your Figma activity data
- 👥 **Team Activity Sync** - Sync activity from specific Figma teams by entering team URLs
- 🌙 **Dark Mode Support** - Beautiful dark and light themes
- 📱 **Responsive Design** - Works on desktop and mobile

## Setup

### 1. Supabase Configuration

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from the project settings
3. Add them to your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Figma OAuth Setup

1. **Go to your Supabase Dashboard**
   - Click "Authentication" in the left sidebar
   - Click "Providers" under Configuration
   - Find "Figma" and click to expand it
   - Turn "Figma Enabled" to ON
   - Copy the Callback URL

2. **Create a Figma OAuth App**
   - Go to [Figma Developers](https://www.figma.com/developers)
   - Click "My apps" → "Create new app"
   - Enter your app details
   - Add the Supabase callback URL
   - Copy your Client ID and Client Secret

3. **Add Figma Credentials to Supabase**
   - Go back to your Supabase Dashboard
   - In the Figma provider settings, enter your Client ID and Client Secret
   - Click "Save"

### 3. Database Setup

Run the SQL commands in `supabase-setup.sql` in your Supabase SQL editor to create the necessary tables.

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## How It Works

1. **Authentication**: Users sign in with their Figma account using Supabase OAuth
2. **Data Sync**: The app fetches your Figma files and calculates activity based on autosaves
3. **Visualization**: Your activity is displayed in a GitHub-style contribution heatmap
4. **Points System**: Each autosave represents 30 seconds of activity, with points calculated accordingly

## Team Activity Sync

The app now supports syncing activity from specific Figma teams:

1. **Find Your Team URL**:
   - Go to your Figma team page in the browser
   - Copy the URL from the address bar
   - It should look like: `https://figma.com/files/.../team/your-team-name`

2. **Sync Team Activity**:
   - Click "Sync Team Activity" on the dashboard
   - Paste your team URL in the input field
   - Click "Sync Team Activity" to start the sync process

3. **What Gets Synced**:
   - All projects within the specified team
   - All files within those projects
   - Activity data based on file versions and autosaves

**Note**: You need appropriate permissions to access the team's projects and files.

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS v4
- **Authentication**: Supabase Auth with Figma OAuth
- **Database**: Supabase PostgreSQL
- **Deployment**: Vercel (recommended)

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.
