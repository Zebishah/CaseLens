'use client';

import Link from 'next/link';
import { AuthActionSpinner } from '../../components/AuthActionSpinner';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiError, api } from '../../lib/api';
import { queueAuthFeedback } from '../../lib/auth-feedback';
import { AuthShell } from '../../components/AuthShell';
import { ArrowIcon, SignalIcon, PasswordVisibilityIcon } from '../../components/landing/LandingIcons';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!checking && !loading && !demoLoading) return;
    const timer = window.setTimeout(() => setSlow(true), 3000);
    return () => { window.clearTimeout(timer); setSlow(false); };
  }, [checking, loading, demoLoading]);

  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get('reason');
    const launchDemo = new URLSearchParams(window.location.search).get('mode') === 'demo';
    if (reason === 'session-expired') {
      setNotice('Your access session ended. Sign in again to continue.');
    } else if (reason === 'password-changed') {
      setNotice('Your password was changed and all previous sessions ended. Sign in with your new password.');
    } else if (reason === 'signed-out') {
      setNotice('You have been signed out securely.');
    }

    void (launchDemo
      ? api.enterDemo().then(() => { queueAuthFeedback('demo-opened'); router.replace('/overview'); })
      : api.restoreSession({ quick: true }).then((session) => {
          if (session) {
            router.replace('/overview');
          }
        }))
      .catch((err: unknown) => {
        if (launchDemo) setError(err instanceof ApiError && (err.sleeping || err.status === 408 || err.status === 0) ? 'The service may still be starting. Please retry the demo below.' : 'The reviewer preview is temporarily unavailable. Please try again shortly.');
        else setNotice('We could not restore your session yet. You can sign in or open the demo below.');
      })
      .finally(() => setChecking(false));
  }, [router]);

  const submit = async () => {
    if (checking || loading || demoLoading) return;
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await api.login(email.trim(), password);
      queueAuthFeedback('signed-in');
      router.replace('/overview');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_VERIFICATION_REQUIRED') {
        // Credentials have already been validated by the backend.
        // Send the OTP before opening the dedicated verification screen.
        try {
          await api.resendVerification(email.trim(), password);
          router.replace(`/verify-email?email=${encodeURIComponent(email.trim())}&sent=1`);
        } catch {
          // The verification screen also provides a safe resend option.
          router.replace(`/verify-email?email=${encodeURIComponent(email.trim())}`);
        }
      } else if (err instanceof ApiError && err.status === 401) {
        setError('The email or password is incorrect.');
      } else if (err instanceof ApiError && (err.sleeping || err.status === 408 || err.status === 0)) {
        setError('The service is starting. Please try again in a moment.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
      }
    } finally {
      setLoading(false);
    }
  };

  const enterDemo = async () => {
    if (checking || loading || demoLoading) return;
    setError(null);
    setNotice(null);
    setDemoLoading(true);
    try {
      await api.enterDemo();
      queueAuthFeedback('demo-opened');
      router.replace('/overview');
    } catch (err) {
      setError(err instanceof ApiError && err.sleeping ? 'The demo service is starting. Please try again in a moment.' : 'The reviewer preview is temporarily unavailable. Please try again shortly.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-form-card">
        <p className="product-eyebrow">YOUR CASELENS WORKSPACE</p>
        <h1>Welcome back.</h1>
        <p className="auth-form-intro">Review HR cases from Intercom and email, match employees to the conversation, and check related case history.</p>
        {checking ? <div className="auth-notice" role="status"><AuthActionSpinner label="Connecting to CaseLens" /> {slow ? "The service may be waking up. Checking access…" : "Connecting to CaseLens…"}</div> : null}
        {(loading || demoLoading) && slow ? <div className="auth-notice" role="status">The service may be waking up. This can take about a minute. Your request is still in progress.</div> : null}
        {notice && !checking ? <div className="auth-notice" role="status">{notice}</div> : null}
        {error ? <div className="auth-error" role="alert">{error}</div> : null}
        <form className="auth-form" aria-busy={loading || checking || demoLoading} onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <label>Email address<input required type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(event) => { setEmail(event.target.value); }} /></label>
          <label>Password<span className="auth-password-field"><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} disabled={loading || demoLoading} onClick={() => setShowPassword(value => !value)}><PasswordVisibilityIcon visible={showPassword} /></button></span></label>
          <div className="auth-form-links"><span><SignalIcon type="shield" /> Protected workspace</span><Link href="/forgot-password">Forgot password?</Link></div>
          <button type="submit" disabled={loading || checking || demoLoading} className="product-primary-button">{loading ? <><AuthActionSpinner label="Signing in" /> Signing in…</> : <>Sign in to workspace <ArrowIcon /></>}</button>
        </form>
        <div className="auth-demo-option"><span className="auth-option-icon"><SignalIcon type="spark" /></span><div><h2>Explore the CaseLens reviewer preview</h2><p>Evaluating it for your team or reviewing the project? Explore real product behavior using synthetic cases.</p></div><button type="button" disabled={demoLoading || checking || loading} onClick={() => void enterDemo()} className="product-secondary-button">{demoLoading ? <><AuthActionSpinner label="Opening demo" /> Opening secure demo…</> : <>Open reviewer preview <ArrowIcon /></>}</button></div>
        <div className="auth-sales-link"><p>Bringing this to your organization?</p><Link href="/access?intent=customer">Request a product demo <ArrowIcon diagonal /></Link></div>
        <p className="auth-fine-print">Workspace accounts are invitation-based. Product demos use synthetic records; Intercom access is approved separately.</p>
      </div>
    </AuthShell>
  );
}
