import React, { useState } from 'react';
import { api } from '../api';

const DEMO_ACCOUNTS = [
  { name: 'Alex Pratama', role: 'Product Lead', email: 'alex@tsync.io' },
  { name: 'Sarah Jenkins', role: 'Senior UI/UX Designer', email: 'sarah@tsync.io' },
  { name: 'Rian Hidayat', role: 'Fullstack Engineer', email: 'rian@tsync.io' },
  { name: 'Maya Putri', role: 'QA & Testing Specialist', email: 'maya@tsync.io' }
];

export default function LoginPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Member');
  const [department, setDepartment] = useState('Engineering');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoModal, setInfoModal] = useState(null); // null | 'forgot' | 'accounts'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let result;
      if (mode === 'login') {
        result = await api.login(email, password, rememberMe);
      } else {
        result = await api.register({ name, email, password, role, department }, rememberMe);
      }
      onLoginSuccess(result.user);
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat masuk.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemo = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('tsync123');
    setError('');
    setInfoModal(null);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        boxSizing: 'border-box',
        padding: '32px 20px',
        background: 'linear-gradient(160deg, #1D4FD7 0%, #1740B0 100%)',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        color: '#111827'
      }}
    >
      <main
        style={{
          width: '100%',
          maxWidth: '420px',
          boxSizing: 'border-box',
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 24px 60px rgba(8, 22, 70, 0.35)',
          padding: '36px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}
      >
        {/* Brand & Heading */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
            textAlign: 'center'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: '#1D4FD7',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3l9 5-9 5-9-5 9-5z" />
                <path d="M3 13l9 5 9-5" />
              </svg>
            </div>
            <span
              style={{
                fontSize: '21px',
                fontWeight: 700,
                letterSpacing: '-0.3px',
                color: '#111827'
              }}
            >
              TSync
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '-0.5px',
                color: '#111827'
              }}
            >
              {mode === 'login' ? 'Selamat datang kembali' : 'Buat akun TSync'}
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '14px',
                lineHeight: 1.55,
                color: '#4A5468'
              }}
            >
              {mode === 'login'
                ? 'Masuk untuk melanjutkan pekerjaan bersama tim Anda.'
                : 'Daftarkan akun anggota untuk mulai berkolaborasi di TSync.'}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              fontSize: '13px',
              fontWeight: 500
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          {mode === 'register' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                htmlFor="name"
                style={{ fontSize: '13px', fontWeight: 600, color: '#1F2937' }}
              >
                Nama lengkap
              </label>
              <input
                id="name"
                type="text"
                required
                placeholder="Nama lengkap Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '44px',
                  padding: '0 14px',
                  border: '1px solid #D5DAE3',
                  borderRadius: '10px',
                  background: '#fff',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  color: '#111827',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label
              htmlFor="email"
              style={{ fontSize: '13px', fontWeight: 600, color: '#1F2937' }}
            >
              Email perusahaan
            </label>
            <div style={{ position: 'relative' }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5B6475"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ position: 'absolute', left: '14px', top: '14px', pointerEvents: 'none' }}
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '44px',
                  padding: '0 14px 0 40px',
                  border: '1px solid #D5DAE3',
                  borderRadius: '10px',
                  background: '#fff',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  color: '#111827',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label
              htmlFor="password"
              style={{ fontSize: '13px', fontWeight: 600, color: '#1F2937' }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5B6475"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ position: 'absolute', left: '14px', top: '14px', pointerEvents: 'none' }}
              >
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={mode === 'register' ? 6 : undefined}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '44px',
                  padding: '0 48px 0 40px',
                  border: '1px solid #D5DAE3',
                  borderRadius: '10px',
                  background: '#fff',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  color: '#111827',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '2px',
                  top: 0,
                  width: '44px',
                  height: '44px',
                  border: 'none',
                  background: 'transparent',
                  color: '#5B6475',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                  {!showPassword && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label
                  htmlFor="role"
                  style={{ fontSize: '13px', fontWeight: 600, color: '#1F2937' }}
                >
                  Jabatan
                </label>
                <input
                  id="role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    height: '40px',
                    padding: '0 12px',
                    border: '1px solid #D5DAE3',
                    borderRadius: '10px',
                    background: '#fff',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none'
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label
                  htmlFor="department"
                  style={{ fontSize: '13px', fontWeight: 600, color: '#1F2937' }}
                >
                  Departemen
                </label>
                <input
                  id="department"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    height: '40px',
                    padding: '0 12px',
                    border: '1px solid #D5DAE3',
                    borderRadius: '10px',
                    background: '#fff',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          )}

          {/* Remember Me & Forgot Password */}
          {mode === 'login' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  color: '#3B4252',
                  minHeight: '44px',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    margin: 0,
                    accentColor: '#1D4FD7'
                  }}
                />
                Ingat saya
              </label>
              <button
                type="button"
                onClick={() => setInfoModal('forgot')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1D4FD7',
                  cursor: 'pointer'
                }}
              >
                Lupa password?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              minHeight: '48px',
              border: 'none',
              borderRadius: '10px',
              background: loading ? '#4B74E0' : '#1D4FD7',
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: '14.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 1px 2px rgba(29, 79, 215, 0.35)',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading
              ? 'Memproses...'
              : mode === 'login'
              ? 'Login'
              : 'Buat Akun & Masuk'}
            {!loading && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center' }}>
          {mode === 'login' ? (
            <p style={{ margin: 0, fontSize: '13px', color: '#4A5468' }}>
              Belum memiliki akun?{' '}
              <button
                type="button"
                onClick={() => setInfoModal('accounts')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  color: '#1D4FD7',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Hubungi admin perusahaan
              </button>
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: '13px', color: '#4A5468' }}>
              Sudah memiliki akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  color: '#1D4FD7',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Kembali ke Login
              </button>
            </p>
          )}
        </div>
      </main>

      {/* Info / Demo Accounts / Register Modal */}
      {infoModal && (
        <div
          onClick={() => setInfoModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 50
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '400px',
              background: '#fff',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 24px 60px rgba(8, 22, 70, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
              {infoModal === 'forgot'
                ? 'Reset Password Akun'
                : 'Akun Tim & Pendaftaran'}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#4A5468' }}>
              {infoModal === 'forgot'
                ? 'Untuk keamanan workspace perusahaan, silakan hubungi admin TSync untuk reset password, atau gunakan salah satu akun tim di bawah ini (password default: tsync123).'
                : 'Setiap anggota tim di TSync wajib memiliki akun. Anda dapat memilih akun tim yang sudah terdaftar (password: tsync123) atau mendaftarkan akun baru.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleSelectDemo(acc.email)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    background: '#F9FAFB',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                      {acc.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B7280' }}>
                      {acc.email} · {acc.role}
                    </div>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#1D4FD7' }}>
                    Pakai
                  </span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => {
                  setInfoModal(null);
                  setMode('register');
                  setError('');
                }}
                style={{
                  flex: 1,
                  height: '40px',
                  borderRadius: '10px',
                  border: '1px solid #1D4FD7',
                  background: '#fff',
                  color: '#1D4FD7',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Daftar Akun Baru
              </button>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                style={{
                  height: '40px',
                  padding: '0 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#F3F4F6',
                  color: '#374151',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
