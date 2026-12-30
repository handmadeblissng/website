import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Lock, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FormField, inputBaseClasses } from './ui/FormField';
import {
  FieldErrors,
  getPasswordStrength,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validation';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, authReason, closeAuthModal, login, signup } =
    useStore();

  const [mode, setMode] = useState<'login' | 'signup'>(authModalMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (authModalOpen) {
      setMode(authModalMode);
      setErrors({});
      setFormError(null);
      setPassword('');
      setConfirmPassword('');
    }
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, closeAuthModal]);

  const strength = getPasswordStrength(password);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setErrors({});
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === 'login') {
      const nextErrors: FieldErrors = {
        email: validateEmail(email),
        password: validatePassword(password, false),
      };
      const clean = Object.fromEntries(
        Object.entries(nextErrors).filter(([, v]) => Boolean(v))
      );
      setErrors(clean);
      if (Object.keys(clean).length > 0) return;

      const res = login(email, password);
      if (!res.ok) setFormError(res.error ?? 'Unable to sign in.');
      return;
    }

    const nextErrors: FieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password, true),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };
    const clean = Object.fromEntries(
      Object.entries(nextErrors).filter(([, v]) => Boolean(v))
    );
    setErrors(clean);
    if (Object.keys(clean).length > 0) return;

    const res = signup(fullName, email, phone, password);
    if (!res.ok) setFormError(res.error ?? 'Unable to create account.');
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (formError) setFormError(null);
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={mode === 'login' ? 'Sign In' : 'Create Account'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="absolute inset-0 bg-[#3d1218]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl border border-[#c7b7a3] bg-[#E8d8c4] text-[#561c24] shadow-2xl"
          >
            {/* Header */}
            <div className="relative bg-[#561c24] px-5 py-5 sm:px-6 sm:py-6 text-center text-[#E8d8c4]">
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close sign in dialog"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#c7b7a3]/35 text-[#E8d8c4] hover:bg-[#6d2932]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#c7b7a3]/45 bg-[#6d2932]">
                <Lock className="h-4 w-4" />
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.04em]">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="mt-1 font-serif italic text-xs text-[#c7b7a3]">
                HANDMADE BLISS &bull; Member Account
              </p>

              {/* Mode Switch Tabs */}
              <div className="mt-5 grid grid-cols-2 rounded-full bg-[#3d1218]/65 p-1">
                {(['login', 'signup'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => switchMode(tab)}
                    className={`rounded-full py-2 text-xs font-semibold tracking-[0.14em] uppercase transition ${
                      mode === tab
                        ? 'bg-[#E8d8c4] text-[#561c24] shadow'
                        : 'text-[#c7b7a3] hover:text-[#E8d8c4]'
                    }`}
                  >
                    {tab === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4">
              {authReason && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#6d2932]/30 bg-[#6d2932]/10 px-4 py-3 text-xs font-medium text-[#561c24]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#6d2932]" />
                  <span>{authReason}</span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl bg-[#561c24] px-4 py-3 text-xs font-medium text-[#E8d8c4]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {mode === 'signup' && (
                <FormField label="Full Name" required error={errors.fullName}>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="Enter your full name"
                    className={inputBaseClasses(Boolean(errors.fullName))}
                    autoComplete="name"
                  />
                </FormField>
              )}

              <FormField label="Email Address" required error={errors.email}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="you@example.com"
                  className={inputBaseClasses(Boolean(errors.email))}
                  autoComplete="email"
                />
              </FormField>

              {mode === 'signup' && (
                <FormField
                  label="Mobile Number"
                  required
                  error={errors.phone}
                  hint="10-digit Indian mobile number for order updates."
                >
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    placeholder="+91 98765 43210"
                    className={inputBaseClasses(Boolean(errors.phone))}
                    autoComplete="tel"
                  />
                </FormField>
              )}

              <FormField label="Password" required error={errors.password}>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    placeholder={
                      mode === 'signup' ? 'Min 6 chars with letter & number' : 'Enter your password'
                    }
                    className={`${inputBaseClasses(Boolean(errors.password))} pr-11`}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => !p)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6d2932] hover:text-[#561c24]"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {mode === 'signup' && password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex flex-1 gap-1">
                      {[1, 2, 3, 4].map((lvl) => (
                        <span
                          key={lvl}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength.score >= lvl ? 'bg-[#561c24]' : 'bg-[#c7b7a3]/60'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                      {strength.label}
                    </span>
                  </div>
                )}
              </FormField>

              {mode === 'signup' && (
                <FormField label="Confirm Password" required error={errors.confirmPassword}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    className={inputBaseClasses(Boolean(errors.confirmPassword))}
                    autoComplete="new-password"
                  />
                </FormField>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#561c24] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#E8d8c4] shadow-lg shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-[0.98]"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>

              <p className="text-center text-xs text-[#6d2932]">
                {mode === 'login' ? (
                  <>
                    New to Handmade Bliss?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-[#561c24] underline underline-offset-4"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-[#561c24] underline underline-offset-4"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
