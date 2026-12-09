'use client';

import { useRef, useState } from 'react';

import { LoginModal } from '@/features/auth/components/login-modal';
import { RegistrationModal } from '@/features/auth/components/registration-modal';
import { HeroSection } from '@/features/landing/components/hero-section';
import { LandingNavbar } from '@/features/landing/components/landing-navbar';

export function LandingExperience({
  initialAuthView = 'login',
}: {
  initialAuthView?: 'login' | 'register';
}) {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(initialAuthView === 'register');
  const backgroundRef = useRef<HTMLElement>(null);
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const registerButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <main className="min-h-svh bg-landing-background text-white" ref={backgroundRef}>
        <div className="flex min-h-svh w-full flex-col overflow-hidden bg-landing-background">
          <LandingNavbar
            onLoginClick={(trigger) => {
              loginButtonRef.current = trigger ?? null;
              setIsLoginOpen(true);
            }}
            onRegisterClick={(trigger) => {
              registerButtonRef.current = trigger ?? null;
              setIsRegistrationOpen(true);
            }}
          />
          <HeroSection />
        </div>
      </main>
      <LoginModal
        backgroundRef={backgroundRef}
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        triggerRef={loginButtonRef}
      />
      <RegistrationModal
        backgroundRef={backgroundRef}
        isOpen={isRegistrationOpen}
        onClose={() => setIsRegistrationOpen(false)}
        triggerRef={registerButtonRef}
      />
    </>
  );
}
