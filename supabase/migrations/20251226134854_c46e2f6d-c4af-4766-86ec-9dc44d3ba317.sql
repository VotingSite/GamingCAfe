-- =====================================================
-- FIX 1: Update Admin RLS Policies to use 'admin' role instead of 'owner'
-- =====================================================

-- Drop incorrect admin policies on cafes
DROP POLICY IF EXISTS "Admins can update all cafes" ON cafes;
DROP POLICY IF EXISTS "Admins can view all cafes" ON cafes;

-- Create correct admin policies for cafes
CREATE POLICY "Admins can update all cafes"
ON cafes FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view all cafes"
ON cafes FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Drop incorrect admin policies on bookings
DROP POLICY IF EXISTS "Admins can update all bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can view all bookings" ON bookings;

-- Create correct admin policies for bookings
CREATE POLICY "Admins can update all bookings"
ON bookings FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view all bookings"
ON bookings FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Drop incorrect admin policies on profiles
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

-- Create correct admin policy for profiles
CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Drop incorrect admin policies on user_roles
DROP POLICY IF EXISTS "Admins can view all user roles" ON user_roles;
DROP POLICY IF EXISTS "Admins can manage user roles" ON user_roles;

-- Create correct admin policies for user_roles
CREATE POLICY "Admins can view all user roles"
ON user_roles FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage user roles"
ON user_roles FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- =====================================================
-- FIX 2: Secure handle_user_role function to prevent privilege escalation
-- Only allow 'user' and 'owner' roles from signup metadata, never 'admin'
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_user_role()
RETURNS TRIGGER AS $$
BEGIN
  -- Only allow 'user' and 'owner' from signup metadata
  -- Admin roles must be assigned manually by existing admins
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE 
      WHEN (NEW.raw_user_meta_data->>'role')::text = 'owner' 
      THEN 'owner'::app_role
      ELSE 'user'::app_role
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';