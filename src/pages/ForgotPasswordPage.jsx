import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import AppLogo from '../components/AppLogo';
import { useApp } from '../context/AppContext';

export default function ForgotPasswordPage() {
  const { sendPasswordReset, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      showToast('Password reset link sent to your email.');
    } catch (err) {
      setError(err.message || 'Could not send reset email.');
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
      padding: '28px 18px',
      background: 'radial-gradient(circle at 50% 16%, #2b2209 0%, #08080a 78%)',
    }}>
      <div style={{ width: '100%', maxWidth: '400px', background: '#111116', border: '1.5px solid rgba(255,215,0,0.3)', borderRadius: '22px', padding: '24px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <AppLogo size={64} />
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', marginTop: '10px' }}>Reset Password</h1>
          <p style={{ fontSize: '12px', color: '#a0a0ab', marginTop: '4px' }}>
            Enter your registered email to receive a secure password reset link.
          </p>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: '14px' }}>
            <CheckCircle2 size={32} color="#22c55e" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#22c55e' }}>Reset Email Sent</div>
            <p style={{ fontSize: '12px', color: '#ccc', marginTop: '6px' }}>
              Check your inbox at <strong>{email}</strong> for the reset link.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
              <input
                type="email"
                className="form-input form-input-with-icon"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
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
              <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <Link to="/login" style={{ color: '#ffd700', fontSize: '13px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
