import React, { useState } from 'react';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  Menu,
  Palette,
  Play,
  Search,
  Sparkles,
  SunMoon,
  Clock,
  X,
} from 'lucide-react';
import manifest from '../../public/manifest.json';
import dashboardPreview from './assets/dashboard-preview.png';

const REPO_URL = 'https://github.com/Paim41/manifest';
const RELEASE_URL = `${REPO_URL}/releases/tag/v${manifest.version}`;
const PUBLIC_ZIP_URL = `${REPO_URL}/releases/download/v${manifest.version}/Manifest-v${manifest.version}-Public.zip`;
const THEMES_ZIP_URL = `${REPO_URL}/releases/download/v${manifest.version}/Manifest-Companion-Themes-v${manifest.version}.zip`;

const THEMES = [
  { id: 'platinum', folder: 'platinum', name: 'Manifest Platinum', accent: '#D4D4D8', desc: 'Brushed silver metal & diagonal carbon weave' },
  { id: 'acid-lime', folder: 'acid-racing', name: 'Manifest Acid Racing', accent: '#B6F51B', desc: 'Black carbon fibre with acid-green trim' },
  { id: 'redline', folder: 'redline', name: 'Manifest Crimson', accent: '#FF4141', desc: 'Volcanic basalt with glowing red fissures' },
  { id: 'electric-blue', folder: 'electric-blue', name: 'Manifest Electric Blue', accent: '#4285FF', desc: 'Futuristic blue circuit-board detailing' },
  { id: 'amber-gt', folder: 'amber-gt', name: 'Manifest Amber GT', accent: '#FFB326', desc: 'Industrial metal with amber illumination' },
  { id: 'ultraviolet', folder: 'ultraviolet', name: 'Manifest Ultraviolet', accent: '#A875FF', desc: 'Dark crystalline facets with purple glow' },
];

const FEATURES = [
  { icon: Sparkles, title: 'Personalized Signature Reveal', desc: 'Cinematic handwriting greeting over your blurred wallpaper with automatic 1.5s transition and zero clutter.' },
  { icon: ImageIcon, title: 'Static & Live Wallpapers', desc: 'Midnight Pass included out of the box plus local import for 4K JPEG, PNG, WebP, AVIF, MP4, or WebM files.' },
  { icon: Palette, title: 'Adaptive Accent Colours', desc: 'Switch between six precision accents that drive clock outlines, glows, glass tint, and active highlights.' },
  { icon: Layers, title: 'Tactical Glassmorphism', desc: 'Fine-tune opacity, blur, tint, and subtle border glow with shared dark glass tokens.' },
  { icon: Globe, title: 'Authentic Shortcut Icons', desc: '90-entry catalogue with 82 reviewed offline brand icons, monograms, and optional cached favicon fallback.' },
  { icon: LayoutDashboard, title: 'Customizable Dashboard', desc: 'Toggle every dashboard component and adjust clock size, search width, columns, spacing, and layout.' },
  { icon: Clock, title: 'Clock & Date Personalization', desc: '12/24-hour formatting, optional seconds, and long, short, or numeric dates with bundled local fonts.' },
  { icon: Search, title: 'Multi-Engine Search', desc: 'Search directly with Google, Bing, Brave, DuckDuckGo, or Startpage — or navigate straight to any URL.' },
  { icon: Gauge, title: 'Performance Modes', desc: 'Eco (poster fallback), Balanced, and Visual (ambient cursor glow) modes built for low overhead.' },
  { icon: Lock, title: 'Local-First Preferences', desc: 'All settings stay in local storage and media lives in IndexedDB. No backend, no tracking, no accounts.' },
  { icon: SunMoon, title: 'Reduced-Motion Support', desc: 'Respects system prefers-reduced-motion automatically and lets you pause animations anytime.' },
  { icon: Download, title: 'Six Textured Chrome Themes', desc: 'Companion browser themes style your tab strip, toolbar, and bookmarks bar without replacing your New Tab.' },
];

