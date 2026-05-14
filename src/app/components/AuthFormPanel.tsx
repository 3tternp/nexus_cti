'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, Shield, Copy, Check, ArrowRight, ChevronLeft } from 'lucide-react';

type AuthMode = 'login' | 'signup' | 'totp';

interface LoginFormData {
  email: string;
  password: string;
  remember: boolean;
}

interface SignupFormData {
  name: string;
  email: string;
  org: string;
  role: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

interface DemoCredential {
  role: string;
  email: string;
  password: string;
}

const demoCredentials: DemoCredential[] = [
  { role: 'Admin', email: 'admin@nexus-cti.io', password: 'Nx$Admin2026!' },
  { role: 'Analyst', email: 'analyst@nexus-cti.io', password: 'Nx$SOC2026!' },
  { role: 'Read-Only', email: 'readonly@nexus-cti.io', password: 'Nx$View2026!' },
];

export default function AuthFormPanel() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [totpValue, setTotpValue] = useState('');
  const [totpError, setTotpError] = useState('');
  const router = useRouter();

  const loginForm = useForm<LoginFormData>({ defaultValues: { email: '', password: '', remember: false } });
  const signupForm = useForm<SignupFormData>();

  const handleCopy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const autofillCredential = (cred: DemoCredential) => {
    loginForm.setValue('email', cred.email);
    loginForm.setValue('password', cred.password);
  };

  const onLoginSubmit = async (data: LoginFormData) => {
    const validCred = demoCredentials.find(c => c.email === data.email && c.password === data.password);
    if (!validCred) {
      loginForm.setError('email', { message: 'Invalid credentials — use the demo accounts below to sign in' });
      return;
    }
    setIsLoading(true);
    // Backend integration point: POST /api/auth/login { email, password }
    await new Promise(r => setTimeout(r, 1200));
    setIsLoading(false);
    setMode('totp');
  };

  const onSignupSubmit = async (data: SignupFormData) => {
    if (data.password !== data.confirmPassword) {
      signupForm.setError('confirmPassword', { message: 'Passwords do not match' });
      return;
    }
    setIsLoading(true);
    // Backend integration point: POST /api/auth/register
    await new Promise(r => setTimeout(r, 1400));
    setIsLoading(false);
    setMode('totp');
  };

