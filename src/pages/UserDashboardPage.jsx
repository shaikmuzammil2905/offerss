import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import DashboardShell from '../components/DashboardShell';
import OfferCard from '../components/OfferCard';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Bell,
  User,
  Crown,
  HelpCircle,
  Tag,
  MapPin,
  Send,
} from 'lucide-react';

export default function UserDashboardPage() {
  const navigate = useNavigate();
  const {
    user,
    offers,
    orders,
    savedOfferIds,
    notifications,
    supportTickets,
    createSupportTicket,
    showToast,
    selectedCity,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');

  const savedOffers = offers.filter((o) => savedOfferIds.includes(o.id));
  const cityOffers = offers.filter((o) => !o.city || o.city.toLowerCase() === selectedCity.toLowerCase());

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'offers', label: 'Explore Offers', icon: Tag, badge: offers.length },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'saved', label: 'Saved Offers', icon: Heart, badge: savedOffers.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notifications.length },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'support', label: 'Help & Support', icon: HelpCircle },
  ];

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMsg.trim()) return;
    try {
      await createSupportTicket({ subject: ticketSubject, message: ticketMsg });
      setTicketSubject('');
      setTicketMsg('');
      showToast('Support ticket submitted!');
    } catch (err) {
      showToast(err.message || 'Failed to submit ticket', 'error');
    }
  };

  return (
    <div>
      <Header title="User Dashboard" showBack={false} showNotifications={true} />
      <DashboardShell
        title={user?.name || 'Customer'}
        roleLabel="User Account"
        accentColor="#ffd700"
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #241d08 0%, #141418 100%)',
              border: '1.5px solid rgba(255,215,0,0.35)',
              borderRadius: '18px',
              padding: '18px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff' }}>
                  Welcome back, <span style={{ color: '#ffd700' }}>{user?.name}</span>
                </h2>
                <p style={{ fontSize: '12px', color: '#a0a0ab', marginTop: '3px' }}>
                  <MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {selectedCity} • {user?.plan_name || 'Free Plan'}
                </p>
              </div>
              <button
                onClick={() => navigate('/subscribe')}
                className="gold-glow-button"
                style={{ padding: '9px 16px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Crown size={14} /> VIP ₹9/mo
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              {[
                { label: 'Active Offers', val: offers.length, color: '#ffd700' },
                { label: 'My Orders', val: orders.length, color: '#22c55e' },
                { label: 'Saved Deals', val: savedOffers.length, color: '#ec4899' },
                { label: 'Notifications', val: notifications.length, color: '#3b82f6' },
              ].map((stat) => (
                <div key={stat.label} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#8e8e93', fontWeight: 700 }}>{stat.label}</div>
                  <div style={{ fontSize: '24px', fontWeight: 950, color: stat.color, marginTop: '4px' }}>{stat.val}</div>
                </div>
              ))}
            </div>

            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>
                Nearby Offers in {selectedCity}
              </h3>
              <div className="desktop-feed-grid">
                {cityOffers.slice(0, 4).map((offer) => (
                  <OfferCard key={offer.id} offer={offer} />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="desktop-feed-grid">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>My Orders</h2>
            {orders.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '16px', padding: '24px', textAlign: 'center', color: '#8e8e93' }}>
                No orders yet. Open any offer to place your first order!
              </div>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '16px', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 800 }}>{ord.order_number}</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>{ord.offer_title || ord.business_name}</div>
                    <div style={{ fontSize: '12px', color: '#8e8e93' }}>
                      {ord.business_name} • Qty: {ord.quantity} • ₹{ord.total_amount}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 900,
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: ord.order_status === 'Completed' ? 'rgba(34,197,94,0.18)' : ord.order_status === 'Cancelled' ? 'rgba(239,68,68,0.18)' : 'rgba(255,215,0,0.18)',
                      color: ord.order_status === 'Completed' ? '#22c55e' : ord.order_status === 'Cancelled' ? '#ef4444' : '#ffd700',
                    }}>
                      {ord.order_status}
                    </span>
                    <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                      {new Date(ord.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="desktop-feed-grid">
            {savedOffers.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '16px', padding: '24px', color: '#8e8e93' }}>No saved offers yet.</div>
            ) : (
              savedOffers.map((offer) => <OfferCard key={offer.id} offer={offer} />)
            )}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Notifications</h2>
            {notifications.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '16px', padding: '24px', color: '#8e8e93' }}>No notifications yet.</div>
            ) : (
              notifications.map((n) => (
                <div key={n.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{n.title}</div>
                  <div style={{ fontSize: '13px', color: '#ccc', marginTop: '4px' }}>{n.message}</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '18px', padding: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', marginBottom: '12px' }}>My Profile</h2>
            <div style={{ display: 'grid', gap: '8px', fontSize: '13px', color: '#ccc' }}>
              <div><strong>Name:</strong> {user?.name}</div>
              <div><strong>Email:</strong> {user?.email}</div>
              <div><strong>Phone:</strong> {user?.phone || 'Not set'}</div>
              <div><strong>City:</strong> {selectedCity}</div>
              <div><strong>Plan:</strong> {user?.plan_name || 'Free Plan'}</div>
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <form onSubmit={handleTicketSubmit} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '18px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Submit Support Request</h3>
              <input className="form-input" placeholder="Subject" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} required />
              <textarea className="form-input" rows={3} placeholder="Describe your issue..." value={ticketMsg} onChange={(e) => setTicketMsg(e.target.value)} required />
              <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: '18px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Send size={14} /> Send Ticket
              </button>
            </form>

            {supportTickets.map((t) => (
              <div key={t.id} style={{ background: '#141418', borderRadius: '14px', padding: '12px 14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: '#fff', fontSize: '14px' }}>{t.subject}</strong>
                  <span style={{ fontSize: '11px', color: '#ffd700', fontWeight: 800 }}>{t.status}</span>
                </div>
                <p style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>{t.message}</p>
                {t.admin_reply && <p style={{ fontSize: '12px', color: '#22c55e', marginTop: '6px' }}>Admin Reply: {t.admin_reply}</p>}
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </div>
  );
}
