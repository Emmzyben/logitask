import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useMarketingStyles } from '../hooks/useMarketingStyles';

interface Props {
  onSwitchToLogin: () => void;
  onBackToHome?: () => void;
}

export function RegisterPage({ onSwitchToLogin, onBackToHome }: Props) {
  const { registerCompany, verifyEmail } = useAuth();
  const stylesReady = useMarketingStyles();
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verifyStep, setVerifyStep] = useState(false);
  const [code, setCode] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const res = await registerCompany(companyName, ownerName, email, password);
      if (res?.requiresVerification) {
        setVerifyStep(true);
        setInfo(res.message || 'Please enter the 6-digit verification code sent to your email.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await verifyEmail(email, code);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired verification code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    try {
      const res = await api.post('/auth/resend-verification', { email });
      setInfo(res.data.message || 'A new verification code has been sent.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to resend code');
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
                      <li className="nav-item ml-lg-3">
                        <button
                          type="button"
                          onClick={onSwitchToLogin}
                          className="main-btn"
                          style={{ padding: '0 22px', height: '38px', lineHeight: '38px', fontSize: '14px' }}
                        >
                          Sign In
                        </button>
                      </li>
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
                <h3 className="title">{verifyStep ? 'Verify Email' : 'Register Company'}</h3>
                <p>
                  {verifyStep
                    ? `Enter the 6-digit verification code sent to ${email}.`
                    : 'Create your LogiTask Super Admin account to get started.'}
                </p>
              </div>
            </div>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-8">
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

                {verifyStep ? (
                  <form onSubmit={handleVerify} id="verify-form">
                    <div className="row justify-content-center">
                      <div className="col-lg-8">
                        <div className="single_form">
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="6-digit verification code"
                          />
                        </div>
                      </div>
                      <div className="col-lg-12">
                        <div className="single_form text-center">
                          <button type="submit" disabled={submitting} className="main-btn mr-3">
                            {submitting ? 'Verifying...' : 'Verify & Continue'}
                          </button>
                          <button
                            type="button"
                            onClick={handleResend}
                            className="btn btn-outline-secondary px-4 py-3"
                          >
                            Resend Code
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                ) : (
                <form onSubmit={handleSubmit} id="register-form">
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="single_form">
                        <input
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Company Name (e.g., Apex Clearing Ltd)"
                        />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="single_form">
                        <input
                          required
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="Owner Full Name"
                        />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="single_form">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Work Email"
                        />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="single_form">
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password (min. 6 characters)"
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div className="single_form text-center">
                        <button type="submit" disabled={submitting} className="main-btn">
                          {submitting ? 'Creating Account...' : 'Create Company Account'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
                )}

                <p className="text-center mt-4">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="btn btn-link p-0 align-baseline"
                    style={{ color: '#EEC41E', fontWeight: 600 }}
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
