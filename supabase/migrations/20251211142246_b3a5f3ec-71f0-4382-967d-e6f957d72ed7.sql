-- Add phone_number to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_number text;

-- Add is_offline flag and customer_name to bookings for offline bookings
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS is_offline boolean DEFAULT false;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS customer_phone text;

-- Create index for phone lookup
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON public.bookings(customer_phone);

-- Allow owner to create offline bookings for their cafe
CREATE POLICY "Owners can create offline bookings for their cafe"
ON public.bookings
FOR INSERT
WITH CHECK (
  is_offline = true AND
  EXISTS (
    SELECT 1 FROM cafes
    WHERE cafes.id = bookings.cafe_id
    AND cafes.owner_id = auth.uid()
  )
);

-- Allow owners to update their cafe bookings (for ending early)
CREATE POLICY "Owners can update their cafe bookings"
ON public.bookings
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM cafes
    WHERE cafes.id = bookings.cafe_id
    AND cafes.owner_id = auth.uid()
  )
);