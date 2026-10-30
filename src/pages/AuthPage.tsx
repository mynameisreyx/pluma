import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Globe, Layers, Puzzle, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { userMessage } from '@/lib/errors';

type Mode = 'signin' | 'signup';

const highlights = [
  { icon: Globe, text: 'Run several brand sites from one dashboard' },
  { icon: Layers, text: 'Define your own content types without code' },
  { icon: Puzzle, text: 'Extend the CMS with no-code plugins' },
  { icon: ShieldCheck, text: 'Role-based access enforced by the database' },
];

export function AuthPage() {
  const { user, authReady } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authReady && user) return <Navigate to="/" replace />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || password.length < 8) {
      setError('Enter your email and a password of at least 8 characters.');
      return;
    }

    setSubmitting(true);
    const credentials = { email: email.trim(), password };
    const result =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);
    setSubmitting(false);

    if (result.error) {
      setError(
        mode === 'signin'
          ? userMessage(result.error, 'We could not sign you in. Please try again.')
          : 'We could not create your account. If you already have one, try signing in.'
      );
    }
  }

  const isSignIn = mode === 'signin';

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <span className="text-lg font-semibold">Studio CMS</span>
        </div>
        <div>
          <h2 className="text-3xl font-semibold leading-tight max-w-md">
            Everything your sites need, in one place.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-slate-300">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-slate-400">Your content stays private to your team.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm animate-fade-in">
          <h1 className="text-2xl font-semibold text-slate-900">
            {isSignIn ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            {isSignIn ? 'Sign in to manage your sites.' : 'Start building your first site in minutes.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input
                id="password"
                type="password"
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {!isSignIn && <p className="text-xs text-slate-500 mt-1.5">At least 8 characters.</p>}
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'Please wait...' : isSignIn ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="text-sm text-slate-600 mt-6 text-center">
            {isSignIn ? 'New here?' : 'Already have an account?'}{' '}
            <button
              type="button"
              className="font-medium text-blue-600 hover:text-blue-700"
              onClick={() => {
                setError(null);
                setMode(isSignIn ? 'signup' : 'signin');
              }}
            >
              {isSignIn ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
