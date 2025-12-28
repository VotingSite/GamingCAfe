-- Add verified and status columns to cafes if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cafes' AND column_name = 'verified') THEN
    ALTER TABLE cafes ADD COLUMN verified boolean DEFAULT false;
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cafes' AND column_name = 'status') THEN
    ALTER TABLE cafes ADD COLUMN status text DEFAULT 'active';
  END IF;
END $$;

-- Create admin-specific RLS policies for cafes table
CREATE POLICY "Admins can view all cafes"
ON cafes FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'owner') OR has_role(auth.uid(), 'user'));

CREATE POLICY "Admins can update all cafes"
ON cafes FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'owner'));

-- Create admin-specific RLS policies for bookings table
CREATE POLICY "Admins can view all bookings"
ON bookings FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'owner') OR has_role(auth.uid(), 'user'));

CREATE POLICY "Admins can update all bookings"
ON bookings FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'owner'));

-- Create admin-specific RLS policies for profiles table
CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'owner') OR has_role(auth.uid(), 'user'));

-- Create admin-specific RLS policies for user_roles table  
CREATE POLICY "Admins can view all user roles"
ON user_roles FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'owner') OR has_role(auth.uid(), 'user'));

CREATE POLICY "Admins can manage user roles"
ON user_roles FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'owner'));