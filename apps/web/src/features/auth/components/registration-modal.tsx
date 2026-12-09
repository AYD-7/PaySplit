'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiRequest } from '@/lib/api/client';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { KycStatus } from '@/features/kyc/types';

type RegistrationModalProps = {
  isOpen: boolean;
  backgroundRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSwitchToLogin: () => void;
  onAfterExit: () => void;
};

type RegistrationView = 'create' | 'verify' | 'welcome';
type AppUser = { email: string; id: string };

const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

/** Owns the create-account, email-code and trusted-status welcome screens. */
export function RegistrationModal({
  isOpen,
  backgroundRef,
  triggerRef,
  onClose,
  onSwitchToLogin,
  onAfterExit,
}: RegistrationModalProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [view, setView] = useState<RegistrationView>('create');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState<string[]>(Array(6).fill(''));
  const [user, setUser] = useState<AppUser | null>(null);
  const [kyc, setKyc] = useState<KycStatus | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isWorking, setIsWorking] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const backgroundState = useRef<{
    wasInert: boolean;
    ariaHidden: string | null;
    overflow: string;
  } | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);

  const close = useCallback(() => {
    if (isWorking) return;
    setIsClosing(true);
    onClose();
  }, [isWorking, onClose]);

  const finishVerifiedSession = useCallback(async () => {
    setIsWorking(true);
    setErrorMessage('');
    setView('welcome');
    try {
      const appUser = await apiRequest<AppUser>('/auth/me');
      const status = await apiRequest<KycStatus>('/kyc/status');
      setUser(appUser);
      setKyc(status);
      setView('welcome');
    } catch {
      setErrorMessage(
        'Your email was verified, but PaySplit could not load your account status. Check your connection and try again.',
      );
    } finally {
      setIsWorking(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const background = backgroundRef.current;
    if (!backgroundState.current) {
      backgroundState.current = {
        wasInert: background?.inert ?? false,
        ariaHidden: background?.getAttribute('aria-hidden') ?? null,
        overflow: document.body.style.overflow,
      };
    }
    if (background) {
      background.inert = true;
      background.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = 'hidden';
    if (view === 'create') firstNameRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isWorking) close();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled)',
      );
      const tabbable = Array.from(focusable).filter((element) => element.tabIndex >= 0);
      const first = tabbable.at(0);
      const last = tabbable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [backgroundRef, close, isOpen, isWorking, view]);

  useEffect(() => {
    if (!isOpen || resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [isOpen, resendSeconds]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const callbackError = new URLSearchParams(window.location.search).get('error');
    if (callbackError) {
      const message =
        callbackError === 'missing_code'
          ? 'The confirmation link is incomplete. Request a new email and try again.'
          : 'That confirmation link is invalid or expired. Request a new email and try again.';
      const timer = window.setTimeout(() => setErrorMessage(message), 0);
      window.history.replaceState(null, '', window.location.pathname);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(
    () => () => {
      const previous = backgroundState.current;
      if (backgroundRef.current) {
        backgroundRef.current.inert = previous?.wasInert ?? false;
        if (previous?.ariaHidden === null || !previous) {
          backgroundRef.current.removeAttribute('aria-hidden');
        } else {
          backgroundRef.current.setAttribute('aria-hidden', previous.ariaHidden);
        }
      }
      document.body.style.overflow = previous?.overflow ?? '';
    },
    [backgroundRef],
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getSupabaseBrowserClient()
      .auth.getUser()
      .then((result: { data: { user: User | null }; error: Error | null }) => {
        const { data, error } = result;
        if (!active || error || !data.user?.email_confirmed_at) return;
        setEmail(data.user.email ?? '');
        setFirstName(
          typeof data.user.user_metadata?.first_name === 'string'
            ? data.user.user_metadata.first_name
            : '',
        );
        setLastName(
          typeof data.user.user_metadata?.last_name === 'string'
            ? data.user.user_metadata.last_name
            : '',
        );
        void finishVerifiedSession();
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [finishVerifiedSession, isOpen]);

  const restoreBackground = () => {
    const previous = backgroundState.current;
    if (backgroundRef.current) {
      backgroundRef.current.inert = previous?.wasInert ?? false;
      if (previous?.ariaHidden === null || !previous) {
        backgroundRef.current.removeAttribute('aria-hidden');
      } else {
        backgroundRef.current.setAttribute('aria-hidden', previous.ariaHidden);
      }
    }
    document.body.style.overflow = previous?.overflow ?? '';
    backgroundState.current = null;
    if (isClosing) triggerRef.current?.focus();
  };

  const submitRegistration = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage('Enter your first and last name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setEmail(normalizedEmail);
    setIsWorking(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: true,
          data: { first_name: firstName.trim(), last_name: lastName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/?auth=register')}`,
        },
      });
      if (error) throw error;
      setCode(Array(6).fill(''));
      setResendSeconds(60);
      setStatusMessage('');
      setView('verify');
      window.setTimeout(() => codeRefs.current[0]?.focus(), 50);
    } catch {
      setErrorMessage(
        'We could not send a confirmation code. Check your email address and try again.',
      );
    } finally {
      setIsWorking(false);
    }
  };

  const verifyEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    const token = code.join('');
    if (token.length !== 6) {
      setErrorMessage('Enter the six-digit code from your email.');
      return;
    }
    setIsWorking(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.verifyOtp({
        email,
        token,
        type: 'email',
      });
      if (error) throw error;
      await finishVerifiedSession();
    } catch {
      setErrorMessage('That code is invalid or expired. Request a new code and try again.');
    } finally {
      setIsWorking(false);
    }
  };

  const resendCode = async () => {
    if (resendSeconds > 0 || isWorking) return;
    setErrorMessage('');
    setStatusMessage('');
    setIsWorking(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/?auth=register')}`,
        },
      });
      if (error) throw error;
      setResendSeconds(60);
      setStatusMessage('If this address needs confirmation, a new email is on its way.');
    } catch {
      setErrorMessage('We could not resend the code yet. Wait a moment and try again.');
      setResendSeconds(30);
    } finally {
      setIsWorking(false);
    }
  };

  const updateCode = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      const next = [...code];
      digits
        .slice(0, 6 - index)
        .split('')
        .forEach((digit, offset) => {
          next[index + offset] = digit;
        });
      setCode(next);
      codeRefs.current[Math.min(index + digits.length, 5)]?.focus();
      return;
    }
    const next = [...code];
    next[index] = digits;
    setCode(next);
    if (digits && index < 5) codeRefs.current[index + 1]?.focus();
  };

  const animation = reducedMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' as const };
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || 'there';
  const isApproved = kyc?.status === 'APPROVED';

  return (
    <AnimatePresence
      onExitComplete={() => {
        restoreBackground();
        onAfterExit();
      }}
    >
      {isOpen && (
        <motion.div
          {...overlayMotion}
          className="fixed inset-0 z-[210] flex items-center justify-center overflow-y-auto bg-black/65 px-4 py-[max(16px,env(safe-area-inset-top))] backdrop-blur-[5px] sm:px-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          transition={animation}
        >
          <motion.section
            key={view}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-labelledby="registration-title"
            aria-modal="true"
            className={`relative my-auto w-full rounded-[11px] bg-white text-[#111418] shadow-[0_22px_75px_#0007] ${view === 'welcome' ? 'max-w-[560px] px-5 py-7 sm:px-8' : 'max-w-[404px] px-3.5 py-3'}`}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            role="dialog"
            ref={dialogRef}
            transition={animation}
          >
            {view !== 'welcome' && (
              <button
                aria-label="Close create account"
                className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-sm text-[#667382] hover:text-[#111418] focus-visible:outline-2 focus-visible:outline-landing-blue"
                disabled={isWorking}
                onClick={close}
                type="button"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}

            {view === 'create' && (
              <>
                <BrandMark />
                <h1
                  className="mt-1 text-center text-[21px] font-medium leading-7"
                  id="registration-title"
                >
                  Create an account
                </h1>
                <p className="text-center text-[13px] leading-5 text-[#778391]">
                  Enter your details to create an account
                </p>
                <form className="mt-3 grid gap-2.5" noValidate onSubmit={submitRegistration}>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="grid gap-1 text-[13px] font-medium text-[#394656]">
                      First Name
                      <Input
                        autoComplete="given-name"
                        className="min-h-[42px] rounded-[7px] border-[#dfe5eb] px-2.5 py-2 text-[15px] placeholder:text-[#98a3af] focus:border-landing-blue focus:outline-2 focus:outline-[#28a8f233]"
                        maxLength={80}
                        onChange={(event) => setFirstName(event.target.value)}
                        placeholder="Enter first name"
                        ref={firstNameRef}
                        required
                        value={firstName}
                      />
                    </label>
                    <label className="grid gap-1 text-[13px] font-medium text-[#394656]">
                      Last Name
                      <Input
                        autoComplete="family-name"
                        className="min-h-[42px] rounded-[7px] border-[#dfe5eb] px-2.5 py-2 text-[15px] placeholder:text-[#98a3af] focus:border-landing-blue focus:outline-2 focus:outline-[#28a8f233]"
                        maxLength={80}
                        onChange={(event) => setLastName(event.target.value)}
                        placeholder="Enter last name"
                        required
                        value={lastName}
                      />
                    </label>
                  </div>
                  <label className="grid gap-1 text-[13px] font-medium text-[#394656]">
                    Email
                    <Input
                      autoComplete="email"
                      className="min-h-[42px] rounded-[7px] border-[#dfe5eb] px-2.5 py-2 text-[15px] placeholder:text-[#98a3af] focus:border-landing-blue focus:outline-2 focus:outline-[#28a8f233]"
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Enter your email address"
                      required
                      type="email"
                      value={email}
                    />
                  </label>
                  {errorMessage && (
                    <p className="text-[13px] text-danger" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  <Button
                    className="mt-1 min-h-[44px] rounded-[7px] bg-landing-blue text-[15px] font-medium hover:bg-landing-blue/90"
                    disabled={isWorking}
                  >
                    {isWorking ? 'Sending code…' : 'Confirm'}
                  </Button>
                </form>
                <p className="mt-3 text-center text-[13px] text-[#778391]">
                  Already have an account?{' '}
                  <button
                    className="text-[#168fd4] hover:underline"
                    disabled={isWorking}
                    onClick={onSwitchToLogin}
                    type="button"
                  >
                    Sign in
                  </button>
                </p>
              </>
            )}

            {view === 'verify' && (
              <>
                <BrandMark />
                <h1
                  className="mt-1 text-center text-[21px] font-medium leading-7"
                  id="registration-title"
                >
                  Please check your email
                </h1>
                <p className="text-center text-[13px] leading-5 text-[#778391]">
                  We&apos;ve sent a code to {maskEmail(email)}
                </p>
                <form className="mt-5 grid gap-2.5" noValidate onSubmit={verifyEmail}>
                  <div
                    aria-label="Six-digit email verification code"
                    className="mx-auto grid w-full max-w-[250px] grid-cols-6 gap-2"
                  >
                    {code.map((digit, index) => (
                      <input
                        aria-label={`Digit ${index + 1}`}
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        className="h-12 min-w-0 rounded-[6px] border border-[#dfe5eb] text-center text-[18px] text-[#111418] outline-none focus:border-landing-blue focus:ring-2 focus:ring-[#28a8f233]"
                        inputMode="numeric"
                        key={index}
                        maxLength={1}
                        onChange={(event) => updateCode(index, event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Backspace' && !code[index] && index > 0) {
                            codeRefs.current[index - 1]?.focus();
                          }
                        }}
                        onPaste={(event) => {
                          event.preventDefault();
                          updateCode(index, event.clipboardData.getData('text'));
                        }}
                        ref={(element) => {
                          codeRefs.current[index] = element;
                        }}
                        value={digit}
                      />
                    ))}
                  </div>
                  <p className="text-center text-[13px] text-[#778391]">
                    Didn&apos;t get a code?{' '}
                    <button
                      className="text-[#168fd4] underline disabled:cursor-wait disabled:text-[#98a3af]"
                      disabled={resendSeconds > 0 || isWorking}
                      onClick={() => void resendCode()}
                      type="button"
                    >
                      {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Click to resend'}
                    </button>
                  </p>
                  {statusMessage && (
                    <p className="text-center text-[13px] text-[#146c51]" role="status">
                      {statusMessage}
                    </p>
                  )}
                  {errorMessage && (
                    <p className="text-center text-[13px] text-danger" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  <Button
                    className="mt-1 min-h-[44px] rounded-[7px] bg-landing-blue text-[15px] font-medium hover:bg-landing-blue/90"
                    disabled={isWorking}
                  >
                    {isWorking ? 'Verifying…' : 'Verify email'}
                  </Button>
                </form>
                <p className="mt-3 text-center text-[13px] text-[#778391]">
                  Sent to {email}.{' '}
                  <button
                    className="text-[#168fd4] hover:underline"
                    onClick={() => setView('create')}
                    type="button"
                  >
                    Change email
                  </button>
                </p>
              </>
            )}

            {view === 'welcome' && (
              <>
                <div className="mx-auto mb-4 grid size-[84px] place-items-center rounded-full bg-[radial-gradient(circle,#fff_38%,#e7f5fd_39%,#fff_72%)]">
                  <div className="grid size-[54px] place-items-center rounded-full bg-[linear-gradient(145deg,#111c25,#28a8f2)] text-white shadow-[0_8px_20px_#28a8f255]">
                    <Check aria-hidden="true" className="size-8" strokeWidth={3.5} />
                  </div>
                </div>
                <h1 className="text-center text-[23px] font-semibold" id="registration-title">
                  Welcome to PaySplit, {displayName}
                </h1>
                <p className="mx-auto mt-1 max-w-[390px] text-center text-[14px] leading-[1.5] text-[#778391]">
                  Your email is verified. Complete identity verification and your setup checklist to
                  personalize your salary partitions.
                </p>
                {errorMessage && (
                  <div className="mt-3 text-center">
                    <p className="text-[13px] text-danger" role="alert">
                      {errorMessage}
                    </p>
                    <button
                      className="mt-1 text-[13px] text-[#168fd4] underline"
                      onClick={() => void finishVerifiedSession()}
                      type="button"
                    >
                      Refresh account status
                    </button>
                  </div>
                )}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <StatusStep
                    label="Step 1"
                    title="Profile & Identity Verification"
                    description={
                      isApproved ? 'Identity checks approved' : statusDescription(kyc?.status)
                    }
                  />
                  <StatusStep
                    label="Step 2"
                    title="Setup Checklist"
                    description="Income, vaults & rules"
                  />
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <Button
                    className="min-h-[44px] rounded-[7px] border border-[#dfe5eb] bg-white text-[14px] font-normal text-[#526171] hover:bg-[#f7f9fb]"
                    onClick={() => router.replace('/dashboard')}
                    variant="secondary"
                  >
                    Go to Dashboard
                  </Button>
                  <Button
                    className="min-h-[44px] rounded-[7px] bg-landing-blue text-[14px] font-medium hover:bg-landing-blue/90"
                    onClick={() => router.replace(isApproved ? '/dashboard?setup=1' : '/kyc')}
                  >
                    {isApproved ? 'Continue to Setup Checklist' : 'Continue to KYC'}
                  </Button>
                </div>
                {!user && !errorMessage && (
                  <p className="mt-3 text-center text-[13px] text-[#778391]" role="status">
                    Loading account status…
                  </p>
                )}
              </>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function BrandMark() {
  return (
    <Image
      alt="PaySplit logo"
      className="mx-auto mb-2 size-[23px]"
      height={48}
      src="/icons/logo-black.svg"
      width={48}
    />
  );
}

function StatusStep({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[10px] border border-[#e4e9ed] px-3 py-2.5">
      <span className="inline-block rounded-full bg-[#f2f4f6] px-2 py-0.5 text-[11px] text-[#667382]">
        {label}
      </span>
      <p className="mt-1 text-[14px] font-semibold text-[#26313b]">{title}</p>
      <p className="mt-0.5 text-[13px] leading-5 text-[#778391]">{description}</p>
    </div>
  );
}

function maskEmail(value: string) {
  const [name, domain] = value.split('@');
  if (!name || !domain) return value;
  return `${name.slice(0, 2)}${'•'.repeat(Math.min(Math.max(name.length - 2, 2), 6))}@${domain}`;
}

function statusDescription(status?: string | null) {
  switch (status) {
    case 'APPROVED':
      return 'Identity checks approved';
    case 'PENDING':
    case 'IN_PROGRESS':
    case 'REVIEW':
    case 'REQUIRES_REVIEW':
      return 'Verification in progress';
    case 'REJECTED':
      return 'Review required';
    case 'FAILED':
      return 'Please retry verification';
    default:
      return 'Identity verification';
  }
}
