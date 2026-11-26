-- ============================================================================
-- OFFERS NOW - COMPLETE PRODUCTION POSTGRESQL / SUPABASE SCHEMA
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUMS & HELPER FUNCTIONS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('user', 'business', 'area_franchise', 'master_super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 2. PROFILES & ROLE ASSIGNMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Offers User',
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  city TEXT NOT NULL DEFAULT 'Hyderabad',
  area TEXT,
  avatar_url TEXT,
  avatar_public_id TEXT,
  plan_name TEXT NOT NULL DEFAULT 'Free Plan',
  plan_desc TEXT NOT NULL DEFAULT 'With Ads',
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  assigned_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Helper: get current user's role safely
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

-- Trigger on auth.users signup to auto-create profile + safe default role
-- Never allow self-assignment of master_super_admin or area_franchise from signup!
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- 3. FRANCHISES & ZONES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.franchises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  zone_name TEXT NOT NULL,
  city TEXT NOT NULL,
  operator_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 30.00,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Suspended', 'Under Audit')),
  kyc_status TEXT NOT NULL DEFAULT 'Pending' CHECK (kyc_status IN ('Pending', 'Verified', 'Rejected')),
  aadhar_number TEXT,
  pan_number TEXT,
  bank_name TEXT,
  bank_account TEXT,
  ifsc_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. CATEGORIES (OFFER & BUSINESS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  image_url TEXT,
  image_public_id TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. BUSINESSES / MERCHANTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  franchise_id UUID REFERENCES public.franchises(id) ON DELETE SET NULL,
  business_name TEXT NOT NULL,
  owner_name TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL DEFAULT 'Mobiles',
  description TEXT,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  address TEXT,
  city TEXT NOT NULL DEFAULT 'Hyderabad',
  area TEXT,
  working_hours TEXT DEFAULT '10:00 AM - 9:30 PM',
  lat DOUBLE PRECISION DEFAULT 17.4375,
  lng DOUBLE PRECISION DEFAULT 78.4482,
  logo_url TEXT,
  logo_public_id TEXT,
  cover_url TEXT,
  cover_public_id TEXT,
  plan_name TEXT DEFAULT '₹499/mo Merchant Pass',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Verified', 'Rejected', 'Suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. OFFERS & PLATFORM SETTINGS (MONTHLY LIMIT ENFORCED BY DB)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.platform_settings (key, value)
VALUES
  ('monthly_offer_limit', '{"limit": 1, "enforce": true}'::jsonb),
  ('franchise_commission_default', '{"rate": 30}'::jsonb),
  ('site_meta', '{"brand": "Offers NOW", "tagline": "CONNECT • BUY • SAVE", "supportEmail": "support@offersnow.in", "supportPhone": "+91 98765 43210"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL DEFAULT 'Mobiles',
  title TEXT NOT NULL,
  tag TEXT DEFAULT 'Special Offer',
  badge TEXT DEFAULT '30% OFF',
  discount_text TEXT NOT NULL DEFAULT '30%',
  offer_price NUMERIC(10,2) DEFAULT 0,
  original_price NUMERIC(10,2) DEFAULT 0,
  description TEXT NOT NULL,
  long_description TEXT,
  terms JSONB DEFAULT '[]'::jsonb,
  banner_image_url TEXT,
  banner_public_id TEXT,
  city TEXT NOT NULL DEFAULT 'Hyderabad',
  location_text TEXT,
  phone TEXT,
  lat DOUBLE PRECISION DEFAULT 17.4375,
  lng DOUBLE PRECISION DEFAULT 78.4482,
  start_date DATE DEFAULT CURRENT_DATE,
  expiry_date DATE DEFAULT (CURRENT_DATE + INTERVAL '30 days'),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Inactive', 'Expired')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  views_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce monthly offer posting limit for non-admin business owners
CREATE OR REPLACE FUNCTION public.enforce_monthly_offer_limit()
RETURNS TRIGGER AS $$
DECLARE
  cfg JSONB;
  max_limit INT;
  should_enforce BOOLEAN;
  existing_count INT;
BEGIN
  IF public.is_super_admin() THEN
    RETURN NEW;
  END IF;

  SELECT value INTO cfg FROM public.platform_settings WHERE key = 'monthly_offer_limit';
  max_limit := COALESCE((cfg->>'limit')::INT, 1);
  should_enforce := COALESCE((cfg->>'enforce')::BOOLEAN, TRUE);

  IF should_enforce AND NEW.business_id IS NOT NULL THEN
    SELECT COUNT(*) INTO existing_count
    FROM public.offers
    WHERE business_id = NEW.business_id
      AND date_trunc('month', created_at) = date_trunc('month', NOW())
      AND status <> 'Rejected';

    IF existing_count >= max_limit THEN
      RAISE EXCEPTION 'Monthly offer limit (%) reached for this business. Upgrade or wait until next month.', max_limit;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_enforce_monthly_offer_limit ON public.offers;
CREATE TRIGGER trg_enforce_monthly_offer_limit
  BEFORE INSERT ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.enforce_monthly_offer_limit();

-- ----------------------------------------------------------------------------
-- 7. ORDERS, ORDER ITEMS, STATUS HISTORY & REDEMPTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL DEFAULT ('ORD-' || UPPER(SUBSTRING(gen_random_uuid()::TEXT, 1, 8))),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
  franchise_id UUID REFERENCES public.franchises(id) ON DELETE SET NULL,
  offer_id UUID REFERENCES public.offers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  business_name TEXT,
  offer_title TEXT,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
  order_status TEXT NOT NULL DEFAULT 'New Order' CHECK (order_status IN ('New Order', 'Accepted', 'Processing', 'Ready', 'Completed', 'Cancelled')),
  notes TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.offer_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id UUID REFERENCES public.offers(id) ON DELETE CASCADE,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  coupon_code TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.saved_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  offer_id UUID NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, offer_id)
);

-- ----------------------------------------------------------------------------
-- 8. SUBSCRIPTIONS, PAYMENTS, REVIEWS, NOTIFICATIONS, SUPPORT, CMS, AUDIT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  description TEXT,
  perks JSONB DEFAULT '[]'::jsonb,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Cancelled', 'Expired')),
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  provider TEXT DEFAULT 'manual',
  provider_ref TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Success', 'Failed', 'Refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  offer_id UUID REFERENCES public.offers(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_role TEXT DEFAULT 'all',
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  role TEXT DEFAULT 'user',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
  admin_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.website_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  image_public_id TEXT,
  cta_text TEXT DEFAULT 'Explore Deals',
  cta_link TEXT DEFAULT '/offers',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.website_content (
  key TEXT PRIMARY KEY,
  title TEXT,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. INDEXES & UPDATED_AT TRIGGERS
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_offers_status_city ON public.offers(status, city);
CREATE INDEX IF NOT EXISTS idx_offers_business_id ON public.offers(business_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_business_id ON public.orders(business_id);
CREATE INDEX IF NOT EXISTS idx_orders_franchise_id ON public.orders(franchise_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. ATOMIC ORDER PLACEMENT RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.place_order_with_history(
  p_offer_id UUID,
  p_quantity INT DEFAULT 1,
  p_notes TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.orders AS $$
DECLARE
  v_offer RECORD;
  v_business RECORD;
  v_profile RECORD;
  v_order public.orders;
  v_total NUMERIC(10,2);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_order FROM public.orders WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_order;
    END IF;
  END IF;

  SELECT * INTO v_offer FROM public.offers WHERE id = p_offer_id AND status = 'Approved';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Offer is not available or has expired.';
  END IF;

  IF v_offer.expiry_date IS NOT NULL AND v_offer.expiry_date < CURRENT_DATE THEN
    UPDATE public.offers SET status = 'Expired' WHERE id = p_offer_id;
    RAISE EXCEPTION 'This offer has expired.';
  END IF;

  SELECT * INTO v_business FROM public.businesses WHERE id = v_offer.business_id;
  SELECT * INTO v_profile FROM public.profiles WHERE id = auth.uid();

  v_total := COALESCE(NULLIF(v_offer.offer_price, 0), 99) * GREATEST(p_quantity, 1);

  INSERT INTO public.orders (
    user_id, business_id, franchise_id, offer_id,
    customer_name, customer_phone, customer_email,
    business_name, offer_title, quantity, total_amount,
    payment_status, order_status, notes, idempotency_key
  ) VALUES (
    auth.uid(), v_offer.business_id, v_business.franchise_id, v_offer.id,
    COALESCE(v_profile.full_name, 'Customer'), v_profile.phone, v_profile.email,
    COALESCE(v_business.business_name, v_offer.title), v_offer.description,
    GREATEST(p_quantity, 1), v_total,
    'Pending', 'New Order', p_notes, p_idempotency_key
  )
  RETURNING * INTO v_order;

  INSERT INTO public.order_status_history (order_id, status, changed_by, note)
  VALUES (v_order.id, 'New Order', auth.uid(), 'Order placed by customer');

  RETURN v_order;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.franchises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies for public catalog & CMS
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (is_active = TRUE OR public.is_super_admin());
CREATE POLICY "Public read verified businesses" ON public.businesses FOR SELECT USING (status = 'Verified' OR owner_user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Public read approved offers" ON public.offers FOR SELECT USING (
  status = 'Approved'
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = offers.business_id AND b.owner_user_id = auth.uid())
  OR public.is_super_admin()
);
CREATE POLICY "Public read active banners" ON public.website_banners FOR SELECT USING (is_active = TRUE OR public.is_super_admin());
CREATE POLICY "Public read website content" ON public.website_content FOR SELECT USING (TRUE);
CREATE POLICY "Public read subscription plans" ON public.subscription_plans FOR SELECT USING (is_active = TRUE OR public.is_super_admin());
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (status = 'Approved' OR user_id = auth.uid() OR public.is_super_admin());

-- Profiles & Roles
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Users read own role" ON public.user_roles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Only admin inserts roles" ON public.user_roles FOR INSERT WITH CHECK (public.is_super_admin());
CREATE POLICY "Only admin updates roles" ON public.user_roles FOR UPDATE USING (public.is_super_admin());
CREATE POLICY "Only admin deletes roles" ON public.user_roles FOR DELETE USING (public.is_super_admin());

-- Businesses
CREATE POLICY "Business owner manages own shop" ON public.businesses FOR ALL USING (owner_user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Franchise reads assigned businesses" ON public.businesses FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.franchises f WHERE f.id = businesses.franchise_id AND f.owner_user_id = auth.uid())
);

-- Offers
CREATE POLICY "Business owner manages own offers" ON public.offers FOR ALL USING (
  EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = offers.business_id AND b.owner_user_id = auth.uid())
  OR public.is_super_admin()
);

-- Orders: Customer sees own, Business sees own, Franchise sees territory, Super Admin sees ALL
CREATE POLICY "Orders read policy" ON public.orders FOR SELECT USING (
  user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = orders.business_id AND b.owner_user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.franchises f WHERE f.id = orders.franchise_id AND f.owner_user_id = auth.uid())
  OR public.is_super_admin()
);
CREATE POLICY "Orders insert authenticated" ON public.orders FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Orders update by business or admin" ON public.orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = orders.business_id AND b.owner_user_id = auth.uid())
  OR public.is_super_admin()
);

-- Saved offers & Redemptions
CREATE POLICY "Users manage own saved offers" ON public.saved_offers FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Redemptions access" ON public.offer_redemptions FOR ALL USING (
  user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = offer_redemptions.business_id AND b.owner_user_id = auth.uid())
  OR public.is_super_admin()
);

