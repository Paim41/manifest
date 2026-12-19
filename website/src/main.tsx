import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft } from 'lucide-react';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import './landing.css';
import { Landing } from './Landing';

function DemoHost({ onBack }: { onBack: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Manifest Live Demo';
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    void import('../../src/main').then(async ({ mountManifest }) => {
      if (cancelled || !containerRef.current) return;
      cleanup = await mountManifest(containerRef.current);
    });

    return () => {
      cancelled = true;
      cleanup?.();
      document.body.style.removeProperty('background-image');
      document.title = 'Manifest — Your browser. Your identity.';
    };
  }, []);

  return (
    <>
      <div ref={containerRef} />
      <a
        className="demo-back-pill"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onBack();
        }}
      >
        <ArrowLeft size={13} /> Back to Website
      </a>
    </>
  );
}

function WebsiteApp() {
  const [route, setRoute] = useState(() => (window.location.pathname.startsWith('/demo') ? '/demo' : '/'));

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname.startsWith('/demo') ? '/demo' : '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (next: string) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo(0, 0);
  };

  if (route === '/demo') {
    return <DemoHost onBack={() => navigate('/')} />;
  }
  return <Landing onOpenDemo={() => navigate('/demo')} />;
}

createRoot(document.getElementById('root')!).render(<WebsiteApp />);
