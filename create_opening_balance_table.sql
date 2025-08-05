-- Create opening balance table
CREATE TABLE IF NOT EXISTS opening_balance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  balance DECIMAL(10,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, year, month)
);

-- Enable RLS
ALTER TABLE opening_balance ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own opening balance" ON opening_balance
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own opening balance" ON opening_balance
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own opening balance" ON opening_balance
  FOR INSERT WITH CHECK (auth.uid() = user_id); 