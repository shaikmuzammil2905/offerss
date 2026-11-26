import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AppLogo from '../components/AppLogo';
import { User, Store, Mail, Phone, Lock, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const { roleSlug } = useParams();
  const { signUpWithEmail, showToast } = useApp();

  const [requestedRole, setRequestedRole] = useState(roleSlug === 'business' ? 'business' : 'user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await signUpWithEmail({ name, email, password, phone, city, requestedRole });
      if (data.session) {
        showToast('Account created and signed in!');
        navigate(requestedRole === 'business' ? '/business/dashboard' : '/user/dashboard', { replace: true });
      } else {
        setCreated(true);
        showToast('Registration successful! Please check your email to verify.');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      background: 'radial-gradient(circle at 50% 16%, #2b2209 0%, #08080a 78%)',
    }}>
      <div style={{ width: '100%', maxWidth: '410px', background: '#111116', border: '1.5px solid rgba(255,215,0,0.3)', borderRadius: '22px', padding: '22px 18px' }}>
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <AppLogo size={64} />
          <h1 style={{ fontSize: '22px', fontWeight: 950, color: '#fff', marginTop: '8px' }}>
            Create <span style={{ color: '#ffd700' }}>Offers NOW</span> Account
          </h1>
          <p style={{ fontSize: '12px', color: '#a0a0ab' }}>Register as a Customer or Business Partner</p>
        </div>

        {created ? (
          <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: '14px' }}>
            <CheckCircle2 size={34} color="#22c55e" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#22c55e' }}>Account Created!</div>
            <p style={{ fontSize: '12px', color: '#ccc', marginTop: '6px' }}>
              Please verify your email address ({email}) and then sign in.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="gold-glow-button"
              style={{ marginTop: '14px', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer' }}
            >
              Go to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { id: 'user', label: 'Customer', icon: User },
                { id: 'business', label: 'Business', icon: Store },
              ].map((item) => {
                const Icon = item.icon;
                const active = requestedRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRequestedRole(item.id)}
                    style={{
                      padding: '10px',
                      borderRadius: '12px',
                      border: active ? '1.5px solid #ffd700' : '1px solid rgba(255,255,255,0.1)',
                      background: active ? 'rgba(255,215,0,0.14)' : '#16161b',
                      color: active ? '#ffd700' : '#999',
                      fontWeight: 800,
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={15} /> {item.label}
                  </button>
                );
              })}
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <input className="form-input form-input-with-icon" placeholder={requestedRole === 'business' ? 'Owner / Business Name' : 'Full Name'} value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <input type="email" className="form-input form-input-with-icon" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Phone size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <input className="form-input form-input-with-icon" placeholder="Phone (+91 ...)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <MapPin size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <select className="form-input form-input-with-icon" value={city} onChange={(e) => setCity(e.target.value)}>
                {['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <input type="password" className="form-input form-input-with-icon" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {error && (
              <div style={{ color: '#ef4444', fontSize: '12px', background: 'rgba(239,68,68,0.1)', padding: '8px 12px', borderRadius: '8px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="gold-glow-button"
              style={{ borderRadius: '24px', padding: '13px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px', color: '#999' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#ffd700', fontWeight: 800, textDecoration: 'none' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
