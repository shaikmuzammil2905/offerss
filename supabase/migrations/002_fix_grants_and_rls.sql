-- ============================================================================
-- 002_fix_grants_and_rls.sql
-- Fixes PostgreSQL 42501 "permission denied for table profiles" (and all public tables)
-- ============================================================================

-- 1. Schema & table-level grants for Supabase roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

GRANT SELECT ON
  public.offers,
  public.categories,
  public.businesses,
  public.website_banners,
  public.website_content,
  public.subscription_plans,
  public.reviews
TO anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;

-- 2. Ensure SECURITY DEFINER functions have explicit search_path & execute grants
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.app_role AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'master_super_admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
  requested_role TEXT;
  safe_role public.app_role;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data->>'requested_role', 'user');
  IF requested_role = 'business' THEN
    safe_role := 'business';
  ELSE
    safe_role := 'user';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, phone, city)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'city', 'Hyderabad')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, safe_role)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Non-recursive RLS policies on public.profiles & public.user_roles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = id OR public.is_super_admin());

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = id OR public.is_super_admin());

DROP POLICY IF EXISTS "Users read own role" ON public.user_roles;
DROP POLICY IF EXISTS "Only admin manages roles" ON public.user_roles;
CREATE POLICY "Users read own role"
ON public.user_roles
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- 4. Upsert admin@offersnow.in profile & master_super_admin role from auth.users
INSERT INTO public.profiles (id, full_name, email, city, status)
SELECT id, COALESCE(raw_user_meta_data->>'full_name', 'Master Admin'), email, 'Hyderabad', 'Active'
FROM auth.users
WHERE email = 'admin@offersnow.in'
ON CONFLICT (id) DO UPDATE
SET status = 'Active', email = EXCLUDED.email;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'master_super_admin'::public.app_role
FROM auth.users
WHERE email = 'admin@offersnow.in'
ON CONFLICT (user_id) DO UPDATE
SET role = 'master_super_admin'::public.app_role;