export function Landing({ onOpenDemo }: { onOpenDemo: () => void }) {
  const [accent, setAccent] = useState('#D4D4D8');
  const [activeTheme, setActiveTheme] = useState('platinum');
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="site" style={{ '--site-accent': accent } as React.CSSProperties}>
      <div className="site-grid" aria-hidden="true" />

      <header className="site-nav">
        <a className="site-brand" href="#top" aria-label="Manifest home">
          <span className="wordmark" />
        </a>
        <button
          type="button"
          className="site-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <nav className={`site-links${menuOpen ? ' open' : ''}`} aria-label="Primary navigation">
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#themes" onClick={() => setMenuOpen(false)}>Themes</a>
          <a href="/demo" onClick={(e) => { e.preventDefault(); setMenuOpen(false); onOpenDemo(); }}>Live Demo</a>
          <a href="#installation" onClick={() => setMenuOpen(false)}>Installation</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
          <a className="site-nav-cta" href={PUBLIC_ZIP_URL} target="_blank" rel="noreferrer">
            <Download size={14} /> Download
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="site-section site-hero">
          <div className="hero-badge">
            <i /> MANIFEST V{manifest.version} · OPEN SOURCE
          </div>
          <h1>Your browser. Your identity.</h1>
          <p className="hero-sub">
            A customizable, local-first Chrome New Tab experience built around your style, your workflow, and your preferences.
          </p>
          <div className="hero-actions">
            <a className="btn-primary" href={PUBLIC_ZIP_URL} target="_blank" rel="noreferrer">
              <Download size={16} /> Download Manifest v{manifest.version}
            </a>
            <a className="btn-secondary" href="/demo" onClick={(e) => { e.preventDefault(); onOpenDemo(); }}>
              <Play size={16} /> Try Live Demo
            </a>
            <a className="btn-ghost" href={REPO_URL} target="_blank" rel="noreferrer">
              View on GitHub <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="hero-frame">
            <div className="hero-frame-bar">
              <div className="hero-dots" aria-hidden="true"><span /><span /><span /></div>
              <div className="hero-url">chrome://newtab</div>
              <span style={{ width: 39 }} aria-hidden="true" />
            </div>
            <img src={dashboardPreview} alt="Manifest V1.3.0 dashboard running inside Chrome" />
          </div>
        </section>

        <section className="site-section" id="features">
          <div className="section-head">
            <div className="section-eyebrow">Capabilities</div>
            <h2>Built for speed, identity, and control.</h2>
            <p>Every feature runs locally inside your browser using React, TypeScript, Vite, Chrome Manifest V3, and IndexedDB.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <article className="feature-card" key={title}>
                <div className="feature-icon"><Icon size={18} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section" id="themes">
          <div className="section-head">
            <div className="section-eyebrow">Textured Companion Themes</div>
            <h2>Six precision finishes for Chrome.</h2>
            <p>Select a theme below to preview its accent across this page. Native Chrome companion themes are packaged separately and installed manually via Developer Mode.</p>
          </div>
          <div className="themes-grid">
            {THEMES.map((theme) => {
              const isActive = activeTheme === theme.id;
              return (
                <article
                  key={theme.id}
                  className={`site-theme-card${isActive ? ' active' : ''}`}
                  style={{ '--card-accent': theme.accent } as React.CSSProperties}
                >
                  <div
                    className="site-theme-preview"
                    style={{ backgroundImage: `url('/theme-previews/${theme.folder}.webp')` }}
                    aria-label={`${theme.name} texture preview`}
                  />
                  <div className="site-theme-head">
                    <span className="site-theme-dot" />
                    <h3>{theme.name}</h3>
                  </div>
                  <small>{theme.desc}</small>
                  <div className="site-theme-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTheme(theme.id);
                        setAccent(theme.accent);
                      }}
                    >
                      {isActive ? 'Previewing' : 'Preview Accent'}
                    </button>
                    <a href={THEMES_ZIP_URL} target="_blank" rel="noreferrer">
                      Get Theme <ExternalLink size={12} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="theme-note">
            Note: Websites and Chrome extensions cannot modify Chrome's native browser theme automatically. Download the companion themes ZIP and load your preferred folder in <code>chrome://extensions</code>.
          </p>
        </section>

        <section className="site-section" id="wallpapers">
          <div className="section-head">
            <div className="section-eyebrow">Wallpapers</div>
            <h2>Lightweight default, your media locally.</h2>
          </div>
          <div className="wallpaper-showcase">
            <img src="/wallpapers/midnight-pass.svg" alt="Midnight Pass original Manifest wallpaper" loading="lazy" />
            <div>
              <h3 style={{ marginTop: 0, fontSize: 22 }}>Midnight Pass</h3>
              <p style={{ color: 'var(--site-muted)', lineHeight: 1.6 }}>
                The public release ships with <strong>Midnight Pass</strong>, an original MIT-licensed scalable vector wallpaper built for crisp dark contrast and instant first paint.
              </p>
              <p style={{ color: 'var(--site-muted)', lineHeight: 1.6 }}>
                Prefer custom static or live 4K video wallpapers? Upload JPEG, PNG, WebP, AVIF, MP4, or WebM files (up to 50 MB) straight into Manifest's local IndexedDB library — nothing ever leaves your device.
              </p>
              <a className="btn-secondary" href="/demo" onClick={(e) => { e.preventDefault(); onOpenDemo(); }}>
                <Play size={15} /> Try It in Live Demo
              </a>
            </div>
          </div>
        </section>

        <section className="site-section" id="installation">
          <div className="section-head">
            <div className="section-eyebrow">Installation</div>
            <h2>Get running in under a minute.</h2>
            <p>Keep your extracted extension and theme folders in a permanent location so Chrome can load them after restarts. Available via GitHub Releases (unpacked extension workflow).</p>
          </div>
          <div className="install-grid">
            <div className="install-card">
              <h3>Manifest Extension (Public Build)</h3>
              <ol>
                <li>Download <code>Manifest-v{manifest.version}-Public.zip</code>.</li>
                <li>Extract the ZIP to a permanent folder.</li>
                <li>Open <code>chrome://extensions/</code>.</li>
                <li>Enable <strong>Developer Mode</strong>.</li>
                <li>Select <strong>Load Unpacked</strong>.</li>
                <li>Select the extracted Manifest folder containing <code>manifest.json</code>.</li>
                <li>Open a new tab and complete onboarding.</li>
              </ol>
              <a className="btn-primary" href={PUBLIC_ZIP_URL} target="_blank" rel="noreferrer">
                <Download size={15} /> Download Extension ZIP
              </a>
            </div>
            <div className="install-card">
              <h3>Textured Companion Themes</h3>
              <ol>
                <li>Download <code>Manifest-Companion-Themes-v{manifest.version}.zip</code>.</li>
                <li>Extract the archive to a permanent folder.</li>
                <li>Open <code>chrome://extensions/</code>.</li>
                <li>Enable <strong>Developer Mode</strong>.</li>
                <li>Select <strong>Load Unpacked</strong>.</li>
                <li>Choose one theme folder (<code>platinum</code>, <code>acid-racing</code>, <code>redline</code>, <code>electric-blue</code>, <code>amber-gt</code>, or <code>ultraviolet</code>).</li>
                <li>Match the dashboard accent inside Manifest Settings if desired.</li>
              </ol>
              <a className="btn-secondary" href={THEMES_ZIP_URL} target="_blank" rel="noreferrer">
                <Download size={15} /> Download Companion Themes
              </a>
              <p className="theme-note">
                To restore Chrome's default theme, open <code>chrome://settings/appearance</code> and click <strong>Reset to Default</strong>.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <strong style={{ color: 'var(--site-text)' }}>Manifest</strong> · Your browser. Your identity. · v{manifest.version} · Created by @paim41 · © 2026 Manifest
        </div>
        <div className="footer-links">
          <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
          <a href={RELEASE_URL} target="_blank" rel="noreferrer">Releases</a>
          <a href="#installation">Installation</a>
          <a href={`${REPO_URL}/blob/main/docs/PRIVACY.md`} target="_blank" rel="noreferrer">Privacy</a>
          <a href={`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer">MIT License</a>
        </div>
      </footer>
    </div>
  );
}
