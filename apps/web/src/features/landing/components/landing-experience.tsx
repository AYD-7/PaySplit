'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { LoginModal } from '@/features/auth/components/login-modal';
import { RegistrationModal } from '@/features/auth/components/registration-modal';
import { HeroSection } from '@/features/landing/components/hero-section';
import { LandingNavbar } from '@/features/landing/components/landing-navbar';

type AuthView = 'login' | 'register';

export function LandingExperience() {
  const [activeAuthView, setActiveAuthView] = useState<AuthView | null>(null);
  const pendingAuthViewRef = useRef<AuthView | null>(null);
  const backgroundRef = useRef<HTMLElement>(null);
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const registerButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const requestedView = url.searchParams.get('auth');
    if (requestedView !== 'login' && requestedView !== 'register') return;

    url.searchParams.delete('auth');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    const frame = window.requestAnimationFrame(() => setActiveAuthView(requestedView));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const switchAuthView = useCallback((view: AuthView) => {
    pendingAuthViewRef.current = view;
    setActiveAuthView(null);
  }, []);

  const finishModalExit = useCallback(() => {
    const nextView = pendingAuthViewRef.current;
    pendingAuthViewRef.current = null;
    if (nextView) setActiveAuthView(nextView);
  }, []);

  return (
    <>
      <main className="min-h-svh bg-landing-background text-white" ref={backgroundRef}>
        <div className="flex min-h-svh w-full flex-col overflow-hidden bg-landing-background">
          <LandingNavbar
            onLoginClick={(trigger) => {
              loginButtonRef.current = trigger ?? null;
              pendingAuthViewRef.current = null;
              setActiveAuthView('login');
            }}
            onRegisterClick={(trigger) => {
              registerButtonRef.current = trigger ?? null;
              pendingAuthViewRef.current = null;
              setActiveAuthView('register');
            }}
          />
          <HeroSection />
        </div>
      </main>
      <LoginModal
        backgroundRef={backgroundRef}
        isOpen={activeAuthView === 'login'}
        onClose={() => setActiveAuthView(null)}
        onAfterExit={finishModalExit}
        onSwitchToRegistration={() => switchAuthView('register')}
        triggerRef={loginButtonRef}
      />
      <RegistrationModal
        backgroundRef={backgroundRef}
        isOpen={activeAuthView === 'register'}
        onClose={() => setActiveAuthView(null)}
        onAfterExit={finishModalExit}
        onSwitchToLogin={() => switchAuthView('login')}
        triggerRef={registerButtonRef}
      />
    </>
  );
}
