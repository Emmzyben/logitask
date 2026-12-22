import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useMarketingStyles } from '../hooks/useMarketingStyles';

interface Props {
  onSwitchToRegister?: () => void;
  onBackToHome?: () => void;
}

export function LoginPage({ onSwitchToRegister, onBackToHome }: Props) {
  const { login } = useAuth();
  const stylesReady = useMarketingStyles();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setInfo(res.data.message || 'If registered, a 6-digit code has been sent to your email.');
      setMode('reset');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send reset code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', { email, code: resetCode, newPassword });
      setInfo(res.data.message || 'Password reset successfully. You can now sign in.');
      setMode('login');
      setPassword('');
      setResetCode('');
      setNewPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired reset code');
    } finally {
      setSubmitting(false);
    }
  };

  if (!stylesReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-600" role="status">
        Loading...
      </div>
    );
  }

  return (
    <div>
      {/* Header / Navbar */}
      <section className="header_area">
        <div className="header_navbar sticky" style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <div className="container">
            <div className="row">
              <div className="col-lg-12">
                <nav className="navbar navbar-expand-lg">
                  <a
                    className="navbar-brand d-flex align-items-center"
                    href="#home"
                    style={{ textDecoration: 'none' }}
                    onClick={(e) => {
                      e.preventDefault();
                      onBackToHome?.();
                    }}
                  >
                    <span
                      style={{
                        fontSize: '26px',
                        fontWeight: 700,
                        color: '#222222',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      Logi<span style={{ color: '#EEC41E' }}>Task</span>
                    </span>
                  </a>
                  <div className="navbar-collapse sub-menu-bar d-flex justify-content-end">
                    <ul id="nav" className="navbar-nav ml-auto align-items-lg-center">
                      {onBackToHome && (
                        <li className="nav-item">
                          <a
                            href="#home"
                            onClick={(e) => {
                              e.preventDefault();
                              onBackToHome();
                            }}
                          >
                            Home
                          </a>
                        </li>
                      )}
                      {onSwitchToRegister && (
                        <li className="nav-item ml-lg-3">
                          <button
                            type="button"
                            onClick={onSwitchToRegister}
                            className="main-btn"
                            style={{ padding: '0 22px', height: '38px', lineHeight: '38px', fontSize: '14px' }}
                          >
                            Register
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact-style Form Section */}
      <section className="contact_area pt-120 pb-130" style={{ minHeight: 'calc(100vh - 100px)' }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="section_title text-center pb-25">
                <h3 className="title">
                  {mode === 'login'
                    ? 'Sign In'
                    : mode === 'forgot'
                    ? 'Forgot Password'
                    : 'Reset Password'}
                </h3>
                <p>
                  {mode === 'login'
                    ? 'Access your LogiTask dashboard to manage tasks and track operations.'
                    : mode === 'forgot'
                    ? 'Enter your email address to receive a 6-digit reset code.'
                    : `Enter the 6-digit code sent to ${email} and your new password.`}
                </p>
              </div>
            </div>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="contact_form">
                {error && (
                  <div className="alert alert-danger mb-4" role="alert">
                    {error}
                  </div>
                )}
                {info && (
                  <div className="alert alert-success mb-4" role="alert">
                    {info}
                  </div>
                )}

                {mode === 'forgot' ? (
                  <form onSubmit={handleForgotSubmit} id="forgot-form">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="single_form">
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email Address"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="single_form text-center">
                          <button type="submit" disabled={submitting} className="main-btn w-100">
                            {submitting ? 'Sending code...' : 'Send Reset Code'}
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="text-center mt-3">
                      <button
                        type="button"
                        onClick={() => setMode('login')}
                        className="btn btn-link p-0"
                        style={{ color: '#EEC41E', fontWeight: 600 }}
                      >
                        Back to Sign In
                      </button>
                    </p>
                  </form>
                ) : mode === 'reset' ? (
                  <form onSubmit={handleResetSubmit} id="reset-form">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="single_form">
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={resetCode}
                            onChange={(e) => setResetCode(e.target.value)}
                            placeholder="6-digit reset code"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="single_form">
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New Password (min. 6 characters)"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="single_form text-center">
                          <button type="submit" disabled={submitting} className="main-btn w-100">
                            {submitting ? 'Resetting...' : 'Reset Password'}
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="text-center mt-3">
                      <button
                        type="button"
                        onClick={() => setMode('login')}
                        className="btn btn-link p-0"
                        style={{ color: '#EEC41E', fontWeight: 600 }}
                      >
                        Back to Sign In
                      </button>
                    </p>
                  </form>
                ) : (
                <form onSubmit={handleSubmit} id="login-form">
                  <div className="row">
                    <div className="col-lg-12">
                      <div className="single_form">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email Address (e.g. owner@company.com)"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="single_form">
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="single_form text-center">
                        <button type="submit" disabled={submitting} className="main-btn w-100">
                          {submitting ? 'Signing in...' : 'Sign In'}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-right mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfo('');
                        setMode('forgot');
                      }}
                      className="btn btn-link p-0"
                      style={{ color: '#646F87', fontSize: '13px' }}
                    >
                      Forgot password?
                    </button>
                  </div>
                </form>
                )}

                {onSwitchToRegister && (
                  <p className="text-center mt-4">
                    New company?{' '}
                    <button
                      type="button"
                      onClick={onSwitchToRegister}
                      className="btn btn-link p-0 align-baseline"
                      style={{ color: '#EEC41E', fontWeight: 600 }}
                    >
                      Register your company
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
