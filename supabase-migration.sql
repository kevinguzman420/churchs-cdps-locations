-- Step 1: Add user_id column
ALTER TABLE groups ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- Step 2: Trigger that auto-sets user_id = auth.uid() on every insert
--         (client never needs to send user_id)
CREATE OR REPLACE FUNCTION public.set_group_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS set_group_user_id_trigger ON groups;
CREATE TRIGGER set_group_user_id_trigger
  BEFORE INSERT ON groups
  FOR EACH ROW EXECUTE FUNCTION public.set_group_user_id();

-- Step 3: Update RLS policies
DROP POLICY IF EXISTS "Public insert" ON groups;
DROP POLICY IF EXISTS "Public delete" ON groups;
DROP POLICY IF EXISTS "Auth insert own" ON groups;
DROP POLICY IF EXISTS "Auth delete own" ON groups;

-- Only logged-in users can insert (trigger sets user_id automatically)
CREATE POLICY "Auth insert own" ON groups
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Only the owner can delete
CREATE POLICY "Auth delete own" ON groups
  FOR DELETE USING (auth.uid() = user_id);

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
