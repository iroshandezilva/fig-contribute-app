-- Create users table for storing Figma OAuth data
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  figma_id TEXT NOT NULL UNIQUE,
  figma_access_token TEXT NOT NULL,
  figma_refresh_token TEXT,
  figma_token_expires_at TIMESTAMP WITH TIME ZONE,
  username TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create contributions table for tracking file activity
CREATE TABLE IF NOT EXISTS contributions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  activity_date DATE NOT NULL,
  autosave_count INTEGER DEFAULT 0,
  points DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create daily_points table for aggregated daily totals
CREATE TABLE IF NOT EXISTS daily_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_points DECIMAL(10,2) DEFAULT 0,
  total_autosaves INTEGER DEFAULT 0,
  total_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_figma_id ON users(figma_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_contributions_user_date ON contributions(user_id, activity_date);
CREATE INDEX IF NOT EXISTS idx_daily_points_user_date ON daily_points(user_id, date);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_points ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for users table
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert their own data" ON users
  FOR INSERT WITH CHECK (auth.uid()::text = id::text);

-- Create RLS policies for contributions table
CREATE POLICY "Users can view their own contributions" ON contributions
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert their own contributions" ON contributions
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Create RLS policies for daily_points table
CREATE POLICY "Users can view their own daily points" ON daily_points
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert their own daily points" ON daily_points
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own daily points" ON daily_points
  FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Create function to calculate points from autosaves
CREATE OR REPLACE FUNCTION calculate_points_from_autosaves(autosave_count INTEGER)
RETURNS DECIMAL AS $$
BEGIN
  -- 10 autosaves = 5 minutes = 1 point
  -- Each autosave represents 30 seconds of activity
  RETURN (autosave_count::DECIMAL * 0.5) / 5.0;
END;
$$ LANGUAGE plpgsql;

-- Create function to aggregate daily points
CREATE OR REPLACE FUNCTION aggregate_daily_points()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert or update daily_points record
  INSERT INTO daily_points (user_id, date, total_points, total_autosaves, total_minutes)
  SELECT 
    user_id,
    activity_date,
    SUM(points) as total_points,
    SUM(autosave_count) as total_autosaves,
    SUM(autosave_count) * 0.5 as total_minutes
  FROM contributions 
  WHERE user_id = NEW.user_id AND activity_date = NEW.activity_date
  GROUP BY user_id, activity_date
  ON CONFLICT (user_id, date) 
  DO UPDATE SET
    total_points = EXCLUDED.total_points,
    total_autosaves = EXCLUDED.total_autosaves,
    total_minutes = EXCLUDED.total_minutes,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update daily_points
CREATE TRIGGER trigger_aggregate_daily_points
  AFTER INSERT OR UPDATE ON contributions
  FOR EACH ROW
  EXECUTE FUNCTION aggregate_daily_points();
