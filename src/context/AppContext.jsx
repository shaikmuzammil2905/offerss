import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { OFFERS_DATA, CATEGORIES as DEFAULT_CATEGORIES } from '../data/mockData';

const AppContext = createContext();

export const ROLE_ROUTES = {
  user: '/user/dashboard',
  business: '/business/dashboard',
  area_franchise: '/franchise/dashboard',
  master_super_admin: '/admin/dashboard',
};

export const ROLE_LABELS = {
  user: 'User',
  business: 'Business',
  area_franchise: 'Area Franchise',
  master_super_admin: 'Master Super Admin',
};

export const AppProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'user' | 'business' | 'area_franchise' | 'master_super_admin'
  const [dbReady, setDbReady] = useState(true);

  const [selectedCity, setSelectedCity] = useState(() => localStorage.getItem('offers_now_city') || 'Hyderabad');
  const [searchQuery, setSearchQuery] = useState('');
  const [deviceFrame, setDeviceFrame] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Core Platform Data from Supabase
  const [offers, setOffers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [franchises, setFranchises] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [websiteContent, setWebsiteContent] = useState({});
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [savedOfferIds, setSavedOfferIds] = useState([]);
  const [platformSettings, setPlatformSettings] = useState({
    monthly_offer_limit: { limit: 1, enforce: true },
    franchise_commission_default: { rate: 30 },
  });

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    localStorage.setItem('offers_now_city', selectedCity);
  }, [selectedCity]);

  const mapOfferRow = (row) => {
    const isExpired = row.expiry_date && new Date(row.expiry_date) < new Date(new Date().toDateString());
    return {
      ...row,
      id: row.id,
      title: row.title,
      tag: row.tag || 'Special Offer',
      badge: row.badge || row.discount_text || '30% OFF',
      discount: row.discount_text || '30%',
      description: row.description,
      longDescription: row.long_description || row.description,
      category: row.category_name || 'Mobiles',
      distance: '1.0 km',
      validTill: row.expiry_date || '30 Nov 2026',
      phone: row.phone || '+91 98765 43210',
      location: row.location_text || `${row.city || 'Hyderabad'}`,
      bannerImage: row.banner_image_url || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80',
      terms: Array.isArray(row.terms) ? row.terms : ['Present offer in-store before billing'],
      status: isExpired && row.status === 'Approved' ? 'Expired' : row.status,
    };
  };

  const fetchPublicCatalog = useCallback(async () => {
    try {
      const [offersRes, catsRes, bizRes, bannersRes, contentRes, plansRes] = await Promise.all([
        supabase.from('offers').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('businesses').select('*').order('created_at', { ascending: false }),
        supabase.from('website_banners').select('*').order('sort_order', { ascending: true }),
        supabase.from('website_content').select('*'),
        supabase.from('subscription_plans').select('*').order('price', { ascending: true }),
      ]);

      if (offersRes.error?.code === '42P01' || offersRes.error?.message?.includes('does not exist')) {
        setDbReady(false);
        setOffers(OFFERS_DATA.map((o) => ({ ...o, status: 'Approved' })));
        setCategories(DEFAULT_CATEGORIES.filter((c) => c !== 'All').map((name, idx) => ({ id: name.toLowerCase(), name, slug: name.toLowerCase(), sort_order: idx + 1, is_active: true })));
        return;
      }

      setDbReady(true);
      setOffers((offersRes.data || []).map(mapOfferRow));
      setCategories(catsRes.data || []);
      setBusinesses(bizRes.data || []);
      setBanners(bannersRes.data || []);
      const contentMap = {};
      (contentRes.data || []).forEach((item) => {
        contentMap[item.key] = item;
      });
      setWebsiteContent(contentMap);
      setSubscriptionPlans(plansRes.data || []);
    } catch (err) {
      console.error('Catalog fetch error:', err);
    }
  }, []);

  const fetchUserScopedData = useCallback(async (uid, userRole) => {
    if (!uid) return;
    try {
      const [ordersRes, savedRes, notifRes, ticketsRes] = await Promise.all([
        supabase.from('orders').select('*, franchises(zone_name, city), businesses(city, area)').order('created_at', { ascending: false }),
        supabase.from('saved_offers').select('offer_id').eq('user_id', uid),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }),
        supabase.from('support_tickets').select('*').order('created_at', { ascending: false }),
      ]);

      if (!ordersRes.error) setOrders(ordersRes.data || []);
      if (!savedRes.error) setSavedOfferIds((savedRes.data || []).map((r) => r.offer_id));
      if (!notifRes.error) setNotifications(notifRes.data || []);
      if (!ticketsRes.error) setSupportTickets(ticketsRes.data || []);

      if (userRole === 'area_franchise' || userRole === 'master_super_admin') {
        const { data: frcData } = await supabase.from('franchises').select('*').order('created_at', { ascending: false });
        if (frcData) setFranchises(frcData);
      }

      if (userRole === 'master_super_admin') {
        const [custRes, revRes, auditRes, settingsRes] = await Promise.all([
          supabase.from('profiles').select('*, user_roles(role)').order('created_at', { ascending: false }),
          supabase.from('reviews').select('*').order('created_at', { ascending: false }),
          supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100),
          supabase.from('platform_settings').select('*'),
        ]);
        if (!custRes.error) setCustomers(custRes.data || []);
        if (!revRes.error) setReviews(revRes.data || []);
        if (!auditRes.error) setAuditLogs(auditRes.data || []);
        if (!settingsRes.error && settingsRes.data) {
          const sMap = {};
          settingsRes.data.forEach((s) => { sMap[s.key] = s.value; });
          setPlatformSettings((prev) => ({ ...prev, ...sMap }));
        }
      }
    } catch (err) {
      console.error('User scoped fetch error:', err);
    }
  }, []);

  const loadAuthenticatedProfile = useCallback(async (authSession) => {
    if (!authSession?.user) {
      setUser(null);
      setRole(null);
      setOrders([]);
      setSavedOfferIds([]);
      setAuthLoading(false);
      return;
    }

    const uid = authSession.user.id;
    const [{ data: profileData }, { data: rpcRole }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.rpc('get_my_role'),
    ]);

    let resolvedRole = rpcRole;
    if (!resolvedRole) {
      const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', uid).maybeSingle();
      resolvedRole = roleData?.role || 'user';
    }
    const resolvedProfile = profileData || {
      id: uid,
      full_name: authSession.user.user_metadata?.full_name || authSession.user.email?.split('@')[0] || 'Offers User',
      email: authSession.user.email,
      phone: authSession.user.user_metadata?.phone || '',
      city: authSession.user.user_metadata?.city || selectedCity,
      plan_name: 'Free Plan',
      plan_desc: 'With Ads',
    };

    setUser({
      ...resolvedProfile,
      name: resolvedProfile.full_name,
      role: resolvedRole,
      location: resolvedProfile.city,
    });
    setRole(resolvedRole);
    if (resolvedProfile.city) setSelectedCity(resolvedProfile.city);
    setAuthLoading(false);
    await fetchUserScopedData(uid, resolvedRole);
  }, [fetchUserScopedData, selectedCity]);

  useEffect(() => {
    fetchPublicCatalog();

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      loadAuthenticatedProfile(currentSession);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      loadAuthenticatedProfile(newSession);
    });

    // Realtime subscriptions for live synchronization
    const channel = supabase
      .channel('offers-now-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'businesses' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'website_banners' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'website_content' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subscription_plans' }, () => fetchPublicCatalog())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'audit_logs' }, (payload) => {
        if (payload.new) {
          setAuditLogs((prev) => (prev.some((l) => l.id === payload.new.id) ? prev : [payload.new, ...prev]));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        supabase.auth.getSession().then(({ data: { session: s } }) => {
          if (s?.user) {
            supabase.from('orders').select('*, franchises(zone_name, city), businesses(city, area)').order('created_at', { ascending: false }).then(({ data }) => {
              if (data) setOrders(data);
            });
          }
        });
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [fetchPublicCatalog, loadAuthenticatedProfile]);

  // --------------------------------------------------------------------------
  // AUTHENTICATION ACTIONS (STRICTLY VERIFIED VIA SUPABASE)
  // --------------------------------------------------------------------------
  const signInWithEmail = async (email, password, expectedRole = null) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;

    const uid = data.user.id;

    // 1. Verify profile exists and account is Active
    const { data: profileRow, error: profileErr } = await supabase
      .from('profiles')
      .select('id, status')
      .eq('id', uid)
      .maybeSingle();

    if (profileErr) {
      await supabase.auth.signOut();
      throw new Error(profileErr.message || 'Unable to verify account profile.');
    }
    if (!profileRow) {
      await supabase.auth.signOut();
      throw new Error('Account profile not found. Please contact Platform Administration.');
    }
    if (profileRow.status !== 'Active') {
      await supabase.auth.signOut();
      throw new Error(`Account is ${profileRow.status}. Please contact Platform Administration.`);
    }

    // 2. Verify assigned role via SECURITY DEFINER RPC (with direct table fallback)
    let actualRole = null;
    const { data: rpcRole, error: rpcErr } = await supabase.rpc('get_my_role');
    if (!rpcErr && rpcRole) {
      actualRole = rpcRole;
    } else {
      const { data: roleRow, error: roleErr } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', uid)
        .maybeSingle();

      if (roleErr && roleErr.code !== 'PGRST116') {
        await supabase.auth.signOut();
        throw new Error(roleErr.message || 'Unable to verify account role.');
      }
      actualRole = roleRow?.role || null;
    }

    if (!actualRole) {
      await supabase.auth.signOut();
      throw new Error('No role assigned to this account. Please contact Platform Administration.');
    }

    if (expectedRole && actualRole !== expectedRole) {
      await supabase.auth.signOut();
      throw new Error(`Access denied. This account is registered as "${ROLE_LABELS[actualRole] || actualRole}", not "${ROLE_LABELS[expectedRole] || expectedRole}".`);
    }

    await loadAuthenticatedProfile(data.session);
    return { user: data.user, role: actualRole };
  };

  const signUpWithEmail = async ({ name, email, password, phone, city, requestedRole = 'user' }) => {
    const safeRole = requestedRole === 'business' ? 'business' : 'user';
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          phone: phone?.trim() || '',
          city: city || selectedCity,
          requested_role: safeRole,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const sendPasswordReset = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRole(null);
    setSession(null);
    setOrders([]);
  };

  // --------------------------------------------------------------------------
  // AUDIT LOG HELPER
  // --------------------------------------------------------------------------
  const logAudit = async (action, entityType, entityId = null, details = {}) => {
    if (!session?.user) return;
    const { data, error } = await supabase
      .from('audit_logs')
      .insert({
        actor_id: session.user.id,
        actor_email: session.user.email,
        action,
        entity_type: entityType,
        entity_id: entityId ? String(entityId) : null,
        details,
      })
      .select()
      .single();
    if (!error && data) {
      setAuditLogs((prev) => (prev.some((l) => l.id === data.id) ? prev : [data, ...prev]));
    }
  };

  // --------------------------------------------------------------------------
  // ORDER PLACEMENT & MANAGEMENT (SYNCED ACROSS USER, BUSINESS, FRANCHISE, ADMIN)
  // --------------------------------------------------------------------------
  const placeOrder = async ({ offerId, quantity = 1, notes = '' }) => {
    if (!session?.user) {
      throw new Error('Please sign in to place an order.');
    }
    const idempotencyKey = `${session.user.id}-${offerId}-${Date.now()}`;
    const { data, error } = await supabase.rpc('place_order_with_history', {
      p_offer_id: offerId,
      p_quantity: quantity,
      p_notes: notes,
      p_idempotency_key: idempotencyKey,
    });
    if (error) throw error;
    setOrders((prev) => [data, ...prev]);
    showToast(`Order ${data.order_number} placed successfully!`);
    return data;
  };

  const updateOrderStatus = async (orderId, newStatus, note = '') => {
    const { data, error } = await supabase
      .from('orders')
      .update({ order_status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();
    if (error) throw error;
    await supabase.from('order_status_history').insert({
      order_id: orderId,
      status: newStatus,
      changed_by: session?.user?.id,
      note: note || `Status updated to ${newStatus}`,
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
    await logAudit('ORDER_STATUS_UPDATED', 'orders', orderId, { status: newStatus });
    showToast(`Order updated to ${newStatus}`);
    return data;
  };

  // --------------------------------------------------------------------------
  // SAVED OFFERS & PROFILE
  // --------------------------------------------------------------------------
  const toggleSaveOffer = async (offerId) => {
    if (!session?.user) {
      showToast('Please sign in to save offers', 'info');
      return;
    }
    const isSaved = savedOfferIds.includes(offerId);
    if (isSaved) {
      await supabase.from('saved_offers').delete().eq('user_id', session.user.id).eq('offer_id', offerId);
      setSavedOfferIds((prev) => prev.filter((id) => id !== offerId));
      showToast('Removed from saved offers', 'info');
    } else {
      await supabase.from('saved_offers').insert({ user_id: session.user.id, offer_id: offerId });
      setSavedOfferIds((prev) => [...prev, offerId]);
      showToast('Offer saved to your wishlist!');
    }
  };

  // --------------------------------------------------------------------------
  // CRUD HELPERS FOR ADMIN, BUSINESS & FRANCHISE
  // --------------------------------------------------------------------------
  const createOffer = async (offerPayload) => {
    const { data, error } = await supabase.from('offers').insert(offerPayload).select().single();
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('OFFER_CREATED', 'offers', data.id, { title: data.title, status: data.status });
    return data;
  };

  const updateOffer = async (id, patch) => {
    const { data, error } = await supabase.from('offers').update(patch).eq('id', id).select().single();
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('OFFER_UPDATED', 'offers', id, patch);
    return data;
  };

  const deleteOffer = async (id) => {
    const { error } = await supabase.from('offers').delete().eq('id', id);
    if (error) throw error;
    setOffers((prev) => prev.filter((o) => o.id !== id));
    await logAudit('OFFER_DELETED', 'offers', id);
  };

  const createBusiness = async (bizPayload) => {
    const { data, error } = await supabase.from('businesses').insert(bizPayload).select().single();
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('BUSINESS_CREATED', 'businesses', data.id, { name: data.business_name });
    return data;
  };

  const updateBusiness = async (id, patch) => {
    const { data, error } = await supabase.from('businesses').update(patch).eq('id', id).select().single();
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('BUSINESS_UPDATED', 'businesses', id, patch);
    return data;
  };

  const createFranchise = async (frcPayload) => {
    const { data, error } = await supabase.from('franchises').insert(frcPayload).select().single();
    if (error) throw error;
    setFranchises((prev) => [data, ...prev]);
    await logAudit('FRANCHISE_CREATED', 'franchises', data.id, { zone: data.zone_name });
    return data;
  };

  const updateFranchise = async (id, patch) => {
    const { data, error } = await supabase.from('franchises').update(patch).eq('id', id).select().single();
    if (error) throw error;
    setFranchises((prev) => prev.map((f) => (f.id === id ? data : f)));
    await logAudit('FRANCHISE_UPDATED', 'franchises', id, patch);
    return data;
  };

  const saveBanner = async (bannerPayload, id = null) => {
    const query = id
      ? supabase.from('website_banners').update(bannerPayload).eq('id', id).select().single()
      : supabase.from('website_banners').insert(bannerPayload).select().single();
    const { data, error } = await query;
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit(id ? 'BANNER_UPDATED' : 'BANNER_CREATED', 'website_banners', data.id);
    return data;
  };

  const deleteBanner = async (id) => {
    const { error } = await supabase.from('website_banners').delete().eq('id', id);
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('BANNER_DELETED', 'website_banners', id);
  };

  const saveCategory = async (catPayload, id = null) => {
    const query = id
      ? supabase.from('categories').update(catPayload).eq('id', id).select().single()
      : supabase.from('categories').insert(catPayload).select().single();
    const { data, error } = await query;
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit(id ? 'CATEGORY_UPDATED' : 'CATEGORY_CREATED', 'categories', data.id);
    return data;
  };

  const deleteCategory = async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('CATEGORY_DELETED', 'categories', id);
  };

  const saveWebsiteContent = async (key, title, content, isVisible = true) => {
    const { error } = await supabase.from('website_content').upsert({
      key,
      title,
      content,
      is_visible: isVisible,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('CMS_CONTENT_UPDATED', 'website_content', key);
  };

  const savePlatformSetting = async (key, value) => {
    const { error } = await supabase.from('platform_settings').upsert({
      key,
      value,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    setPlatformSettings((prev) => ({ ...prev, [key]: value }));
    await logAudit('PLATFORM_SETTING_UPDATED', 'platform_settings', key, value);
  };

  const createSupportTicket = async ({ subject, message }) => {
    const { data, error } = await supabase
      .from('support_tickets')
      .insert({ user_id: session?.user?.id, role: role || 'user', subject, message })
      .select()
      .single();
    if (error) throw error;
    setSupportTickets((prev) => [data, ...prev]);
    return data;
  };

  const updateSupportTicket = async (id, patch) => {
    const { data, error } = await supabase.from('support_tickets').update(patch).eq('id', id).select().single();
    if (error) throw error;
    setSupportTickets((prev) => prev.map((t) => (t.id === id ? data : t)));
    return data;
  };

  const sendNotification = async ({ title, message, targetRole = 'all', targetUserId = null }) => {
    const { data, error } = await supabase
      .from('notifications')
      .insert({ title, message, target_role: targetRole, target_user_id: targetUserId })
      .select()
      .single();
    if (error) throw error;
    setNotifications((prev) => [data, ...prev]);
    await logAudit('NOTIFICATION_SENT', 'notifications', data.id, { title, targetRole });
    return data;
  };

  const deleteBusiness = async (id) => {
    const { error } = await supabase.from('businesses').delete().eq('id', id);
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('BUSINESS_DELETED', 'businesses', id);
  };

  const deleteFranchise = async (id) => {
    const { error } = await supabase.from('franchises').delete().eq('id', id);
    if (error) throw error;
    setFranchises((prev) => prev.filter((f) => f.id !== id));
    await logAudit('FRANCHISE_DELETED', 'franchises', id);
  };

  const updateUserProfile = async (id, patch) => {
    const { data, error } = await supabase.from('profiles').update(patch).eq('id', id).select().single();
    if (error) throw error;
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
    await logAudit('USER_UPDATED', 'profiles', id, patch);
    return data;
  };

  const saveSubscriptionPlan = async (planPayload, id = null) => {
    const query = id
      ? supabase.from('subscription_plans').update(planPayload).eq('id', id).select().single()
      : supabase.from('subscription_plans').insert(planPayload).select().single();
    const { data, error } = await query;
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit(id ? 'PLAN_UPDATED' : 'PLAN_CREATED', 'subscription_plans', data.id);
    return data;
  };

  const deleteSubscriptionPlan = async (id) => {
    const { error } = await supabase.from('subscription_plans').delete().eq('id', id);
    if (error) throw error;
    await fetchPublicCatalog();
    await logAudit('PLAN_DELETED', 'subscription_plans', id);
  };

  const moderateReview = async (id, status) => {
    const { data, error } = await supabase.from('reviews').update({ status }).eq('id', id).select().single();
    if (error) throw error;
    setReviews((prev) => prev.map((r) => (r.id === id ? data : r)));
    await logAudit('REVIEW_MODERATED', 'reviews', id, { status });
    return data;
  };

  const publicOffers = offers.filter((o) => o.status === 'Approved');
  const merchants = businesses;

  return (
    <AppContext.Provider
      value={{
        session,
        authLoading,
        user,
        setUser,
        role,
        isAuthenticated: Boolean(session?.user),
        dbReady,
        selectedCity,
        setSelectedCity,
        searchQuery,
        setSearchQuery,
        deviceFrame,
        setDeviceFrame,
        toasts,
        showToast,
        removeToast,
        // Catalog & Entities
        offers: publicOffers,
        allOffers: offers,
        categories,
        businesses,
        merchants,
        franchises,
        orders,
        customers,
        banners,
        websiteContent,
        subscriptionPlans,
        reviews,
        notifications,
        supportTickets,
        auditLogs,
        savedOfferIds,
        platformSettings,
        // Auth
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        logout,
        // Actions
        refreshCatalog: fetchPublicCatalog,
        refreshUserData: () => fetchUserScopedData(session?.user?.id, role),
        placeOrder,
        updateOrderStatus,
        toggleSaveOffer,
        createOffer,
        updateOffer,
        deleteOffer,
        createBusiness,
        updateBusiness,
        deleteBusiness,
        createFranchise,
        updateFranchise,
        deleteFranchise,
        updateUserProfile,
        saveBanner,
        deleteBanner,
        saveCategory,
        deleteCategory,
        saveWebsiteContent,
        saveSubscriptionPlan,
        deleteSubscriptionPlan,
        moderateReview,
        savePlatformSetting,
        createSupportTicket,
        updateSupportTicket,
        sendNotification,
        logAudit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
