-- Add booking_id column to bookings table
ALTER TABLE public.bookings 
ADD COLUMN IF NOT EXISTS booking_id TEXT UNIQUE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_bookings_booking_id ON public.bookings(booking_id);

-- Update existing bookings with generated booking IDs (if any exist)
UPDATE public.bookings 
SET booking_id = 'CBK-' || EXTRACT(EPOCH FROM created_at)::bigint || '-' || LPAD(floor(random() * 10000)::text, 4, '0')
WHERE booking_id IS NULL;