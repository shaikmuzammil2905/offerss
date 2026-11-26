import React, { useState } from 'react';
import Header from '../components/Header';
import DashboardShell from '../components/DashboardShell';
import CloudinaryUploadField from '../components/CloudinaryUploadField';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Store,
  Briefcase,
  Tag,
  ShoppingBag,
  FolderKanban,
  Crown,
  CreditCard,
  Star,
  Bell,
  Globe,
  BarChart3,
  Settings,
  LifeBuoy,
  History,
  CheckCircle2,
  XCircle,
  Trash2,
  Edit3,
  Download,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const {
    customers,
    businesses,
    franchises,
    allOffers,
    orders,
    categories,
    banners,
    websiteContent,
    subscriptionPlans,
    reviews,
    notifications,
    supportTickets,
    auditLogs,
    platformSettings,
    updateOrderStatus,
    createBusiness,
    updateBusiness,
    deleteBusiness,
    createFranchise,
    updateFranchise,
    deleteFranchise,
    updateUserProfile,
    createOffer,
    updateOffer,
    deleteOffer,
    saveCategory,
    deleteCategory,
    saveBanner,
    deleteBanner,
    saveWebsiteContent,
    saveSubscriptionPlan,
    deleteSubscriptionPlan,
    moderateReview,
    savePlatformSetting,
    sendNotification,
    updateSupportTicket,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderAreaFilter, setOrderAreaFilter] = useState('All');

  // Edit IDs
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [editingBizId, setEditingBizId] = useState(null);
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [editingFrcId, setEditingFrcId] = useState(null);
  const [editingPlanId, setEditingPlanId] = useState(null);

  // Forms state
  const [offerForm, setOfferForm] = useState({
    title: '',
    category_name: 'Mobiles',
    discount_text: '30% OFF',
    offer_price: '499',
    description: '',
    long_description: '',
    city: 'Hyderabad',
    location_text: '',
    phone: '',
    banner_image_url: '',
    banner_public_id: '',
    status: 'Approved',
  });

  const [bizForm, setBizForm] = useState({
    business_name: '',
    owner_name: '',
    category_name: 'Mobiles',
    city: 'Hyderabad',
    phone: '',
    email: '',
    address: '',
    logo_url: '',
    logo_public_id: '',
    cover_url: '',
    cover_public_id: '',
    status: 'Verified',
  });

  const [catForm, setCatForm] = useState({ name: '', slug: '', image_url: '', image_public_id: '', sort_order: 1, is_active: true });
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', image_url: '', image_public_id: '', cta_text: 'Explore Deals', cta_link: '/offers', sort_order: 1, is_active: true });
  const [frcForm, setFrcForm] = useState({ zone_name: '', city: 'Hyderabad', operator_name: '', phone: '', email: '', commission_rate: 30, status: 'Active' });
  const [planForm, setPlanForm] = useState({ name: '', slug: '', price: 9, billing_cycle: 'monthly', description: '', is_popular: false, is_active: true });
  const [notifForm, setNotifForm] = useState({ title: '', message: '', targetRole: 'all' });

  // Website Content CMS State (directly updates HomePage & Footer)
  const [heroCms, setHeroCms] = useState({
    headline: websiteContent?.hero_section?.content?.headline || 'Exclusive Neighborhood Deals & Local Savings',
    subheadline: websiteContent?.hero_section?.content?.subheadline || 'Verified in-store offers across Hyderabad, Bengaluru, Mumbai & Delhi NCR.',
    isVisible: websiteContent?.hero_section?.is_visible ?? true,
  });
  const [footerCms, setFooterCms] = useState({
    description: websiteContent?.footer_info?.content?.description || "India's premier hyperlocal savings network connecting smart consumers with verified neighborhood retailers, dining spots, and premium services.",
    citiesText: websiteContent?.footer_info?.content?.citiesText || 'Operating across Hyderabad, Bengaluru, Mumbai, Delhi NCR & Chennai',
    supportPhone: websiteContent?.contact_info?.content?.phone || '+91 98765 43210',
    supportEmail: websiteContent?.contact_info?.content?.email || 'support@offersnow.in',
  });
  const [aboutCms, setAboutCms] = useState(websiteContent?.about_us?.content?.text || 'Offers NOW connects smart shoppers with verified local businesses.');
  const [termsCms, setTermsCms] = useState(websiteContent?.terms_conditions?.content?.text || 'All in-store offers are subject to merchant availability and validity dates.');

  const [limitVal, setLimitVal] = useState(platformSettings?.monthly_offer_limit?.limit ?? 1);
  const [enforceLimit, setEnforceLimit] = useState(platformSettings?.monthly_offer_limit?.enforce ?? true);
  const [commRate, setCommRate] = useState(platformSettings?.franchise_commission_default?.rate ?? 30);

  const pendingOffersCount = allOffers.filter((o) => o.status === 'Pending').length;
  const activeOffersCount = allOffers.filter((o) => o.status === 'Approved').length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysOrders = orders.filter((o) => o.created_at?.startsWith(todayStr)).length;
  const completedOrders = orders.filter((o) => o.order_status === 'Completed').length;
  const cancelledOrders = orders.filter((o) => o.order_status === 'Cancelled').length;
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cms', label: 'Website Content & Banners', icon: Globe },
    { id: 'offers', label: 'Offers Management', icon: Tag, badge: pendingOffersCount },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'businesses', label: 'Businesses', icon: Store, badge: businesses.filter((b) => b.status === 'Pending').length },
    { id: 'orders', label: 'Order Management', icon: ShoppingBag, badge: orders.length },
    { id: 'franchises', label: 'Area Franchises', icon: Briefcase },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'subscriptions', label: 'Subscriptions', icon: Crown },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings & Rules', icon: Settings },
    { id: 'support', label: 'Support Tickets', icon: LifeBuoy, badge: supportTickets.filter((t) => t.status === 'Open').length },
    { id: 'audit', label: 'Audit Logs', icon: History },
  ];

  const orderAreas = ['All', ...Array.from(new Set(orders.map((o) => o.franchises?.city || o.businesses?.city).filter(Boolean)))];

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'All' || o.order_status === orderStatusFilter;
    const orderCity = o.franchises?.city || o.businesses?.city || '';
    const matchesArea = orderAreaFilter === 'All' || orderCity === orderAreaFilter;
    const q = orderSearch.toLowerCase();
    const matchesQuery =
      !q ||
      o.order_number?.toLowerCase().includes(q) ||
      o.customer_name?.toLowerCase().includes(q) ||
      o.customer_email?.toLowerCase().includes(q) ||
      o.business_name?.toLowerCase().includes(q) ||
      o.franchises?.zone_name?.toLowerCase().includes(q) ||
      o.offer_title?.toLowerCase().includes(q);
    return matchesStatus && matchesArea && matchesQuery;
  });

  const exportOrdersCsv = () => {
    const header = ['OrderNumber', 'Customer', 'Business', 'Offer', 'Qty', 'Total', 'Payment', 'Status', 'CreatedAt'];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      o.customer_name,
      o.business_name,
      o.offer_title,
      o.quantity,
      o.total_amount,
      o.payment_status,
      o.order_status,
      o.created_at,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offers-now-orders-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <Header title="Master Super Admin" showBack={false} showNotifications={true} />
      <DashboardShell
        title="System Command Hub"
        roleLabel="Master Super Admin"
        accentColor="#ef4444"
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'linear-gradient(135deg, #2a0c0c 0%, #141418 100%)', border: '1.5px solid #ef4444', borderRadius: '18px', padding: '18px 20px' }}>
              <div style={{ fontSize: '11px', color: '#fca5a5', fontWeight: 800, textTransform: 'uppercase' }}>
                Platform Control Center • Live Supabase & Website Sync
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 950, color: '#fff', marginTop: '4px' }}>
                Offers NOW Master Overview
              </h2>
              <p style={{ fontSize: '12px', color: '#ccc', marginTop: '4px' }}>
                Every edit, upload, approval, or deletion here updates the public website immediately.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '12px' }}>
              {[
                { label: 'Total Users', val: customers.length, color: '#ffd700' },
                { label: 'Total Businesses', val: businesses.length, color: '#22c55e' },
                { label: 'Area Franchises', val: franchises.length, color: '#3b82f6' },
                { label: 'Total Offers', val: allOffers.length, color: '#ffd700' },
                { label: 'Active Offers', val: activeOffersCount, color: '#22c55e' },
                { label: 'Pending Offers', val: pendingOffersCount, color: '#f59e0b' },
                { label: 'Total Orders', val: orders.length, color: '#ef4444' },
                { label: "Today's Orders", val: todaysOrders, color: '#3b82f6' },
                { label: 'Completed Orders', val: completedOrders, color: '#22c55e' },
                { label: 'Cancelled Orders', val: cancelledOrders, color: '#ef4444' },
                { label: 'Live Banners', val: banners.filter((b) => b.is_active).length, color: '#ffd700' },
                { label: 'Platform Revenue', val: `₹${totalRevenue.toFixed(0)}`, color: '#ffd700' },
              ].map((m) => (
                <div key={m.label} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#8e8e93', fontWeight: 700 }}>{m.label}</div>
                  <div style={{ fontSize: '22px', fontWeight: 950, color: m.color, marginTop: '4px' }}>{m.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== WEBSITE CONTENT & BANNERS CMS ==================== */}
        {activeTab === 'cms' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saveBanner(bannerForm, editingBannerId);
                  setBannerForm({ title: '', subtitle: '', image_url: '', image_public_id: '', cta_text: 'Explore Deals', cta_link: '/offers', sort_order: 1, is_active: true });
                  setEditingBannerId(null);
                  showToast(editingBannerId ? 'Banner updated on live website!' : 'Banner published to live website!');
                } catch (err) {
                  showToast(err.message || 'Failed to save banner', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>
                  {editingBannerId ? 'Edit Homepage Banner' : 'Add Homepage Banner (Live Sync)'}
                </h3>
                {editingBannerId && (
                  <button type="button" onClick={() => { setEditingBannerId(null); setBannerForm({ title: '', subtitle: '', image_url: '', image_public_id: '', cta_text: 'Explore Deals', cta_link: '/offers', sort_order: 1, is_active: true }); }} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '12px' }}>Cancel Edit</button>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} required />
                <input className="form-input" placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} />
                <input className="form-input" placeholder="CTA Text (e.g. Explore Deals)" value={bannerForm.cta_text} onChange={(e) => setBannerForm({ ...bannerForm, cta_text: e.target.value })} />
                <input className="form-input" placeholder="CTA Link (e.g. /offers)" value={bannerForm.cta_link} onChange={(e) => setBannerForm({ ...bannerForm, cta_link: e.target.value })} />
                <input type="number" className="form-input" placeholder="Sort Order" value={bannerForm.sort_order} onChange={(e) => setBannerForm({ ...bannerForm, sort_order: Number(e.target.value) })} />
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                  <input type="checkbox" checked={bannerForm.is_active} onChange={(e) => setBannerForm({ ...bannerForm, is_active: e.target.checked })} /> Active on Website
                </label>
              </div>
              <CloudinaryUploadField label="Banner Image (Cloudinary)" value={bannerForm.image_url} folder="offers-now/banners" onUploaded={({ url, publicId }) => setBannerForm({ ...bannerForm, image_url: url, image_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>
                {editingBannerId ? 'Update Banner' : 'Publish Banner'}
              </button>
            </form>

            {banners.map((b) => (
              <div key={b.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img src={b.image_url} alt={b.title} style={{ width: '64px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>{b.title} <span style={{ color: b.is_active ? '#22c55e' : '#888', fontSize: '11px' }}>({b.is_active ? 'Live' : 'Hidden'})</span></div>
                    <div style={{ fontSize: '11px', color: '#8e8e93' }}>{b.subtitle} • Order: {b.sort_order}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => {
                      setEditingBannerId(b.id);
                      setBannerForm({ title: b.title, subtitle: b.subtitle || '', image_url: b.image_url, image_public_id: b.image_public_id || '', cta_text: b.cta_text || 'Explore Deals', cta_link: b.cta_link || '/offers', sort_order: b.sort_order || 1, is_active: b.is_active });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => deleteBanner(b.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}

            {/* Homepage Hero, Footer, Contact, About & Terms CMS */}
            <div style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Live Website Sections (Hero, Footer, Contact, About, Terms)</h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Homepage Hero Headline" value={heroCms.headline} onChange={(e) => setHeroCms({ ...heroCms, headline: e.target.value })} />
                <input className="form-input" placeholder="Homepage Hero Subheadline" value={heroCms.subheadline} onChange={(e) => setHeroCms({ ...heroCms, subheadline: e.target.value })} />
                <input className="form-input" placeholder="Support Phone" value={footerCms.supportPhone} onChange={(e) => setFooterCms({ ...footerCms, supportPhone: e.target.value })} />
                <input className="form-input" placeholder="Support Email" value={footerCms.supportEmail} onChange={(e) => setFooterCms({ ...footerCms, supportEmail: e.target.value })} />
              </div>

              <input className="form-input" placeholder="Footer Operating Cities Line" value={footerCms.citiesText} onChange={(e) => setFooterCms({ ...footerCms, citiesText: e.target.value })} />
              <textarea className="form-input" rows={2} placeholder="Footer Brand Description" value={footerCms.description} onChange={(e) => setFooterCms({ ...footerCms, description: e.target.value })} />
              <textarea className="form-input" rows={2} placeholder="About Us Content" value={aboutCms} onChange={(e) => setAboutCms(e.target.value)} />
              <textarea className="form-input" rows={2} placeholder="Terms & Conditions" value={termsCms} onChange={(e) => setTermsCms(e.target.value)} />

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                <input type="checkbox" checked={heroCms.isVisible} onChange={(e) => setHeroCms({ ...heroCms, isVisible: e.target.checked })} /> Show Hero Announcement Strip on Homepage
              </label>

              <button
                onClick={async () => {
                  try {
                    await Promise.all([
                      saveWebsiteContent('hero_section', 'Homepage Hero', { headline: heroCms.headline, subheadline: heroCms.subheadline }, heroCms.isVisible),
                      saveWebsiteContent('footer_info', 'Footer Info', { description: footerCms.description, citiesText: footerCms.citiesText }, true),
                      saveWebsiteContent('contact_info', 'Contact Info', { phone: footerCms.supportPhone, email: footerCms.supportEmail }, true),
                      saveWebsiteContent('about_us', 'About Offers NOW', { text: aboutCms }, true),
                      saveWebsiteContent('terms_conditions', 'Terms & Conditions', { text: termsCms }, true),
                    ]);
                    showToast('All website CMS sections updated live!');
                  } catch (err) {
                    showToast(err.message || 'Failed to update CMS', 'error');
                  }
                }}
                className="gold-glow-button"
                style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: '16px', cursor: 'pointer' }}
              >
                Save & Sync All Website Content
              </button>
            </div>
          </div>
        )}

        {/* ==================== OFFERS MANAGEMENT (ADD / EDIT / UPLOAD / DELETE) ==================== */}
        {activeTab === 'offers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const payload = {
                    title: offerForm.title,
                    category_name: offerForm.category_name,
                    discount_text: offerForm.discount_text,
                    badge: offerForm.discount_text,
                    offer_price: Number(offerForm.offer_price) || 0,
                    description: offerForm.description,
                    long_description: offerForm.long_description || offerForm.description,
                    city: offerForm.city || 'Hyderabad',
                    location_text: offerForm.location_text || offerForm.city,
                    phone: offerForm.phone,
                    banner_image_url: offerForm.banner_image_url,
                    banner_public_id: offerForm.banner_public_id,
                    status: offerForm.status,
                  };
                  if (editingOfferId) {
                    await updateOffer(editingOfferId, payload);
                    showToast('Offer updated on main website!');
                  } else {
                    await createOffer(payload);
                    showToast('Offer published live!');
                  }
                  setEditingOfferId(null);
                  setOfferForm({ title: '', category_name: 'Mobiles', discount_text: '30% OFF', offer_price: '499', description: '', long_description: '', city: 'Hyderabad', location_text: '', phone: '', banner_image_url: '', banner_public_id: '', status: 'Approved' });
                } catch (err) {
                  showToast(err.message || 'Failed to save offer', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>
                  {editingOfferId ? 'Edit Offer' : 'Add & Publish Offer Directly'}
                </h3>
                {editingOfferId && (
                  <button type="button" onClick={() => setEditingOfferId(null)} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '12px' }}>Cancel Edit</button>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Offer / Store Title" value={offerForm.title} onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })} required />
                <select className="form-input" value={offerForm.category_name} onChange={(e) => setOfferForm({ ...offerForm, category_name: e.target.value })}>
                  {(categories.length ? categories : [{ name: 'Mobiles' }, { name: 'Fashion' }, { name: 'Grocery' }, { name: 'Dining' }]).map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <input className="form-input" placeholder="Discount (e.g. 50% OFF)" value={offerForm.discount_text} onChange={(e) => setOfferForm({ ...offerForm, discount_text: e.target.value })} required />
                <input type="number" className="form-input" placeholder="Offer Price (₹)" value={offerForm.offer_price} onChange={(e) => setOfferForm({ ...offerForm, offer_price: e.target.value })} />
                <input className="form-input" placeholder="City" value={offerForm.city} onChange={(e) => setOfferForm({ ...offerForm, city: e.target.value })} />
                <input className="form-input" placeholder="Phone" value={offerForm.phone} onChange={(e) => setOfferForm({ ...offerForm, phone: e.target.value })} />
              </div>
              <input className="form-input" placeholder="Short Headline" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} required />
              <textarea className="form-input" rows={2} placeholder="Full Description" value={offerForm.long_description} onChange={(e) => setOfferForm({ ...offerForm, long_description: e.target.value })} />
              <CloudinaryUploadField label="Offer Banner Image (Cloudinary)" value={offerForm.banner_image_url} folder="offers-now/offers" onUploaded={({ url, publicId }) => setOfferForm({ ...offerForm, banner_image_url: url, banner_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '18px', cursor: 'pointer' }}>
                {editingOfferId ? 'Update Offer' : 'Publish Live Offer'}
              </button>
            </form>

            {allOffers.map((o) => (
              <div key={o.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {o.bannerImage && <img src={o.bannerImage} alt={o.title} style={{ width: '50px', height: '38px', borderRadius: '6px', objectFit: 'cover' }} />}
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{o.title} ({o.discount})</div>
                    <div style={{ fontSize: '12px', color: '#8e8e93' }}>{o.category} • {o.city} • Status: <strong style={{ color: o.status === 'Approved' ? '#22c55e' : '#f59e0b' }}>{o.status}</strong></div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => {
                      setEditingOfferId(o.id);
                      setOfferForm({
                        title: o.title,
                        category_name: o.category || 'Mobiles',
                        discount_text: o.discount || '30%',
                        offer_price: String(o.offer_price || 0),
                        description: o.description || '',
                        long_description: o.longDescription || '',
                        city: o.city || 'Hyderabad',
                        location_text: o.location || '',
                        phone: o.phone || '',
                        banner_image_url: o.banner_image_url || '',
                        banner_public_id: o.banner_public_id || '',
                        status: o.status || 'Approved',
                      });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => updateOffer(o.id, { status: 'Approved' })} style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>
                    <CheckCircle2 size={13} /> Approve
                  </button>
                  <button onClick={() => updateOffer(o.id, { status: 'Rejected' })} style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>
                    <XCircle size={13} /> Reject
                  </button>
                  <button onClick={() => deleteOffer(o.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== CATEGORIES MANAGEMENT ==================== */}
        {activeTab === 'categories' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saveCategory({ ...catForm, slug: catForm.slug || catForm.name.toLowerCase().replace(/\s+/g, '-') }, editingCatId);
                  setCatForm({ name: '', slug: '', image_url: '', image_public_id: '', sort_order: 1, is_active: true });
                  setEditingCatId(null);
                  showToast('Category saved & synced to public website!');
                } catch (err) {
                  showToast(err.message || 'Failed to save category', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>{editingCatId ? 'Edit Category' : 'Add Category'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
                <input className="form-input" placeholder="Slug (optional)" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
                <input type="number" className="form-input" placeholder="Sort Order" value={catForm.sort_order} onChange={(e) => setCatForm({ ...catForm, sort_order: Number(e.target.value) })} />
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                  <input type="checkbox" checked={catForm.is_active} onChange={(e) => setCatForm({ ...catForm, is_active: e.target.checked })} /> Active
                </label>
              </div>
              <CloudinaryUploadField label="Category Image (Cloudinary)" value={catForm.image_url} folder="offers-now/categories" onUploaded={({ url, publicId }) => setCatForm({ ...catForm, image_url: url, image_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>
                {editingCatId ? 'Update Category' : 'Save Category'}
              </button>
            </form>

            {categories.map((c) => (
              <div key={c.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {c.image_url && <img src={c.image_url} alt={c.name} style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} />}
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{c.name} ({c.slug}) • Order {c.sort_order}</span>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => {
                      setEditingCatId(c.id);
                      setCatForm({ name: c.name, slug: c.slug, image_url: c.image_url || '', image_public_id: c.image_public_id || '', sort_order: c.sort_order || 1, is_active: c.is_active });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => deleteCategory(c.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== BUSINESSES MANAGEMENT ==================== */}
        {activeTab === 'businesses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  if (editingBizId) {
                    await updateBusiness(editingBizId, bizForm);
                    showToast('Business updated!');
                  } else {
                    await createBusiness(bizForm);
                    showToast('Business added!');
                  }
                  setEditingBizId(null);
                  setBizForm({ business_name: '', owner_name: '', category_name: 'Mobiles', city: 'Hyderabad', phone: '', email: '', address: '', logo_url: '', logo_public_id: '', cover_url: '', cover_public_id: '', status: 'Verified' });
                } catch (err) {
                  showToast(err.message || 'Failed to save business', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>{editingBizId ? 'Edit Business' : 'Add Business'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Business Name" value={bizForm.business_name} onChange={(e) => setBizForm({ ...bizForm, business_name: e.target.value })} required />
                <input className="form-input" placeholder="Owner Name" value={bizForm.owner_name} onChange={(e) => setBizForm({ ...bizForm, owner_name: e.target.value })} />
                <input className="form-input" placeholder="Category" value={bizForm.category_name} onChange={(e) => setBizForm({ ...bizForm, category_name: e.target.value })} />
                <input className="form-input" placeholder="City" value={bizForm.city} onChange={(e) => setBizForm({ ...bizForm, city: e.target.value })} />
                <input className="form-input" placeholder="Phone" value={bizForm.phone} onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })} />
                <input className="form-input" placeholder="Email" value={bizForm.email} onChange={(e) => setBizForm({ ...bizForm, email: e.target.value })} />
              </div>
              <input className="form-input" placeholder="Address" value={bizForm.address} onChange={(e) => setBizForm({ ...bizForm, address: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <CloudinaryUploadField label="Logo" value={bizForm.logo_url} folder="offers-now/logos" onUploaded={({ url, publicId }) => setBizForm({ ...bizForm, logo_url: url, logo_public_id: publicId })} />
                <CloudinaryUploadField label="Cover Image" value={bizForm.cover_url} folder="offers-now/covers" onUploaded={({ url, publicId }) => setBizForm({ ...bizForm, cover_url: url, cover_public_id: publicId })} />
              </div>
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>
                {editingBizId ? 'Update Business' : 'Add Business'}
              </button>
            </form>

            {businesses.map((b) => (
              <div key={b.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{b.business_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{b.owner_name} • {b.category_name} • {b.city} • <strong>{b.status}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => {
                      setEditingBizId(b.id);
                      setBizForm({ business_name: b.business_name, owner_name: b.owner_name || '', category_name: b.category_name || 'Mobiles', city: b.city || 'Hyderabad', phone: b.phone || '', email: b.email || '', address: b.address || '', logo_url: b.logo_url || '', logo_public_id: b.logo_public_id || '', cover_url: b.cover_url || '', cover_public_id: b.cover_public_id || '', status: b.status });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => updateBusiness(b.id, { status: 'Verified' })} style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Verify</button>
                  <button onClick={() => updateBusiness(b.id, { status: 'Suspended' })} style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Suspend</button>
                  <button onClick={() => deleteBusiness(b.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== ORDERS MANAGEMENT ==================== */}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>All Platform Orders ({filteredOrders.length})</h2>
              <button onClick={exportOrdersCsv} style={{ background: '#1f1f26', border: '1px solid rgba(255,215,0,0.35)', color: '#ffd700', padding: '7px 14px', borderRadius: '12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Download size={14} /> Export CSV
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input className="form-input" style={{ flex: 1, minWidth: '200px' }} placeholder="Search order ID, customer, area, business..." value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />
              <select className="form-input" style={{ width: 'auto' }} value={orderAreaFilter} onChange={(e) => setOrderAreaFilter(e.target.value)}>
                {orderAreas.map((area) => (
                  <option key={area} value={area}>{area === 'All' ? 'All Areas' : area}</option>
                ))}
              </select>
              <select className="form-input" style={{ width: 'auto' }} value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
                {['All', 'New Order', 'Accepted', 'Processing', 'Ready', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '14px', padding: '24px', textAlign: 'center', color: '#8e8e93' }}>No orders match your filter.</div>
            ) : (
              filteredOrders.map((ord) => (
                <div key={ord.id} style={{ background: '#141418', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 900 }}>
                      {ord.order_number} • Payment: {ord.payment_status} • Area: {ord.franchises?.zone_name || ord.businesses?.area || ord.businesses?.city || 'Hyderabad'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                      User: {ord.customer_name} → {ord.business_name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#a0a0ab' }}>
                      {ord.offer_title} • Qty: {ord.quantity} • ₹{ord.total_amount}
                    </div>
                    <div style={{ fontSize: '11px', color: '#777', marginTop: '2px' }}>
                      {ord.customer_email || ''} {ord.customer_phone ? `• ${ord.customer_phone}` : ''} • {new Date(ord.created_at).toLocaleString()}
                    </div>
                  </div>
                  <select
                    className="form-input"
                    style={{ width: 'auto', padding: '7px 12px', fontSize: '12px' }}
                    value={ord.order_status}
                    onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                  >
                    {['New Order', 'Accepted', 'Processing', 'Ready', 'Completed', 'Cancelled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== FRANCHISES MANAGEMENT ==================== */}
        {activeTab === 'franchises' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const payload = { ...frcForm, commission_rate: Number(frcForm.commission_rate) || 30 };
                  if (editingFrcId) {
                    await updateFranchise(editingFrcId, payload);
                    showToast('Franchise updated!');
                  } else {
                    await createFranchise(payload);
                    showToast('Area Franchise created!');
                  }
                  setEditingFrcId(null);
                  setFrcForm({ zone_name: '', city: 'Hyderabad', operator_name: '', phone: '', email: '', commission_rate: 30, status: 'Active' });
                } catch (err) {
                  showToast(err.message || 'Failed to save franchise', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}
            >
              <input className="form-input" placeholder="Zone Name" value={frcForm.zone_name} onChange={(e) => setFrcForm({ ...frcForm, zone_name: e.target.value })} required />
              <input className="form-input" placeholder="City" value={frcForm.city} onChange={(e) => setFrcForm({ ...frcForm, city: e.target.value })} required />
              <input className="form-input" placeholder="Operator Name" value={frcForm.operator_name} onChange={(e) => setFrcForm({ ...frcForm, operator_name: e.target.value })} required />
              <input className="form-input" placeholder="Operator Email" value={frcForm.email} onChange={(e) => setFrcForm({ ...frcForm, email: e.target.value })} />
              <input className="form-input" placeholder="Phone" value={frcForm.phone} onChange={(e) => setFrcForm({ ...frcForm, phone: e.target.value })} />
              <input type="number" className="form-input" placeholder="Commission %" value={frcForm.commission_rate} onChange={(e) => setFrcForm({ ...frcForm, commission_rate: e.target.value })} />
              <button type="submit" className="gold-glow-button" style={{ gridColumn: 'span 2', padding: '9px', borderRadius: '16px', cursor: 'pointer' }}>
                {editingFrcId ? 'Update Area Franchise' : 'Add Area Franchise'}
              </button>
            </form>

            {franchises.map((f) => (
              <div key={f.id} style={{ background: '#141418', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{f.zone_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{f.operator_name} • {f.city} • {f.commission_rate}% • {f.status}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => {
                      setEditingFrcId(f.id);
                      setFrcForm({ zone_name: f.zone_name, city: f.city, operator_name: f.operator_name, phone: f.phone || '', email: f.email || '', commission_rate: f.commission_rate, status: f.status });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => updateFranchise(f.id, { status: f.status === 'Active' ? 'Suspended' : 'Active' })} style={{ background: '#1f1f26', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}>Toggle</button>
                  <button onClick={() => deleteFranchise(f.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== USERS MANAGEMENT ==================== */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Registered Users ({customers.length})</h2>
            {customers.map((c) => (
              <div key={c.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{c.full_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{c.email} • {c.city} • Role: {c.user_roles?.[0]?.role || 'user'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: c.status === 'Active' ? '#22c55e' : '#ef4444' }}>{c.status}</span>
                  <button
                    onClick={() => updateUserProfile(c.id, { status: c.status === 'Active' ? 'Suspended' : 'Active' })}
                    style={{ background: '#1f1f26', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}
                  >
                    {c.status === 'Active' ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== SUBSCRIPTION PLANS MANAGEMENT ==================== */}
        {activeTab === 'subscriptions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saveSubscriptionPlan({ ...planForm, price: Number(planForm.price), slug: planForm.slug || planForm.name.toLowerCase().replace(/\s+/g, '-') }, editingPlanId);
                  setEditingPlanId(null);
                  setPlanForm({ name: '', slug: '', price: 9, billing_cycle: 'monthly', description: '', is_popular: false, is_active: true });
                  showToast('Subscription plan synced to website!');
                } catch (err) {
                  showToast(err.message || 'Failed to save plan', 'error');
                }
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}
            >
              <input className="form-input" placeholder="Plan Name" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} required />
              <input className="form-input" placeholder="Slug" value={planForm.slug} onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value })} />
              <input type="number" className="form-input" placeholder="Price (₹)" value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} required />
              <select className="form-input" value={planForm.billing_cycle} onChange={(e) => setPlanForm({ ...planForm, billing_cycle: e.target.value })}>
                <option value="monthly">monthly</option>
                <option value="yearly">yearly</option>
              </select>
              <input className="form-input" style={{ gridColumn: 'span 2' }} placeholder="Description" value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} />
              <button type="submit" className="gold-glow-button" style={{ gridColumn: 'span 2', padding: '9px', borderRadius: '16px', cursor: 'pointer' }}>
                {editingPlanId ? 'Update Plan' : 'Save Plan'}
              </button>
            </form>

            {subscriptionPlans.map((p) => (
              <div key={p.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{p.name} — ₹{p.price} / {p.billing_cycle}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{p.description}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => {
                      setEditingPlanId(p.id);
                      setPlanForm({ name: p.name, slug: p.slug, price: p.price, billing_cycle: p.billing_cycle, description: p.description || '', is_popular: p.is_popular, is_active: p.is_active });
                    }}
                    style={{ background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => deleteSubscriptionPlan(p.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== REVIEWS MODERATION ==================== */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Reviews & Ratings ({reviews.length})</h2>
            {reviews.map((r) => (
              <div key={r.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{r.author_name} • {r.rating}★ ({r.status})</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{r.comment}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => moderateReview(r.id, 'Approved')} style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Approve</button>
                  <button onClick={() => moderateReview(r.id, 'Rejected')} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'notifications' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await sendNotification(notifForm);
              setNotifForm({ title: '', message: '', targetRole: 'all' });
              showToast('Notification broadcast sent!');
            }}
            style={{ background: '#141418', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Broadcast Notification ({notifications.length} sent)</h3>
            <input className="form-input" placeholder="Title" value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} required />
            <textarea className="form-input" rows={3} placeholder="Message" value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} required />
            <select className="form-input" value={notifForm.targetRole} onChange={(e) => setNotifForm({ ...notifForm, targetRole: e.target.value })}>
              <option value="all">All Roles</option>
              <option value="user">Users Only</option>
              <option value="business">Businesses Only</option>
              <option value="area_franchise">Area Franchises Only</option>
            </select>
            <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>Send Notification</button>
          </form>
        )}

        {activeTab === 'settings' && (
          <div style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Platform Business Rules</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#ffd700' }}>Monthly Offer Limit per Business</label>
                <input type="number" className="form-input" value={limitVal} onChange={(e) => setLimitVal(Number(e.target.value))} />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#ffd700' }}>Default Franchise Commission (%)</label>
                <input type="number" className="form-input" value={commRate} onChange={(e) => setCommRate(Number(e.target.value))} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
              <input type="checkbox" checked={enforceLimit} onChange={(e) => setEnforceLimit(e.target.checked)} />
              Enforce monthly offer limit in PostgreSQL trigger
            </label>
            <button
              onClick={async () => {
                await savePlatformSetting('monthly_offer_limit', { limit: limitVal, enforce: enforceLimit });
                await savePlatformSetting('franchise_commission_default', { rate: commRate });
                showToast('Platform rules saved!');
              }}
              className="gold-glow-button"
              style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}
            >
              Save Rules
            </button>
          </div>
        )}

        {activeTab === 'support' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Support Tickets ({supportTickets.length})</h2>
            {supportTickets.map((t) => (
              <div key={t.id} style={{ background: '#141418', borderRadius: '14px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: '#fff' }}>{t.subject}</strong>
                  <span style={{ color: '#ffd700', fontSize: '11px', fontWeight: 800 }}>{t.status}</span>
                </div>
                <p style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>{t.message}</p>
                <button
                  onClick={() => updateSupportTicket(t.id, { status: 'Resolved', admin_reply: 'Resolved by Master Admin team.' })}
                  style={{ marginTop: '8px', background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}
                >
                  Mark Resolved
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'audit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>System Audit Logs ({auditLogs.length})</h2>
            </div>
            {auditLogs.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '14px', padding: '24px', textAlign: 'center', color: '#8e8e93' }}>
                No audit logs recorded yet. Run <code>003_seed_past_data.sql</code> in Supabase or perform any admin action (approve offer, update banner, update order) to see live audit logs here.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.16)', borderRadius: '12px', padding: '12px 14px', fontSize: '12px', color: '#ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <strong style={{ color: '#ffd700' }}>{log.action}</strong> on <strong>{log.entity_type}</strong>
                    {log.actor_email ? ` by ${log.actor_email}` : ''}
                    {log.details && Object.keys(log.details).length > 0 && (
                      <div style={{ fontSize: '11px', color: '#8e8e93', marginTop: '3px' }}>
                        {JSON.stringify(log.details)}
                      </div>
                    )}
                  </div>
                  <span style={{ color: '#777', fontSize: '11px' }}>{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        )}

        {['payments', 'reports'].includes(activeTab) && (
          <div style={{ background: '#141418', borderRadius: '16px', padding: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', textTransform: 'capitalize', marginBottom: '10px' }}>{activeTab}</h2>
            <p style={{ fontSize: '13px', color: '#a0a0ab' }}>
              Total Orders: {orders.length} • Completed: {completedOrders} • Gross Volume: ₹{totalRevenue.toFixed(2)}
            </p>
          </div>
        )}
      </DashboardShell>
    </div>
  );
}