  const handleTotpSubmit = async () => {
    if (totpValue.length !== 6) {
      setTotpError('Enter the 6-digit code from your authenticator app');
      return;
    }
    setIsLoading(true);
    // Backend integration point: POST /api/auth/totp/verify { token: totpValue }
    await new Promise(r => setTimeout(r, 1000));
    setIsLoading(false);
    router.push('/threat-intelligence-dashboard');
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-12 overflow-y-auto">
      <div className="w-full max-w-md">

        {/* Mode: TOTP */}
        {mode === 'totp' && (
          <div className="fade-in space-y-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Shield size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Two-Factor Authentication</h2>
                <p className="text-xs text-muted-foreground">Enter your TOTP code to continue</p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-primary/5 border border-primary/15">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Open your authenticator app (Google Authenticator, Authy, or 1Password) and enter the 6-digit code for <span className="text-primary font-mono-data">nexus-cti.io</span>.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Authentication Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={totpValue}
                onChange={(e) => { setTotpValue(e.target.value.replace(/\D/g, '')); setTotpError(''); }}
                placeholder="000000"
                className="w-full px-4 py-3 bg-input border border-border rounded-md text-foreground text-center text-2xl font-mono-data tracking-widest placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                aria-label="TOTP authentication code"
              />
              {totpError && <p className="mt-1.5 text-xs text-danger">{totpError}</p>}
              <p className="mt-2 text-xs text-muted-foreground">Code refreshes every 30 seconds</p>
            </div>

            <button
              onClick={handleTotpSubmit}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-primary text-primary-foreground font-semibold text-sm transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-primary/90"
            >
              {isLoading ? (
                <><Loader2 size={16} className="animate-spin" /> Verifying...</>
              ) : (
                <><span>Verify & Sign In</span><ArrowRight size={16} /></>
              )}
            </button>

            <button
              onClick={() => setMode('login')}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
            >
              <ChevronLeft size={12} /> Back to sign in
            </button>
          </div>
        )}

        {/* Mode: LOGIN */}
        {mode === 'login' && (
          <div className="fade-in">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-1">Sign in to NEXUS-CTI</h2>
              <p className="text-sm text-muted-foreground">Access your threat intelligence workspace</p>
            </div>

            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4" suppressHydrationWarning>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1.5">
                  Work Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  {...loginForm.register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                  })}
                  placeholder="analyst@yourorg.io"
                  className="w-full px-3.5 py-2.5 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1.5 text-xs text-danger">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
                    Password
                  </label>
                  <button type="button" className="text-xs text-primary hover:text-primary/80 transition-colors">
                    Forgot password?
                  </button>
                </div>
                <div className="relative" suppressHydrationWarning>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...loginForm.register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Password must be at least 8 characters' },
                    })}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1.5 text-xs text-danger">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  {...loginForm.register('remember')}
                  className="w-4 h-4 rounded border-border bg-input text-primary focus:ring-ring"
                />
                <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  Remember this device for 30 days
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-primary text-primary-foreground font-semibold text-sm transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-primary/90 mt-2"
              >
                {isLoading ? (
                  <><Loader2 size={16} className="animate-spin" /> Authenticating...</>
                ) : (
                  <><span>Sign In</span><ArrowRight size={16} /></>
                )}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Demo Credentials</p>
              <div className="space-y-2">
                {demoCredentials.map((cred) => (
                  <div
                    key={`cred-${cred.role}`}
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors group"
                  >
                    <span className="text-2xs font-semibold text-primary w-16 flex-shrink-0 uppercase tracking-wide">{cred.role}</span>
                    <span className="flex-1 text-xs text-muted-foreground font-mono-data truncate">{cred.email}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(cred.email, `email-${cred.role}`)}
                        className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100"
                        aria-label={`Copy ${cred.role} email`}
                      >
                        {copiedField === `email-${cred.role}` ? <Check size={11} className="text-success" /> : <Copy size={11} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => autofillCredential(cred)}
                        className="px-2 py-0.5 text-2xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded transition-colors opacity-0 group-hover:opacity-100"
                      >
                        Use
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              New to NEXUS-CTI?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Request access
              </button>
            </p>
          </div>
        )}

        {/* Mode: SIGNUP */}
        {mode === 'signup' && (
          <div className="fade-in">
            <button
              onClick={() => setMode('login')}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6"
            >
              <ChevronLeft size={12} /> Back to sign in
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-1">Request Platform Access</h2>
              <p className="text-sm text-muted-foreground">Your admin will approve and provision your workspace</p>
            </div>

            <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4" suppressHydrationWarning>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="signup-name" className="block text-sm font-medium text-foreground mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    {...signupForm.register('name', { required: 'Name is required' })}
                    placeholder="Marcus Reyes"
                    className="w-full px-3.5 py-2.5 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  />
                  {signupForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-danger">{signupForm.formState.errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="signup-role" className="block text-sm font-medium text-foreground mb-1.5">
                    Role
                  </label>
                  <select
                    id="signup-role"
                    {...signupForm.register('role', { required: 'Select a role' })}
                    className="w-full px-3.5 py-2.5 bg-input border border-border rounded-md text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  >
                    <option value="">Select...</option>
                    <option value="analyst">SOC Analyst</option>
                    <option value="hunter">Threat Hunter</option>
                    <option value="engineer">CTI Engineer</option>
                    <option value="manager">Security Manager</option>
                    <option value="readonly">Read-Only</option>
                  </select>
                  {signupForm.formState.errors.role && (
                    <p className="mt-1 text-xs text-danger">{signupForm.formState.errors.role.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-foreground mb-1.5">
                  Work Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  {...signupForm.register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                  })}
                  placeholder="you@yourorg.io"
                  className="w-full px-3.5 py-2.5 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
                {signupForm.formState.errors.email && (
                  <p className="mt-1.5 text-xs text-danger">{signupForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-org" className="block text-sm font-medium text-foreground mb-1.5">
                  Organization Name
                </label>
                <input
                  id="signup-org"
                  type="text"
                  {...signupForm.register('org', { required: 'Organization is required' })}
                  placeholder="ACME Corp"
                  className="w-full px-3.5 py-2.5 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
                {signupForm.formState.errors.org && (
                  <p className="mt-1.5 text-xs text-danger">{signupForm.formState.errors.org.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-foreground mb-1.5">
                  Password
                </label>
                <p className="text-xs text-muted-foreground mb-1.5">Min 12 chars, include uppercase, number, and special character</p>
                <div className="relative" suppressHydrationWarning>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    {...signupForm.register('password', {
                      required: 'Password is required',
                      minLength: { value: 12, message: 'Minimum 12 characters required' },
                      pattern: {
                        value: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/,
                        message: 'Must include uppercase, number, and special character',
                      },
                    })}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {signupForm.formState.errors.password && (
                  <p className="mt-1.5 text-xs text-danger">{signupForm.formState.errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-confirm" className="block text-sm font-medium text-foreground mb-1.5">
                  Confirm Password
                </label>
                <div className="relative" suppressHydrationWarning>
                  <input
                    id="signup-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...signupForm.register('confirmPassword', { required: 'Please confirm your password' })}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 bg-input border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {signupForm.formState.errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-danger">{signupForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="flex items-start gap-2">
                <input
                  id="terms"
                  type="checkbox"
                  {...signupForm.register('terms', { required: 'You must accept the terms' })}
                  className="w-4 h-4 mt-0.5 rounded border-border bg-input text-primary focus:ring-ring flex-shrink-0"
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">
                  I agree to the{' '}
                  <span className="text-primary hover:text-primary/80 cursor-pointer">Terms of Service</span>
                  {' '}and{' '}
                  <span className="text-primary hover:text-primary/80 cursor-pointer">Privacy Policy</span>
                </label>
              </div>
              {signupForm.formState.errors.terms && (
                <p className="text-xs text-danger">{signupForm.formState.errors.terms.message}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-primary text-primary-foreground font-semibold text-sm transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-primary/90"
              >
                {isLoading ? (
                  <><Loader2 size={16} className="animate-spin" /> Submitting Request...</>
                ) : (
                  <><span>Request Access</span><ArrowRight size={16} /></>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}