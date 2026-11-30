import { useState } from 'react';
import { BarChart3, Mail, Lock, User, Store, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useApp } from '@/store/AppContext';

type View = 'signin' | 'signup' | 'reset' | 'reset-sent';

const inputCls =
  'mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-3 text-sm text-navy-900 placeholder-navy-300 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all';

function AuthInput({
  label,
  id,
  icon: Icon,
  ...rest
}: {
  label: string;
  id: string;
  icon: typeof Mail;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-navy-700">
        {label}
      </label>
      <div className="relative">
        <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-300 mt-[3px]" />
        <input id={id} {...rest} className={inputCls + ' pl-10'} />
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

export default function Auth() {
  const { seedSampleData } = useApp();
  const [view, setView] = useState<View>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const friendly = (msg: string) => {
    if (msg.includes('Invalid login')) return 'Wrong email or password. Please try again.';
    if (msg.includes('already registered') || msg.includes('already exists'))
      return 'This email is already registered. Try signing in instead.';
    if (msg.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.';
    return msg;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase!.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) setError(friendly(err.message));
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error: err } = await supabase!.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    setBusy(false);
    if (err) {
      setError(friendly(err.message));
      return;
    }
    if (data.user) {
      await supabase!.from('profiles').upsert({
        id: data.user.id,
        email,
        owner_name: name || 'Owner',
        business_name: business || 'My Business',
      });
    }
    // Session may already be active (email confirmation off). The auth
    // listener in AppContext picks it up; nothing else to do here.
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase!.auth.resetPasswordForEmail(email);
    setBusy(false);
    if (err) setError(friendly(err.message));
    else setView('reset-sent');
  };

  const demoFill = () => {
    setEmail('demo@finova.app');
    setPassword('demo1234');
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
            <BarChart3 size={24} className="text-accent-400" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">FINOVA</span>
        </div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Your books,<br />kept honestly.
          </h1>
          <p className="mt-4 text-navy-200 max-w-md leading-relaxed">
            FINOVA keeps cash, credit, customers and suppliers in one clear set of
            books — built for Indian shopkeepers and traders.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-navy-100">
            {[
              'Know your real available cash, always',
              'Track who owes you and whom you owe',
              'Every rupee recorded, edited and explained',
            ].map((line) => (
              <li key={line} className="flex items-center gap-2.5">
                <CheckCircle2 size={17} className="text-accent-400 shrink-0" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-navy-300">Made for Indian businesses</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center">
              <BarChart3 size={19} className="text-accent-400" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-navy-900">FINOVA</span>
          </div>

          {view === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-navy-900">Welcome back</h2>
                <p className="text-sm text-navy-400 mt-1">Sign in to your account</p>
              </div>
              {error && <AuthError message={error} />}
              <AuthInput
                label="Email"
                id="email"
                icon={Mail}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <AuthInput
                label="Password"
                id="password"
                icon={Lock}
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-3 transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 size={17} className="animate-spin" />}
                Sign In
              </button>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => setView('reset')} className="font-medium text-navy-500 hover:text-navy-800">
                  Forgot password?
                </button>
                <button type="button" onClick={() => setView('signup')} className="font-semibold text-accent-600 hover:text-accent-700">
                  Create account
                </button>
              </div>
              <button
                type="button"
                onClick={demoFill}
                className="w-full text-xs text-navy-400 hover:text-navy-600 border border-navy-100 rounded-xl py-2.5 transition-colors"
              >
                Use demo credentials
              </button>
            </form>
          )}

          {view === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-navy-900">Create your account</h2>
                <p className="text-sm text-navy-400 mt-1">Start your books in a minute</p>
              </div>
              {error && <AuthError message={error} />}
              <AuthInput
                label="Your Name"
                id="name"
                icon={User}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Sharma"
              />
              <AuthInput
                label="Business Name"
                id="business"
                icon={Store}
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                placeholder="Sharma General Stores"
              />
              <AuthInput
                label="Email"
                id="su-email"
                icon={Mail}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <AuthInput
                label="Password"
                id="su-password"
                icon={Lock}
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-3 transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 size={17} className="animate-spin" />}
                Create Account
              </button>
              <button
                type="button"
                onClick={() => setView('signin')}
                className="w-full text-sm font-medium text-navy-500 hover:text-navy-800"
              >
                Already have an account? Sign in
              </button>
            </form>
          )}

          {view === 'reset' && (
            <form onSubmit={handleReset} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-navy-900">Reset password</h2>
                <p className="text-sm text-navy-400 mt-1">
                  Enter your email and we'll send you a reset link
                </p>
              </div>
              {error && <AuthError message={error} />}
              <AuthInput
                label="Email"
                id="rs-email"
                icon={Mail}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-3 transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 size={17} className="animate-spin" />}
                Send Reset Link
              </button>
              <button
                type="button"
                onClick={() => setView('signin')}
                className="w-full text-sm font-medium text-navy-500 hover:text-navy-800"
              >
                Back to sign in
              </button>
            </form>
          )}

          {view === 'reset-sent' && (
            <div className="card p-8 text-center">
              <Mail size={32} className="mx-auto text-accent-600" />
              <h2 className="mt-4 text-xl font-bold text-navy-900">Check your email</h2>
              <p className="mt-2 text-sm text-navy-500">
                We sent a password reset link to <strong>{email}</strong>.
              </p>
              <button
                onClick={() => setView('signin')}
                className="mt-6 text-sm font-semibold text-accent-600 hover:text-accent-700"
              >
                Back to sign in
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
