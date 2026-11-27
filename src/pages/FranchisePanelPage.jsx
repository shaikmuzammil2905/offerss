import React, { useState } from 'react';
import Header from '../components/Header';
import DashboardShell from '../components/DashboardShell';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  MapPin,
  Store,
  PlusCircle,
  ShoppingBag,
  DollarSign,
  FileText,
  Bell,
} from 'lucide-react';

export default function FranchisePanelPage() {
  const {
    user,
    franchises,
    businesses,
    orders,
    allOffers,
    notifications,
    platformSettings,
    createBusiness,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const myFranchise = franchises.find((f) => f.owner_user_id === user?.id) || franchises[0] || null;

  const zoneBusinesses = businesses.filter((b) => !myFranchise || b.franchise_id === myFranchise.id || b.city === myFranchise.city);
  const zoneOrders = orders.filter((o) => !myFranchise || o.franchise_id === myFranchise.id);
  const commissionRate = Number(myFranchise?.commission_rate ?? platformSettings?.franchise_commission_default?.rate ?? 30);
  const grossZoneVolume = zoneOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
  const estimatedEarnings = ((grossZoneVolume * commissionRate) / 100).toFixed(2);

  const [newBiz, setNewBiz] = useState({ business_name: '', owner_name: '', phone: '', email: '', category_name: 'Mobiles', address: '' });

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'zone', label: 'Assigned Zone', icon: MapPin },
    { id: 'businesses', label: 'Manage Businesses', icon: Store, badge: zoneBusinesses.length },
    { id: 'onboard', label: 'Onboard Business', icon: PlusCircle },
    { id: 'orders', label: 'Orders Overview', icon: ShoppingBag, badge: zoneOrders.length },
    { id: 'earnings', label: 'Commission & Earnings', icon: DollarSign },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const handleOnboard = async (e) => {
    e.preventDefault();
    try {
      await createBusiness({
        ...newBiz,
        city: myFranchise?.city || 'Hyderabad',
        franchise_id: myFranchise?.id || null,
        status: 'Pending',
      });
      setNewBiz({ business_name: '', owner_name: '', phone: '', email: '', category_name: 'Mobiles', address: '' });
      showToast('Business onboarded and queued for Master Admin approval.');
      setActiveTab('businesses');
    } catch (err) {
      showToast(err.message || 'Onboarding failed', 'error');
    }
  };

  return (
    <div>
      <Header title="Area Franchise Dashboard" showBack={false} showNotifications={true} />
      <DashboardShell
        title={myFranchise?.zone_name || 'Assigned Territory'}
        roleLabel="Area Franchise"
        accentColor="#ffd700"
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'linear-gradient(135deg, #261f0e 0%, #141418 100%)', border: '1.5px solid #ffd700', borderRadius: '18px', padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#ffd700', fontWeight: 800, textTransform: 'uppercase' }}>
                  {myFranchise?.city || 'Zone'} • Commission Rate: {commissionRate}%
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', marginTop: '4px' }}>
                  Manage Your Area with <span style={{ color: '#ffd700' }}>Offers NOW</span>
                </h2>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px', fontSize: '12px', color: '#e5e5ea' }}>
                  <span style={{ cursor: 'pointer' }} onClick={() => setActiveTab('onboard')}>✅ Register Businesses</span>
                  <span style={{ cursor: 'pointer' }} onClick={() => setActiveTab('businesses')}>✅ Manage Area Offers</span>
                  <span style={{ cursor: 'pointer' }} onClick={() => setActiveTab('earnings')}>✅ Track Earnings</span>
                  <span style={{ cursor: 'pointer' }} onClick={() => setActiveTab('reports')}>✅ View Reports</span>
                </div>
              </div>
              <button onClick={() => setActiveTab('onboard')} className="gold-glow-button" style={{ padding: '10px 18px', borderRadius: '20px', fontSize: '12.5px', cursor: 'pointer' }}>
                Onboard Business →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              {[
                { label: 'Zone Businesses', val: zoneBusinesses.length, color: '#ffd700' },
                { label: 'Zone Offers', val: allOffers.filter((o) => !myFranchise || o.city === myFranchise.city).length, color: '#22c55e' },
                { label: 'Zone Orders', val: zoneOrders.length, color: '#3b82f6' },
                { label: 'Est. Commission', val: `₹${estimatedEarnings}`, color: '#ffd700' },
              ].map((s) => (
                <div key={s.label} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px' }}>
                  <div style={{ fontSize: '11px', color: '#8e8e93', fontWeight: 700 }}>{s.label}</div>
                  <div style={{ fontSize: '22px', fontWeight: 950, color: s.color, marginTop: '4px' }}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'zone' && (
          <div style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '18px', padding: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', marginBottom: '10px' }}>Assigned Geographical Zone</h2>
            <p style={{ fontSize: '13px', color: '#ccc' }}><strong>Zone:</strong> {myFranchise?.zone_name || 'Not assigned yet'}</p>
            <p style={{ fontSize: '13px', color: '#ccc', marginTop: '6px' }}><strong>City:</strong> {myFranchise?.city || '-'}</p>
            <p style={{ fontSize: '13px', color: '#ccc', marginTop: '6px' }}><strong>Operator:</strong> {myFranchise?.operator_name || user?.name}</p>
            <p style={{ fontSize: '13px', color: '#ffd700', marginTop: '6px' }}><strong>Configurable Commission Rate:</strong> {commissionRate}%</p>
          </div>
        )}

        {activeTab === 'businesses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Businesses in Territory</h2>
            {zoneBusinesses.map((b) => (
              <div key={b.id} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{b.business_name}</div>
                  <div style={{ fontSize: '12px', color: '#8e8e93' }}>{b.category_name} • {b.city} • {b.phone}</div>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: b.status === 'Verified' ? '#22c55e' : '#f59e0b' }}>{b.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'onboard' && (
          <form onSubmit={handleOnboard} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.25)', borderRadius: '18px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Onboard Local Business</h2>
            <input className="form-input" placeholder="Business Name" value={newBiz.business_name} onChange={(e) => setNewBiz({ ...newBiz, business_name: e.target.value })} required />
            <input className="form-input" placeholder="Owner Name" value={newBiz.owner_name} onChange={(e) => setNewBiz({ ...newBiz, owner_name: e.target.value })} required />
            <input className="form-input" placeholder="Phone" value={newBiz.phone} onChange={(e) => setNewBiz({ ...newBiz, phone: e.target.value })} required />
            <input type="email" className="form-input" placeholder="Email" value={newBiz.email} onChange={(e) => setNewBiz({ ...newBiz, email: e.target.value })} />
            <input className="form-input" placeholder="Address" value={newBiz.address} onChange={(e) => setNewBiz({ ...newBiz, address: e.target.value })} />
            <button type="submit" className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer' }}>Submit Business</button>
          </form>
        )}

        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>Territory Orders Overview</h2>
            {zoneOrders.length === 0 ? (
              <div style={{ background: '#141418', borderRadius: '14px', padding: '20px', color: '#8e8e93' }}>No orders in this territory yet.</div>
            ) : (
              zoneOrders.map((o) => (
                <div key={o.id} style={{ background: '#141418', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 800 }}>{o.order_number}</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{o.business_name} — {o.offer_title}</div>
                    <div style={{ fontSize: '12px', color: '#8e8e93' }}>Customer: {o.customer_name} • ₹{o.total_amount}</div>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#ffd700' }}>{o.order_status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'earnings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ background: 'linear-gradient(135deg, #241d08 0%, #141418 100%)', border: '1.5px solid #ffd700', borderRadius: '18px', padding: '18px 20px' }}>
              <div style={{ fontSize: '12px', color: '#a0a0ab', fontWeight: 700 }}>Total Earnings (This Month • {commissionRate}% Commission)</div>
              <div style={{ fontSize: '32px', fontWeight: 950, color: '#ffd700', marginTop: '4px' }}>₹{estimatedEarnings}</div>
              <div style={{ fontSize: '12px', color: '#ccc', marginTop: '4px' }}>Gross Territory Order Volume: ₹{grossZoneVolume.toFixed(2)}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              <div style={{ background: '#141418', borderRadius: '14px', padding: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '12px', color: '#8e8e93' }}>Business Posts & Orders</div>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#fff', marginTop: '4px' }}>₹{estimatedEarnings}</div>
              </div>
              <div style={{ background: '#141418', borderRadius: '14px', padding: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '12px', color: '#8e8e93' }}>Active Zone Shops</div>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#22c55e', marginTop: '4px' }}>{zoneBusinesses.length}</div>
              </div>
              <div style={{ background: '#141418', borderRadius: '14px', padding: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '12px', color: '#8e8e93' }}>Zone Orders Count</div>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffd700', marginTop: '4px' }}>{zoneOrders.length}</div>
              </div>
            </div>

            <button onClick={() => setActiveTab('reports')} className="gold-glow-button" style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: '18px', cursor: 'pointer' }}>
              View Reports →
            </button>
          </div>
        )}

        {activeTab === 'reports' && (
          <div style={{ background: '#141418', borderRadius: '18px', padding: '18px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#fff', marginBottom: '8px' }}>Zone Reports</h2>
            <p style={{ fontSize: '13px', color: '#a0a0ab' }}>Total Businesses: {zoneBusinesses.length} • Total Orders: {zoneOrders.length}</p>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((n) => (
              <div key={n.id} style={{ background: '#141418', borderRadius: '14px', padding: '14px' }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#ffd700' }}>{n.title}</div>
                <div style={{ fontSize: '12px', color: '#ccc', marginTop: '4px' }}>{n.message}</div>
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </div>
  );
}
