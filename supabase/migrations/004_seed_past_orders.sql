-- ============================================================================
-- 004_seed_past_orders.sql
-- Seeds past orders linked to users, businesses, offers, and area franchises
-- so Order Management, Business Orders, Franchise Orders & User Orders show data.
-- ============================================================================

INSERT INTO public.orders (
  order_number, user_id, business_id, franchise_id, offer_id,
  customer_name, customer_phone, customer_email,
  business_name, offer_title, quantity, total_amount,
  payment_status, order_status, notes, created_at
)
SELECT
  v.order_number,
  (SELECT id FROM public.profiles WHERE email = 'user@offersnow.in' LIMIT 1),
  b.id,
  b.franchise_id,
  o.id,
  v.customer_name, v.customer_phone, v.customer_email,
  b.business_name, o.description, v.quantity, v.total_amount,
  v.payment_status, v.order_status, v.notes, v.created_at
FROM (VALUES
  ('ORD-1001A1', 'Ramesh Kumar', '+91 98765 00112', 'user@offersnow.in', 'Sri Sai Mobiles', 1, 499.00, 'Paid', 'Completed', 'Picked up at Ameerpet store', NOW() - INTERVAL '3 days'),
  ('ORD-1002B2', 'Ramesh Kumar', '+91 98765 00112', 'user@offersnow.in', 'Trends Fashion & Boutique', 2, 1598.00, 'Paid', 'Ready', 'Evening pickup at Banjara Hills', NOW() - INTERVAL '1 day'),
  ('ORD-1003C3', 'Priya Sharma', '+91 98112 33445', 'priya.s@gmail.com', 'Fresh Supermart & Organics', 1, 350.00, 'Pending', 'Accepted', 'Organic fruit basket', NOW() - INTERVAL '6 hours'),
  ('ORD-1004D4', 'Venkatesh Rao', '+91 94401 99887', 'venkat.rao@yahoo.com', 'The Royal Spice Restaurant', 2, 598.00, 'Paid', 'New Order', 'Dine-in table reservation', NOW() - INTERVAL '1 hour')
) AS v(order_number, customer_name, customer_phone, customer_email, biz_name, quantity, total_amount, payment_status, order_status, notes, created_at)
JOIN public.businesses b ON b.business_name = v.biz_name
JOIN public.offers o ON o.business_id = b.id
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO public.audit_logs (actor_email, action, entity_type, details)
SELECT 'admin@offersnow.in', 'PAST_ORDERS_SYNCED', 'orders', '{"count":4,"areas":["Hyderabad Central & West"]}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.audit_logs WHERE action = 'PAST_ORDERS_SYNCED');
