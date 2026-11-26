import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useApp, ROLE_ROUTES } from '../context/AppContext';
import AppLogo from '../components/AppLogo';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Store,
  Briefcase,
  Crown,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';

const ROLE_CONFIG = {
  user: {
    key: 'user',
    slug: 'user',
    title: 'User',
    subtitle: 'Find Offers & Deals',
    icon: User,
    accent: '#ffd700',
    allowSignup: true,
    signupPath: '/signup/user',
  },
  business: {
    key: 'business',
    slug: 'business',
    title: 'Business',
    subtitle: 'Post Your Offer Once a Month',
    icon: Store,
    accent: '#ffd700',
    allowSignup: true,
    signupPath: '/signup/business',
  },
  franchise: {
    key: 'area_franchise',
    slug: 'franchise',
    title: 'Area Franchise',
    subtitle: 'Manage Zone & Earn ₹1.25L+',
    icon: Briefcase,
    accent: '#ffd700',
    allowSignup: false,
  },
  'super-admin': {
    key: 'master_super_admin',
    slug: 'super-admin',
    title: 'Master Super Admin',
    subtitle: 'Control Users, Shops & Franchises',
    icon: ShieldAlert,
    accent: '#ef4444',
    allowSignup: false,
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { roleSlug } = useParams();
  const { signInWithEmail, showToast } = useApp();

  const activeRoleConfig = roleSlug ? ROLE_CONFIG[roleSlug] || null : null;
  const [activeTab, setActiveTab] = useState(activeRoleConfig ? 'credentials' : 'roles');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (roleSlug && ROLE_CONFIG[roleSlug]) {
      setActiveTab('credentials');
      setError('');
    } else if (!roleSlug) {
      setActiveTab('roles');
    }
  }, [roleSlug]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const expectedRole = activeRoleConfig ? activeRoleConfig.key : null;
      const { role: verifiedRole } = await signInWithEmail(email, password, expectedRole);
      showToast('Signed in successfully!');
      navigate(ROLE_ROUTES[verifiedRole] || '/user/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const isSuperAdmin = activeRoleConfig?.key === 'master_super_admin';

  return (
    <div style={{
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '20px 16px 24px',
      background: isSuperAdmin
        ? 'radial-gradient(circle at 50% 16%, #2a0a0a 0%, #08080a 78%)'
        : 'radial-gradient(circle at 50% 16%, #2b2209 0%, #08080a 78%)',
      position: 'relative',
    }}>
      {/* Brand Identity Header */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        <AppLogo size={84} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: '950', fontStyle: 'italic', letterSpacing: '0.5px', color: '#ffffff' }}>
            Offers <span style={{ color: '#ffd700' }}>NOW</span>
          </h1>
        </div>

        <p style={{
          fontSize: '12px',
          fontWeight: '800',
          letterSpacing: '1.2px',
          color: '#ffd700',
          textTransform: 'uppercase',
          marginTop: '4px',
          marginBottom: '18px',
        }}>
          CONNECT • BUY • SAVE
        </p>

        {/* Tab Switcher (only shown on main /login without a locked role) */}
        {!activeRoleConfig && (
          <div style={{ width: '100%', maxWidth: '390px', marginBottom: '18px' }}>
            <div style={{
              display: 'flex',
              backgroundColor: '#111115',
              padding: '5px',
              borderRadius: '24px',
              border: '1.5px solid rgba(255, 215, 0, 0.35)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.7)',
            }}>
              <button
                type="button"
                onClick={() => { setActiveTab('roles'); setError(''); }}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: '20px',
                  border: 'none',
                  background: activeTab === 'roles' ? 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)' : 'transparent',
                  color: activeTab === 'roles' ? '#000000' : '#9999a0',
                  fontWeight: activeTab === 'roles' ? '900' : '600',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <Sparkles size={15} color={activeTab === 'roles' ? '#000000' : '#ffd700'} />
                <span>Choose Role</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('credentials'); setError(''); }}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: '20px',
                  border: 'none',
                  background: activeTab === 'credentials' ? 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)' : 'transparent',
                  color: activeTab === 'credentials' ? '#000000' : '#9999a0',
                  fontWeight: activeTab === 'credentials' ? '900' : '600',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <KeyRound size={15} color={activeTab === 'credentials' ? '#000000' : '#ffd700'} />
                <span>Sign In with Email</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Container Area */}
      <div style={{ width: '100%', maxWidth: '390px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {activeTab === 'roles' && !activeRoleConfig ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255, 215, 0, 0.25)', paddingBottom: '8px', marginBottom: '2px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '900', color: '#ffffff' }}>Easy Login</h2>
              <p style={{ fontSize: '12px', color: '#a0a0a0', marginTop: '2px' }}>Choose Your Role to Continue</p>
            </div>

            {/* 1. User */}
            <button
              type="button"
              onClick={() => navigate('/login/user')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #1f1f25 0%, #151518 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '16px',
                padding: '13px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ffd700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={21} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>User</div>
                  <div style={{ fontSize: '11px', color: '#a0a0a0' }}>Find Offers & Deals</div>
                </div>
              </div>
              <ArrowRight size={17} color="#ffd700" />
            </button>

            {/* 2. Business */}
            <button
              type="button"
              onClick={() => navigate('/login/business')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #1f1f25 0%, #151518 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '16px',
                padding: '13px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ffd700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Store size={21} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>Business</div>
                  <div style={{ fontSize: '11px', color: '#a0a0a0' }}>Post Your Offer Once a Month</div>
                </div>
              </div>
              <ArrowRight size={17} color="#ffd700" />
            </button>

            {/* 3. Area Franchise */}
            <button
              type="button"
              onClick={() => navigate('/login/franchise')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #261f0e 0%, #171510 100%)',
                border: '1.5px solid #ffd700',
                borderRadius: '16px',
                padding: '13px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(255, 215, 0, 0.2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ffd700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Briefcase size={21} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '950', color: '#ffd700' }}>Area Franchise</div>
                  <div style={{ fontSize: '11px', color: '#f0f0f0' }}>Manage Zone & Earn ₹1.25L+</div>
                </div>
              </div>
              <ArrowRight size={17} color="#ffd700" />
            </button>

            {/* 4. Master Super Admin */}
            <button
              type="button"
              onClick={() => navigate('/login/super-admin')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #240b0b 0%, #1a0e0e 100%)',
                border: '2px solid #ef4444',
                borderRadius: '16px',
                padding: '13px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(239, 68, 68, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldAlert size={21} color="#ffffff" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '950', color: '#ef4444' }}>Master Super Admin</div>
                  <div style={{ fontSize: '11px', color: '#fca5a5' }}>Control Users, Shops & Franchises</div>
                </div>
              </div>
              <ArrowRight size={17} color="#ef4444" />
            </button>

            {/* Divider OR */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '2px 0', color: '#666', fontSize: '11px', fontWeight: '800' }}>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.12)' }} />
              <span>OR</span>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.12)' }} />
            </div>

            {/* Subscribe Banner */}
            <button
              type="button"
              onClick={() => navigate('/subscribe')}
              style={{
                background: 'linear-gradient(135deg, #1c170a 0%, #2b220a 100%)',
                border: '1.5px solid #d4af37',
                borderRadius: '16px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Crown size={20} color="#ffd700" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700' }}>Subscribe</div>
                  <div style={{ fontSize: '10px', color: '#b0b0b0' }}>₹9 / Month • Ad-Free</div>
                </div>
              </div>
              <span style={{ fontSize: '11px', fontWeight: '900', backgroundColor: '#ffd700', color: '#000', padding: '4px 10px', borderRadius: '10px' }}>
                Explore
              </span>
            </button>
          </div>
        ) : (
          /* SECURE ROLE-VERIFIED EMAIL LOGIN FORM */
          <form onSubmit={handleLoginSubmit} style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '13px',
            background: '#111116',
            border: `1.5px solid ${isSuperAdmin ? 'rgba(239,68,68,0.5)' : 'rgba(255,215,0,0.3)'}`,
            borderRadius: '20px',
            padding: '20px 18px',
          }}>
            {activeRoleConfig && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  style={{ background: 'transparent', border: 'none', color: '#a0a0ab', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  <ArrowLeft size={14} /> Roles
                </button>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 900,
                  color: activeRoleConfig.accent,
                  background: isSuperAdmin ? 'rgba(239,68,68,0.12)' : 'rgba(255,215,0,0.12)',
                  padding: '4px 10px',
                  borderRadius: '12px',
                }}>
                  {activeRoleConfig.title} Login
                </span>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#b0b0b8', marginBottom: '6px' }}>Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} color={isSuperAdmin ? '#ef4444' : '#ffd700'} style={{ position: 'absolute', left: '14px' }} />
                <input
                  type="email"
                  className="form-input form-input-with-icon"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', color: '#b0b0b8' }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '11px', color: '#ffd700', fontWeight: '700', textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} color={isSuperAdmin ? '#ef4444' : '#ffd700'} style={{ position: 'absolute', left: '14px' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input form-input-with-icon"
                  style={{ paddingRight: '42px' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '14px', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ color: '#ef4444', fontSize: '12px', backgroundColor: 'rgba(239, 68, 68, 0.12)', padding: '9px 12px', borderRadius: '10px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                background: isSuperAdmin
                  ? 'linear-gradient(180deg, #ef4444 0%, #b91c1c 100%)'
                  : 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: isSuperAdmin ? '#ffffff' : '#000000',
                border: 'none',
                borderRadius: '28px',
                padding: '14px',
                fontSize: '14px',
                fontWeight: '950',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <span>{isLoading ? 'Verifying...' : activeRoleConfig ? `Sign In as ${activeRoleConfig.title}` : 'Sign In with Email'}</span>
              <ArrowRight size={17} />
            </button>

            {activeRoleConfig && !activeRoleConfig.allowSignup && (
              <p style={{ fontSize: '11px', color: '#888', textAlign: 'center' }}>
                {activeRoleConfig.title} accounts are provisioned by Platform Administration.
              </p>
            )}
          </form>
        )}

        {(!activeRoleConfig || activeRoleConfig.allowSignup) && (
          <div style={{ textAlign: 'center', marginTop: '14px' }}>
            <span style={{ fontSize: '13px', color: '#999' }}>Don't have an account? </span>
            <Link
              to={activeRoleConfig?.signupPath || '/signup'}
              style={{ color: '#ffd700', fontWeight: '800', fontSize: '13px', textDecoration: 'none' }}
            >
              Sign Up Now
            </Link>
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <p style={{ fontSize: '11px', color: '#777' }}>
          Powered by <strong style={{ color: '#ffd700' }}>Offers NOW</strong>
        </p>
      </div>
    </div>
  );
}