-- Notifications & Support
CREATE POLICY "Notifications read" ON public.notifications FOR SELECT USING (target_user_id = auth.uid() OR target_user_id IS NULL OR public.is_super_admin());
CREATE POLICY "Admin manages notifications" ON public.notifications FOR ALL USING (public.is_super_admin());
CREATE POLICY "Support tickets own or admin" ON public.support_tickets FOR ALL USING (user_id = auth.uid() OR public.is_super_admin());

-- Super Admin Full Access Policies
CREATE POLICY "Admin manages franchises" ON public.franchises FOR ALL USING (owner_user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Admin manages categories" ON public.categories FOR ALL USING (public.is_super_admin());
CREATE POLICY "Admin manages settings" ON public.platform_settings FOR ALL USING (public.is_super_admin());
CREATE POLICY "Admin manages banners" ON public.website_banners FOR ALL USING (public.is_super_admin());
CREATE POLICY "Admin manages content" ON public.website_content FOR ALL USING (public.is_super_admin());
CREATE POLICY "Admin manages plans" ON public.subscription_plans FOR ALL USING (public.is_super_admin());
CREATE POLICY "Admin manages audit logs" ON public.audit_logs FOR ALL USING (public.is_super_admin());
CREATE POLICY "Subscriptions own or admin" ON public.subscriptions FOR ALL USING (user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Payments own or admin" ON public.payments FOR ALL USING (user_id = auth.uid() OR public.is_super_admin());

-- Enable Realtime on critical tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.offers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.businesses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.website_banners;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.categories;

-- Schema & table-level grants for Supabase roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT SELECT ON public.offers, public.categories, public.businesses, public.website_banners, public.website_content, public.subscription_plans, public.reviews TO anon;

-- ----------------------------------------------------------------------------
-- 12. SEED INITIAL CATEGORIES, PLANS & DEFAULT CMS CONTENT
-- ----------------------------------------------------------------------------
INSERT INTO public.categories (name, slug, sort_order, is_active) VALUES
  ('Mobiles', 'mobiles', 1, TRUE),
  ('Fashion', 'fashion', 2, TRUE),
  ('Grocery', 'grocery', 3, TRUE),
  ('Dining', 'dining', 4, TRUE),
  ('Electronics', 'electronics', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.subscription_plans (name, slug, price, billing_cycle, description, perks, is_popular, is_active) VALUES
  ('Monthly VIP Ad-Free Pass', 'monthly-vip', 9.00, 'monthly', 'Cancel anytime. Instant digital activation across all stores.', '["100% Ad-Free Experience across the entire app","Exclusive 50% Extra Discounts on select flagship stores","Early 2-hour priority reservation on Flash Sales","Personalized local notifications for deals near you"]'::jsonb, TRUE, TRUE),
  ('Annual VIP Gold Membership', 'annual-vip', 89.00, 'yearly', 'Billed annually. Full 365-day access to all VIP merchant savings.', '["All Monthly VIP perks included","Free ₹100 Welcome In-Store Voucher upon signup","Zero convenience fee on partner event passes","Direct VIP WhatsApp Hotline Support"]'::jsonb, FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;
