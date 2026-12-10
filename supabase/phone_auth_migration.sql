-- =========================================================================
-- VIJAYRATH PREMIUM DELITE - PHONE NUMBER + OTP AUTHENTICATION MIGRATION
-- Run this in your Supabase Dashboard > SQL Editor
-- =========================================================================

-- 1. Ensure profiles table allows phone-only signups (drop NOT NULL on email)
ALTER TABLE IF EXISTS public.profiles 
  ALTER COLUMN email DROP NOT NULL;

-- 2. Add Unique index on Phone to prevent duplicate accounts per mobile number
CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_idx 
  ON public.profiles(phone) 
  WHERE phone IS NOT NULL;

-- 3. Update the automated user signup trigger to handle phone-first users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_display_name TEXT;
  v_phone TEXT;
BEGIN
  v_phone := COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone');
  v_display_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    CASE 
      WHEN NEW.email IS NOT NULL AND NEW.email != '' THEN split_part(NEW.email, '@', 1)
      WHEN v_phone IS NOT NULL AND v_phone != '' THEN 'Customer ' || RIGHT(v_phone, 4)
      ELSE 'Valued Customer'
    END
  );

  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    v_display_name,
    v_phone,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'CUSTOMER')
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = COALESCE(EXCLUDED.email, profiles.email),
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, profiles.phone);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Reattach trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
