import React, { useState } from 'react';
import Header from '../components/Header';
import DashboardShell from '../components/DashboardShell';
import CloudinaryUploadField from '../components/CloudinaryUploadField';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Store,
  Tag,
  PlusCircle,
  ShoppingBag,
  Bell,
  HelpCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

export default function BusinessPanelPage() {
  const {
    user,
    businesses,
    allOffers,
    orders,
    categories,
    notifications,
    supportTickets,
    createBusiness,
    updateBusiness,
    createOffer,
    updateOffer,
    deleteOffer,
    updateOrderStatus,
    createSupportTicket,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');

  const myBusiness = businesses.find((b) => b.owner_user_id === user?.id) || businesses[0] || null;
  const myOffers = allOffers.filter((o) => !myBusiness || o.business_id === myBusiness.id);
  const myOrders = orders.filter((o) => !myBusiness || o.business_id === myBusiness.id);

  const [bizForm, setBizForm] = useState({
    business_name: myBusiness?.business_name || '',
    category_name: myBusiness?.category_name || 'Mobiles',
    description: myBusiness?.description || '',
    phone: myBusiness?.phone || user?.phone || '',
    whatsapp: myBusiness?.whatsapp || '',
    email: myBusiness?.email || user?.email || '',
    address: myBusiness?.address || '',
    city: myBusiness?.city || 'Hyderabad',
    area: myBusiness?.area || '',
    working_hours: myBusiness?.working_hours || '10:00 AM - 9:30 PM',
    logo_url: myBusiness?.logo_url || '',
    logo_public_id: myBusiness?.logo_public_id || '',
    cover_url: myBusiness?.cover_url || '',
    cover_public_id: myBusiness?.cover_public_id || '',
  });

  const [offerForm, setOfferForm] = useState({
    title: '',
    category_name: categories[0]?.name || 'Mobiles',
    discount_text: '30% OFF',
    offer_price: '499',
    description: '',
    long_description: '',
    expiry_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    banner_image_url: '',
    banner_public_id: '',
  });

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Business Profile', icon: Store },
    { id: 'offers', label: 'Manage Offers', icon: Tag, badge: myOffers.length },
    { id: 'add-offer', label: 'Add New Offer', icon: PlusCircle },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: myOrders.length },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  const handleSaveBusiness = async (e) => {
    e.preventDefault();
    try {
      if (myBusiness?.id) {
        await updateBusiness(myBusiness.id, bizForm);
        showToast('Business profile updated!');
      } else {
        await createBusiness({ ...bizForm, owner_user_id: user?.id, owner_name: user?.name, status: 'Pending' });
        showToast('Business registered and sent for Admin approval!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save business profile', 'error');
    }
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    try {
      await createOffer({
        business_id: myBusiness?.id || null,
        title: offerForm.title || myBusiness?.business_name || 'Special Deal',
        category_name: offerForm.category_name,
        discount_text: offerForm.discount_text,
        badge: offerForm.discount_text,
        offer_price: Number(offerForm.offer_price) || 0,
        description: offerForm.description,
        long_description: offerForm.long_description || offerForm.description,
        expiry_date: offerForm.expiry_date,
        banner_image_url: offerForm.banner_image_url,
        banner_public_id: offerForm.banner_public_id,
        city: myBusiness?.city || 'Hyderabad',
        location_text: myBusiness?.address || myBusiness?.city || 'Hyderabad',
        phone: myBusiness?.phone || user?.phone,
        status: 'Pending',
      });
      setOfferForm({ ...offerForm, title: '', description: '', long_description: '', banner_image_url: '', banner_public_id: '' });
      showToast('Offer submitted! Pending Master Admin approval.');
      setActiveTab('offers');
    } catch (err) {
      showToast(err.message || 'Could not create offer', 'error');
    }
  };

  return (
    <div>
      <Header title="Business Dashboard" showBack={false} showNotifications={true} />
      <DashboardShell
        title={myBusiness?.business_name || user?.name || 'Business Owner'}
        roleLabel="Business Portal"
        accentColor="#ffd700"
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Iconic Business Man Panel Card (₹499/-) */}
            <div style={{
              background: 'linear-gradient(135deg, #ffd700 0%, #f5a623 55%, #d48806 100%)',
              borderRadius: '20px',
              padding: '20px',
              color: '#000',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              boxShadow: '0 8px 28px rgba(244, 180, 0, 0.35)',
            }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', background: '#000', color: '#ffd700', display: 'inline-block', padding: '3px 10px', borderRadius: '10px', marginBottom: '6px' }}>
                  Business Man Panel • {myBusiness?.status || 'Partner'}
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 950 }}>{myBusiness?.business_name || 'Post Your Offer Once a Month'}</h2>
                <div style={{ fontSize: '34px', fontWeight: 950, lineHeight: 1.1, marginTop: '4px' }}>₹499/-</div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px', fontSize: '12px', fontWeight: 800 }}>
                  <span>✅ Upload Offer Image</span>
                  <span>✅ Edit Unlimited Times</span>
                  <span>✅ Track Views & Leads</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('add-offer')}
                style={{ background: '#000', color: '#ffd700', border: 'none', borderRadius: '22px', padding: '12px 22px', fontWeight: 900, fontSize: '13.5px', cursor: 'pointer' }}
              >
                Post Your Offer →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              {[
                { label: 'My Offers', val: myOffers.length, color: '#ffd700' },
                { label: 'Approved Live', val: myOffers.filter((o) => o.status === 'Approved').length, color: '#22c55e' },
                { label: 'Store Orders', val: myOrders.length, color: '#3b82f6' },
                { label: 'Pending Orders', val: myOrders.filter((o) => o.order_status === 'New Order').length, color: '#f59e0b' },
              ].map((s) => (
                <div key={s.label} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#8e8e93', fontWeight: 700 }}>{s.label}</div>
                  <div style={{ fontSize: '24px', fontWeight: 950, color: s.color, marginTop: '4px' }}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleSaveBusiness} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '18px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>My Business Profile</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input className="form-input" placeholder="Business Name" value={bizForm.business_name} onChange={(e) => setBizForm({ ...bizForm, business_name: e.target.value })} required />
              <select className="form-input" value={bizForm.category_name} onChange={(e) => setBizForm({ ...bizForm, category_name: e.target.value })}>
                {(categories.length ? categories : [{ name: 'Mobiles' }, { name: 'Fashion' }, { name: 'Grocery' }, { name: 'Dining' }]).map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
              <input className="form-input" placeholder="Phone" value={bizForm.phone} onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })} />
              <input className="form-input" placeholder="WhatsApp" value={bizForm.whatsapp} onChange={(e) => setBizForm({ ...bizForm, whatsapp: e.target.value })} />
              <input className="form-input" placeholder="City" value={bizForm.city} onChange={(e) => setBizForm({ ...bizForm, city: e.target.value })} />
              <input className="form-input" placeholder="Area / Locality" value={bizForm.area} onChange={(e) => setBizForm({ ...bizForm, area: e.target.value })} />
            </div>
            <input className="form-input" placeholder="Full Address" value={bizForm.address} onChange={(e) => setBizForm({ ...bizForm, address: e.target.value })} />
            <input className="form-input" placeholder="Working Hours (e.g. 10 AM - 9 PM)" value={bizForm.working_hours} onChange={(e) => setBizForm({ ...bizForm, working_hours: e.target.value })} />
            <textarea className="form-input" rows={3} placeholder="Business Description" value={bizForm.description} onChange={(e) => setBizForm({ ...bizForm, description: e.target.value })} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <CloudinaryUploadField
                label="Business Logo"
                value={bizForm.logo_url}
                folder="offers-now/logos"
                onUploaded={({ url, publicId }) => setBizForm({ ...bizForm, logo_url: url, logo_public_id: publicId })}
              />
              <CloudinaryUploadField
                label="Cover Image"
                value={bizForm.cover_url}
                folder="offers-now/covers"
                onUploaded={({ url, publicId }) => setBizForm({ ...bizForm, cover_url: url, cover_public_id: publicId })}
              />
            </div>

            <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} /> Save Business Profile
            </button>
          </form>
        )}

        {activeTab === 'offers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Manage Offers</h2>
              <button onClick={() => setActiveTab('add-offer')} className="gold-glow-button" style={{ padding: '7px 14px', borderRadius: '16px', fontSize: '12px', cursor: 'pointer' }}>
                + New Offer
              </button>
            </div>
            {myOffers.map((o) => (
              <div key={o.id} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{o.title} — <span style={{ color: '#ffd700' }}>{o.discount}</span></div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{o.description} • Expires: {o.validTill}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: o.status === 'Approved' ? '#22c55e' : '#f59e0b' }}>{o.status}</span>
                  <button
                    onClick={() => updateOffer(o.id, { status: o.status === 'Inactive' ? 'Pending' : 'Inactive' })}
                    style={{ background: '#1f1f26', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '5px 10px', borderRadius: '8px', fontSize: '11px', cursor: 'pointer' }}
                  >
                    {o.status === 'Inactive' ? 'Activate' : 'Deactivate'}
                  </button>
                  <button onClick={() => deleteOffer(o.id)} style={{ background: 'rgba(239,68,68,0.12)', border: 'none', color: '#ef4444', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'add-offer' && (
          <form onSubmit={handleCreateOffer} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '18px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Add New Offer</h2>
            <p style={{ fontSize: '12px', color: '#a0a0ab' }}>Monthly offer posting limit is enforced by the backend database rules.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input className="form-input" placeholder="Offer Title" value={offerForm.title} onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })} required />
              <select className="form-input" value={offerForm.category_name} onChange={(e) => setOfferForm({ ...offerForm, category_name: e.target.value })}>
                {(categories.length ? categories : [{ name: 'Mobiles' }, { name: 'Fashion' }, { name: 'Grocery' }, { name: 'Dining' }]).map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
              <input className="form-input" placeholder="Discount (e.g. 40% OFF)" value={offerForm.discount_text} onChange={(e) => setOfferForm({ ...offerForm, discount_text: e.target.value })} required />
              <input type="number" className="form-input" placeholder="Offer Price (₹)" value={offerForm.offer_price} onChange={(e) => setOfferForm({ ...offerForm, offer_price: e.target.value })} />
              <input type="date" className="form-input" value={offerForm.expiry_date} onChange={(e) => setOfferForm({ ...offerForm, expiry_date: e.target.value })} required />
            </div>
            <input className="form-input" placeholder="Short Headline" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} required />
            <textarea className="form-input" rows={3} placeholder="Full Description & Terms" value={offerForm.long_description} onChange={(e) => setOfferForm({ ...offerForm, long_description: e.target.value })} />
            <CloudinaryUploadField
              label="Offer Banner Image"
              value={offerForm.banner_image_url}
              folder="offers-now/offers"
              onUploaded={({ url, publicId }) => setOfferForm({ ...offerForm, banner_image_url: url, banner_public_id: publicId })}
            />
            <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer' }}>
              Publish Offer for Approval
            </button>
          </form>
        )}

        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Business Orders</h2>
            {myOrders.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '16px', padding: '24px', color: '#8e8e93' }}>No orders for your business yet.</div>
            ) : (
              myOrders.map((ord) => (
                <div key={ord.id} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 800 }}>{ord.order_number}</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{ord.customer_name} • {ord.offer_title}</div>
                    <div style={{ fontSize: '12px', color: '#8e8e93' }}>Qty: {ord.quantity} • ₹{ord.total_amount} • {ord.customer_phone || ord.customer_email}</div>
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

        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Notifications</h2>
            {notifications.map((n) => (
              <div key={n.id} style={{ background: '#141418', borderRadius: '14px', padding: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{n.title}</div>
                <div style={{ fontSize: '12px', color: '#ccc', marginTop: '4px' }}>{n.message}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'support' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createSupportTicket({ subject: ticketSubject, message: ticketMsg });
              setTicketSubject('');
              setTicketMsg('');
              showToast('Support ticket sent!');
            }}
            style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '18px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Merchant Support ({supportTickets.length} tickets)</h3>
            <input className="form-input" placeholder="Subject" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} required />
            <textarea className="form-input" rows={3} placeholder="Describe your request..." value={ticketMsg} onChange={(e) => setTicketMsg(e.target.value)} required />
            <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '18px', cursor: 'pointer' }}>Submit Ticket</button>
          </form>
        )}
      </DashboardShell>
    </div>
  );
}
