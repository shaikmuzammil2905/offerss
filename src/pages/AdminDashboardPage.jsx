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
    createFranchise,
    updateFranchise,
    createOffer,
    updateOffer,
    deleteOffer,
    saveCategory,
    deleteCategory,
    saveBanner,
    deleteBanner,
    saveWebsiteContent,
    savePlatformSetting,
    sendNotification,
    updateSupportTicket,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Forms state
  const [newCategory, setNewCategory] = useState({ name: '', slug: '', image_url: '', image_public_id: '', sort_order: 1 });
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', image_url: '', image_public_id: '', cta_text: 'Explore Deals', cta_link: '/offers', sort_order: 1 });
  const [newFranchise, setNewFranchise] = useState({ zone_name: '', city: 'Hyderabad', operator_name: '', phone: '', email: '', commission_rate: 30 });
  const [newOffer, setNewOffer] = useState({ title: '', category_name: 'Mobiles', discount_text: '30% OFF', offer_price: '499', description: '', city: 'Hyderabad', banner_image_url: '', banner_public_id: '' });
  const [notifForm, setNotifForm] = useState({ title: '', message: '', targetRole: 'all' });
  const [cmsAbout, setCmsAbout] = useState(websiteContent?.about_us?.content?.text || 'Offers NOW connects smart shoppers with verified local businesses.');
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
    { id: 'orders', label: 'Order Management', icon: ShoppingBag, badge: orders.length },
    { id: 'offers', label: 'Offers', icon: Tag, badge: pendingOffersCount },
    { id: 'businesses', label: 'Businesses', icon: Store, badge: businesses.filter((b) => b.status === 'Pending').length },
    { id: 'franchises', label: 'Area Franchises', icon: Briefcase },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'cms', label: 'Website Content & Banners', icon: Globe },
    { id: 'subscriptions', label: 'Subscriptions', icon: Crown },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings & Rules', icon: Settings },
    { id: 'support', label: 'Support Tickets', icon: LifeBuoy, badge: supportTickets.filter((t) => t.status === 'Open').length },
    { id: 'audit', label: 'Audit Logs', icon: History },
  ];

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'All' || o.order_status === orderStatusFilter;
    const q = orderSearch.toLowerCase();
    const matchesQuery =
      !q ||
      o.order_number?.toLowerCase().includes(q) ||
      o.customer_name?.toLowerCase().includes(q) ||
      o.business_name?.toLowerCase().includes(q) ||
      o.offer_title?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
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
                Platform Control Center • Live Supabase Metrics
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 950, color: '#fff', marginTop: '4px' }}>
                Offers NOW Master Overview
              </h2>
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

        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>All Platform Orders ({filteredOrders.length})</h2>
              <button onClick={exportOrdersCsv} style={{ background: '#1f1f26', border: '1px solid rgba(255,215,0,0.35)', color: '#ffd700', padding: '7px 14px', borderRadius: '12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Download size={14} /> Export CSV
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input className="form-input" style={{ flex: 1, minWidth: '200px' }} placeholder="Search order ID, customer, business..." value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />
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
                    <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 900 }}>{ord.order_number} • {ord.payment_status}</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{ord.customer_name} → {ord.business_name}</div>
                    <div style={{ fontSize: '12px', color: '#a0a0ab' }}>{ord.offer_title} • Qty: {ord.quantity} • ₹{ord.total_amount}</div>
                    <div style={{ fontSize: '11px', color: '#777' }}>{ord.customer_email} {ord.customer_phone} • {new Date(ord.created_at).toLocaleString()}</div>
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

        {activeTab === 'offers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createOffer({ ...newOffer, offer_price: Number(newOffer.offer_price) || 0, badge: newOffer.discount_text, status: 'Approved' });
                setNewOffer({ ...newOffer, title: '', description: '', banner_image_url: '', banner_public_id: '' });
                showToast('Offer published live!');
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Add & Publish Offer Directly</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Offer / Store Title" value={newOffer.title} onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })} required />
                <input className="form-input" placeholder="Category (e.g. Mobiles)" value={newOffer.category_name} onChange={(e) => setNewOffer({ ...newOffer, category_name: e.target.value })} required />
                <input className="form-input" placeholder="Discount (e.g. 50% OFF)" value={newOffer.discount_text} onChange={(e) => setNewOffer({ ...newOffer, discount_text: e.target.value })} required />
                <input type="number" className="form-input" placeholder="Offer Price (₹)" value={newOffer.offer_price} onChange={(e) => setNewOffer({ ...newOffer, offer_price: e.target.value })} />
              </div>
              <input className="form-input" placeholder="Short Description" value={newOffer.description} onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })} required />
              <CloudinaryUploadField label="Offer Banner" value={newOffer.banner_image_url} folder="offers-now/offers" onUploaded={({ url, publicId }) => setNewOffer({ ...newOffer, banner_image_url: url, banner_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '18px', cursor: 'pointer' }}>Publish Live Offer</button>
            </form>

            {allOffers.map((o) => (
              <div key={o.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{o.title} ({o.discount})</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{o.category} • {o.city} • Status: <strong style={{ color: o.status === 'Approved' ? '#22c55e' : '#f59e0b' }}>{o.status}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => updateOffer(o.id, { status: 'Approved' })} style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>
                    <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> Approve
                  </button>
                  <button onClick={() => updateOffer(o.id, { status: 'Rejected' })} style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>
                    <XCircle size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> Reject
                  </button>
                  <button onClick={() => deleteOffer(o.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'businesses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Business Management ({businesses.length})</h2>
            {businesses.map((b) => (
              <div key={b.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{b.business_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{b.owner_name} • {b.category_name} • {b.city} • <strong>{b.status}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => updateBusiness(b.id, { status: 'Verified' })} style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Verify</button>
                  <button onClick={() => updateBusiness(b.id, { status: 'Suspended' })} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: 800 }}>Suspend</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'franchises' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createFranchise({ ...newFranchise, commission_rate: Number(newFranchise.commission_rate) || 30 });
                setNewFranchise({ zone_name: '', city: 'Hyderabad', operator_name: '', phone: '', email: '', commission_rate: 30 });
                showToast('Area Franchise created!');
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}
            >
              <input className="form-input" placeholder="Zone Name" value={newFranchise.zone_name} onChange={(e) => setNewFranchise({ ...newFranchise, zone_name: e.target.value })} required />
              <input className="form-input" placeholder="City" value={newFranchise.city} onChange={(e) => setNewFranchise({ ...newFranchise, city: e.target.value })} required />
              <input className="form-input" placeholder="Operator Name" value={newFranchise.operator_name} onChange={(e) => setNewFranchise({ ...newFranchise, operator_name: e.target.value })} required />
              <input className="form-input" placeholder="Operator Email" value={newFranchise.email} onChange={(e) => setNewFranchise({ ...newFranchise, email: e.target.value })} />
              <input className="form-input" placeholder="Phone" value={newFranchise.phone} onChange={(e) => setNewFranchise({ ...newFranchise, phone: e.target.value })} />
              <input type="number" className="form-input" placeholder="Commission %" value={newFranchise.commission_rate} onChange={(e) => setNewFranchise({ ...newFranchise, commission_rate: e.target.value })} />
              <button type="submit" className="gold-glow-button" style={{ gridColumn: 'span 2', padding: '9px', borderRadius: '16px', cursor: 'pointer' }}>Add Area Franchise</button>
            </form>

            {franchises.map((f) => (
              <div key={f.id} style={{ background: '#141418', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{f.zone_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{f.operator_name} • {f.city} • {f.commission_rate}% • {f.status}</div>
                </div>
                <button
                  onClick={() => updateFranchise(f.id, { status: f.status === 'Active' ? 'Suspended' : 'Active' })}
                  style={{ background: '#1f1f26', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}
                >
                  Toggle Status
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Registered Users ({customers.length})</h2>
            {customers.map((c) => (
              <div key={c.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{c.full_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{c.email} • {c.city} • Role: {c.user_roles?.[0]?.role || 'user'}</div>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: c.status === 'Active' ? '#22c55e' : '#ef4444' }}>{c.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'categories' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCategory({ ...newCategory, slug: newCategory.slug || newCategory.name.toLowerCase().replace(/\s+/g, '-') });
                setNewCategory({ name: '', slug: '', image_url: '', image_public_id: '', sort_order: 1 });
                showToast('Category saved! Synced to public website.');
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Add Category</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input className="form-input" placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} required />
                <input className="form-input" placeholder="Slug (optional)" value={newCategory.slug} onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })} />
              </div>
              <CloudinaryUploadField label="Category Image" value={newCategory.image_url} folder="offers-now/categories" onUploaded={({ url, publicId }) => setNewCategory({ ...newCategory, image_url: url, image_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>Save Category</button>
            </form>

            {categories.map((c) => (
              <div key={c.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{c.name} ({c.slug})</span>
                <button onClick={() => deleteCategory(c.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'cms' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveBanner(newBanner);
                setNewBanner({ title: '', subtitle: '', image_url: '', image_public_id: '', cta_text: 'Explore Deals', cta_link: '/offers', sort_order: 1 });
                showToast('Homepage banner published!');
              }}
              style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Add Homepage Banner (Live Sync)</h3>
              <input className="form-input" placeholder="Banner Title" value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} required />
              <input className="form-input" placeholder="Subtitle" value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} />
              <CloudinaryUploadField label="Banner Image" value={newBanner.image_url} folder="offers-now/banners" onUploaded={({ url, publicId }) => setNewBanner({ ...newBanner, image_url: url, image_public_id: publicId })} />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}>Publish Banner</button>
            </form>

            {banners.map((b) => (
              <div key={b.id} style={{ background: '#141418', borderRadius: '12px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img src={b.image_url} alt={b.title} style={{ width: '56px', height: '36px', borderRadius: '6px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>{b.title}</div>
                    <div style={{ fontSize: '11px', color: '#8e8e93' }}>{b.subtitle}</div>
                  </div>
                </div>
                <button onClick={() => deleteBanner(b.id)} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}><Trash2 size={14} /></button>
              </div>
            ))}

            <div style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>About Us & Footer CMS Content</h3>
              <textarea className="form-input" rows={3} value={cmsAbout} onChange={(e) => setCmsAbout(e.target.value)} />
              <button
                onClick={async () => {
                  await saveWebsiteContent('about_us', 'About Offers NOW', { text: cmsAbout });
                  showToast('Website content updated!');
                }}
                className="gold-glow-button"
                style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '16px', cursor: 'pointer' }}
              >
                Save CMS Content
              </button>
            </div>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>System Audit Logs ({auditLogs.length})</h2>
            {auditLogs.map((log) => (
              <div key={log.id} style={{ background: '#141418', borderRadius: '12px', padding: '10px 14px', fontSize: '12px', color: '#ccc', display: 'flex', justifyContent: 'space-between' }}>
                <span><strong style={{ color: '#ffd700' }}>{log.action}</strong> on {log.entity_type} by {log.actor_email}</span>
                <span style={{ color: '#777' }}>{new Date(log.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}

        {['subscriptions', 'payments', 'reviews', 'reports'].includes(activeTab) && (
          <div style={{ background: '#141418', borderRadius: '16px', padding: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', textTransform: 'capitalize', marginBottom: '10px' }}>{activeTab}</h2>
            <p style={{ fontSize: '13px', color: '#a0a0ab' }}>
              Active Subscription Plans: {subscriptionPlans.length} • Total Reviews: {reviews.length} • Total Orders: {orders.length} • Gross Volume: ₹{totalRevenue.toFixed(2)}
            </p>
          </div>
        )}
      </DashboardShell>
    </div>
  );
}
