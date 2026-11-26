-- ============================================================================
-- 003_seed_past_data.sql
-- Seeds all original Offers NOW businesses, offers, franchises, banners,
-- CMS content, reviews, notifications, and initial audit logs into Supabase.
-- ============================================================================

-- 1. Seed Area Franchises
INSERT INTO public.franchises (zone_name, city, operator_name, phone, email, commission_rate, status, kyc_status)
SELECT * FROM (VALUES
  ('Zone #04: Hyderabad Central & West', 'Hyderabad', 'K. R. Mohan (Franchise Head)', '+91 98480 12345', 'franchise@offersnow.in', 30.00, 'Active', 'Verified'),
  ('Zone #02: Bengaluru East & Tech Park', 'Bengaluru', 'David Christopher', '+91 98801 54321', 'franchise.blr@offersnow.in', 30.00, 'Active', 'Verified'),
  ('Zone #01: South Mumbai & Bandra', 'Mumbai', 'Vikramaditya Singhania', '+91 98200 67890', 'franchise.mum@offersnow.in', 30.00, 'Active', 'Verified'),
  ('Zone #06: Delhi NCR & Gurgaon Hub', 'Delhi NCR', 'Sanjay Malhotra', '+91 98100 23456', 'franchise.del@offersnow.in', 30.00, 'Under Audit', 'Verified')
) AS v(zone_name, city, operator_name, phone, email, commission_rate, status, kyc_status)
WHERE NOT EXISTS (SELECT 1 FROM public.franchises f WHERE f.zone_name = v.zone_name);

-- Link franchise@offersnow.in if present
UPDATE public.franchises
SET owner_user_id = (SELECT id FROM public.profiles WHERE email = 'franchise@offersnow.in' LIMIT 1)
WHERE email = 'franchise@offersnow.in' AND owner_user_id IS NULL;

-- 2. Seed Businesses / Merchants
INSERT INTO public.businesses (
  business_name, owner_name, category_name, description, phone, email, address, city, area,
  cover_url, plan_name, status, franchise_id
)
SELECT
  v.business_name, v.owner_name, v.category_name, v.description, v.phone, v.email, v.address, v.city, v.area,
  v.cover_url, v.plan_name, v.status,
  (SELECT id FROM public.franchises WHERE city = v.city LIMIT 1)
FROM (VALUES
  ('Sri Sai Mobiles', 'Suresh Verma', 'Mobiles', 'Flagship smartphones, accessories & exchange deals.', '+91 98765 43210', 'business@offersnow.in', 'Ameerpet Main Road, Hyderabad', 'Hyderabad', 'Ameerpet', 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80', '₹499/mo Merchant Pass', 'Verified'),
  ('Trends Fashion & Boutique', 'Meena Kapoor', 'Fashion', 'Ethnic, western & seasonal apparel collections.', '+91 91234 56789', 'contact@trendsfashion.in', 'Banjara Hills, Road No. 12, Hyderabad', 'Hyderabad', 'Banjara Hills', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80', '₹499/mo Merchant Pass', 'Verified'),
  ('Fresh Supermart & Organics', 'G. Narayana', 'Grocery', 'Organic fruits, farm-fresh vegetables & pantry essentials.', '+91 94401 23456', 'sales@freshsupermart.com', 'SR Nagar, Hyderabad', 'Hyderabad', 'SR Nagar', 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80', '₹1,299/Quarterly', 'Verified'),
  ('The Royal Spice Restaurant', 'Mohammed Altaf', 'Dining', 'Authentic Hyderabadi Dum Biryani & Tandoor delights.', '+91 98850 11223', 'info@royalspicehyd.com', 'Jubilee Hills, Hyderabad', 'Hyderabad', 'Jubilee Hills', 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80', '₹499/mo Merchant Pass', 'Verified')
) AS v(business_name, owner_name, category_name, description, phone, email, address, city, area, cover_url, plan_name, status)
WHERE NOT EXISTS (SELECT 1 FROM public.businesses b WHERE b.business_name = v.business_name);

-- Link business@offersnow.in to Sri Sai Mobiles if present
UPDATE public.businesses
SET owner_user_id = (SELECT id FROM public.profiles WHERE email = 'business@offersnow.in' LIMIT 1)
WHERE email = 'business@offersnow.in' AND owner_user_id IS NULL;

-- 3. Seed Live Offers
INSERT INTO public.offers (
  business_id, category_name, title, tag, badge, discount_text, offer_price, original_price,
  description, long_description, banner_image_url, city, location_text, phone, lat, lng, status, is_featured, terms
)
SELECT
  (SELECT id FROM public.businesses WHERE business_name = v.biz_name LIMIT 1),
  v.category_name, v.title, v.tag, v.badge, v.discount_text, v.offer_price, v.original_price,
  v.description, v.long_description, v.banner_image_url, v.city, v.location_text, v.phone, v.lat, v.lng, 'Approved', TRUE, v.terms::jsonb
FROM (VALUES
  ('Sri Sai Mobiles', 'Mobiles', 'Sri Sai Mobiles', 'Special Offer', '50% OFF', '50%', 499.00, 999.00, 'Upto 50% Off on All Mobiles', 'Get Flat 50% Off on All Mobiles for this weekend only. Exchange bonuses and zero down payment options available on latest flagship smartphones.', 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80', 'Hyderabad', 'Ameerpet, Hyderabad', '+91 98765 43210', 17.4375, 78.4482, '["Valid on selected mobile brands only","One redemption per customer per visit"]'),
  ('Trends Fashion & Boutique', 'Fashion', 'Trends Fashion', 'Mega Sale', 'Flat 40% OFF', '40%', 799.00, 1399.00, 'Flat 40% Off on Fashion & Apparel', 'Revamp your wardrobe with the grand season clearance. Flat 40% discount across men, women, and kids ethnic and western collections.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80', 'Hyderabad', 'Banjara Hills, Road No. 12, Hyderabad', '+91 91234 56789', 17.4156, 78.4350, '["Applies on fresh arrivals and selected collections","Show coupon code at counter before billing"]'),
  ('Fresh Supermart & Organics', 'Grocery', 'Fresh Supermart & Organics', 'Weekend Dhamaka', '30% OFF', '30%', 350.00, 500.00, 'Flat 30% Off on Groceries & Fruits', 'Premium organic fruits, farm-fresh vegetables, and monthly pantry essentials at 30% flat discount.', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80', 'Hyderabad', 'SR Nagar, Hyderabad', '+91 94401 23456', 17.4430, 78.4440, '["Minimum purchase of ₹500 required","Valid till stocks last"]'),
  ('The Royal Spice Restaurant', 'Dining', 'The Royal Spice Restaurant', 'Chef Special', 'BOGO', 'Buy 1 Get 1', 299.00, 598.00, 'Buy 1 Biryani Get 1 Free', 'Authentic Hyderabadi Dum Biryani and Tandoor delights. Order one special Biryani and receive another absolutely free with Offers NOW pass.', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', 'Hyderabad', 'Jubilee Hills, Hyderabad', '+91 98850 11223', 17.4320, 78.4070, '["Dine-in only","Valid all week except Sunday dinner rush"]')
) AS v(biz_name, category_name, title, tag, badge, discount_text, offer_price, original_price, description, long_description, banner_image_url, city, location_text, phone, lat, lng, terms)
WHERE NOT EXISTS (SELECT 1 FROM public.offers o WHERE o.title = v.title AND o.description = v.description);

-- 4. Seed Default Website Banner & CMS Content
INSERT INTO public.website_banners (title, subtitle, image_url, cta_text, cta_link, sort_order, is_active)
SELECT 'Grand Festival Mega Savings', 'Up to 50% OFF across verified neighborhood stores in your city', 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80', 'Explore Deals', '/offers', 1, TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.website_banners);

INSERT INTO public.website_content (key, title, content, is_visible) VALUES
  ('hero_section', 'Homepage Hero', '{"headline":"Exclusive Neighborhood Deals & Local Savings","subheadline":"Verified in-store offers across Hyderabad, Bengaluru, Mumbai & Delhi NCR."}'::jsonb, TRUE),
  ('footer_info', 'Footer Info', '{"description":"India''s premier hyperlocal savings network connecting smart consumers with verified neighborhood retailers, dining spots, and premium services.","citiesText":"Operating across Hyderabad, Bengaluru, Mumbai, Delhi NCR & Chennai"}'::jsonb, TRUE),
  ('contact_info', 'Contact Info', '{"phone":"+91 98765 43210","email":"support@offersnow.in"}'::jsonb, TRUE),
  ('about_us', 'About Offers NOW', '{"text":"Offers NOW connects smart shoppers with verified local businesses across India."}'::jsonb, TRUE),
  ('terms_conditions', 'Terms & Conditions', '{"text":"All in-store offers are subject to merchant availability and validity dates."}'::jsonb, TRUE)
ON CONFLICT (key) DO NOTHING;

-- 5. Seed Notifications & Reviews
INSERT INTO public.notifications (target_role, title, message)
SELECT 'all', 'Welcome to Offers NOW Live!', 'Explore verified local deals and place orders directly with neighborhood stores.'
WHERE NOT EXISTS (SELECT 1 FROM public.notifications);

INSERT INTO public.reviews (business_id, offer_id, author_name, rating, comment, status)
SELECT
  (SELECT id FROM public.businesses LIMIT 1),
  (SELECT id FROM public.offers LIMIT 1),
  'Ramesh Kumar', 5, 'Instant discount at billing! Very smooth experience.', 'Approved'
WHERE NOT EXISTS (SELECT 1 FROM public.reviews);

-- 6. Seed Initial Audit Logs + Ensure Realtime on audit_logs
INSERT INTO public.audit_logs (actor_email, action, entity_type, details)
SELECT 'admin@offersnow.in', 'SYSTEM_INITIALIZED', 'platform', '{"note":"Initial catalog, businesses, franchises, and CMS seeded"}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.audit_logs);

INSERT INTO public.audit_logs (actor_email, action, entity_type, details)
SELECT 'admin@offersnow.in', 'MERCHANTS_VERIFIED', 'businesses', '{"count":4,"city":"Hyderabad"}'::jsonb
WHERE (SELECT COUNT(*) FROM public.audit_logs) < 2;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.website_content;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.subscription_plans;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
