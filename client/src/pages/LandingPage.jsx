import React, { useState } from 'react'; // Added useState
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Mobile menu state

  return (
    <div className="min-h-screen bg-ember-main selection:bg-orange-200 selection:text-black text-ember-main font-[Inter] flex flex-col transition-colors overflow-x-hidden">
      {/* Navbar */}
      <nav className="relative bg-[var(--ember-bg)] z-30 flex items-center justify-between border-b-4 border-ember-black px-6 md:px-8 py-4 md:py-6 max-w-8xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="size-8 md:size-10 bg-ember-orange border-2 border-ember-black flex items-center justify-center tactile-shadow">
            <span className="material-symbols-outlined text-white text-xl md:text-2xl">local_fire_department</span>
          </div>
          <span className="serif-header text-lg md:text-xl tracking-tighter uppercase">EMBERCHAT</span>
        </div>
        
        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-12">
          {['FEATURES', 'COMMUNITY', 'PRICING'].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-colors">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button onClick={toggleTheme} className="size-10 flex items-center justify-center text-ember-orange hover:bg-black/5 dark:hover:bg-white/5 rounded-full theme-toggle-animate">
            <span className="material-symbols-outlined text-2xl">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          
          {/* Mobile Menu Toggle */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden size-10 flex items-center justify-center border-2 border-ember-black bg-white dark:bg-zinc-800">
             <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
          </button>

          <Link to="/login" className="hidden sm:inline-flex tactile-button px-6 md:px-8 py-2.5 text-xs">LOGIN</Link>
        </div>

        {/* Mobile Dropdown */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-[var(--ember-bg)] border-b-4 border-ember-black flex flex-col p-6 gap-4 lg:hidden z-40 animate-in slide-in-from-top-2">
            {['FEATURES', 'COMMUNITY', 'PRICING'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setIsMenuOpen(false)} className="text-sm font-black uppercase tracking-widest">
                {item}
              </a>
            ))}
            <Link to="/login" className="tactile-button w-full py-4 text-xs">LOGIN</Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 bg-white dark:bg-zinc-900 flex flex-col lg:flex-row items-center justify-between w-full mx-auto px-6 md:px-12 py-12 lg:py-32 gap-12 lg:gap-16">
        <div className="flex-1 space-y-6 md:space-y-8 text-center lg:text-left">
          <div className="inline-block bg-[var(--ember-peach)] border-2 border-ember-black px-3 py-1 text-[10px] font-black uppercase tracking-widest text-ember-orange">
            NOW IN OPEN BETA
          </div>
          
          <div className="space-y-4">
            <h1 className="serif-header text-5xl sm:text-7xl md:text-8xl italic tracking-tighter uppercase leading-[0.9]">
                IGNITE <br />
              <span className="text-ember-orange italic">CONVERSATION</span>
            </h1>
            <p className="text-base md:text-lg font-bold text-ember-muted max-w-sm mx-auto lg:mx-0 leading-snug">
              A warm space for your most eccentric ideas. Let's leave the boring chats behind.
            </p>
          </div>

          <Link to="/login" className="tactile-button px-8 md:px-10 py-4 md:py-5 text-base md:text-lg w-full sm:w-auto">
            ENTER THE EMBER
          </Link>
        </div>

        <div className="flex-1 relative w-full max-w-2xl">
          <div className="relative z-10 bg-white dark:bg-zinc-800 border-4 border-ember-black p-2 rotate-2 tactile-shadow transition-transform hover:rotate-0 duration-500">
            <div className="aspect-video bg-stone-100 border-2 border-ember-black overflow-hidden relative">
               <img src="https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=1000" alt="App Preview" className="w-full h-full object-cover opacity-80"/>
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white dark:bg-zinc-800/90 border-2 border-ember-black p-4 tactile-shadow rotate-[-2deg]">
                     <span className="material-symbols-outlined text-3xl md:text-4xl text-ember-orange">local_fire_department</span>
                  </div>
               </div>
            </div>
          </div>
          <div className="absolute -bottom-4 -left-2 md:-bottom-6 md:-left-6 z-20 bg-[var(--ember-yellow)] border-2 border-ember-black px-4 md:px-6 py-2 md:py-3 font-black text-[10px] md:text-xs uppercase tracking-widest -rotate-6 tactile-shadow">
            NO BORING TALK!
          </div>
        </div>
      </section>

      {/* Features Heading */}
      <section id="features" className="relative z-10 px-6 md:px-8 py-16 md:py-24 dot-grid bg-[var(--ember-bg-alt)] border-y-4 border-ember-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center lg:text-left mb-12 md:mb-16">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-4">
              COZY CORNERS FOR <br className="hidden md:block" /> WILD IDEAS
            </h2>
            <p className="text-base md:text-lg font-bold text-ember-muted max-w-lg mx-auto lg:mx-0">
              Everything you need to spark a movement, or just a crazy group chat.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <FeatureCard 
              icon="grid_view" 
              title="BOLD BORDERS" 
              desc="Every element stands out with thick, confident strokes that demand attention."
              color="bg-ember-orange"
            />
            <FeatureCard 
              icon="auto_awesome" 
              title="WARM VIBES" 
              desc="A cream-colored grid background keeps things grounded while your ideas fly high."
              color="bg-[var(--ember-yellow-pale)]"
            />
            <div className="sm:col-span-2 lg:col-span-1">
              <FeatureCard 
                icon="psychology" 
                title="ECCENTRIC SPACES" 
                desc="Tools built specifically for the most unusual, creative, and eccentric conversations."
                color="bg-black"
                isDark
              />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative bg-white dark:bg-zinc-900 z-10 px-6 py-24 md:py-32 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto relative">
          <div className="absolute -top-10 right-0 md:-top-12 md:-right-4 size-12 md:size-16 bg-ember-orange border-2 border-ember-black flex items-center justify-center tactile-shadow rotate-12 animate-bounce">
            <span className="material-symbols-outlined text-white text-2xl md:text-3xl">celebration</span>
          </div>
          <h2 className="serif-header text-4xl md:text-7xl italic uppercase tracking-tighter leading-[0.9] mb-8">
            READY TO START <br /> THE FIRE?
          </h2>
          <Link to="/login" className="tactile-button px-10 py-5 md:px-12 md:py-6 text-lg md:text-xl w-full sm:w-auto">
            ENTER THE EMBER
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-20 bg-[var(--ember-bg)] border-t-4 border-ember-black px-6 md:px-8 py-10 mt-auto">
        <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="flex items-center gap-3 opacity-80">
            <div className="size-6 bg-black border border-white/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[14px]">local_fire_department</span>
            </div>
            <span className="serif-header text-sm tracking-tighter uppercase">EMBERCHAT</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 md:gap-8">
            {['PRIVACY', 'TERMS', 'TWITTER', 'DISCORD'].map(link => (
              <a key={link} href="#" className="text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 transition-colors">{link}</a>
            ))}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-ember-muted">
            © 2026 EmberChat.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Helper Component for Features
function FeatureCard({ icon, title, desc, color, isDark }) {
  return (
    <div className="ltactile-card p-6 md:p-8 bg-white dark:bg-zinc-800 h-full">
      <div className={`size-12 ${color} border-2 border-ember-black flex items-center justify-center mb-6 tactile-shadow`}>
        <span className={`material-symbols-outlined ${isDark ? 'text-white' : ''}`}>{icon}</span>
      </div>
      <h3 className="text-xl font-black uppercase tracking-tight mb-3">{title}</h3>
      <p className="text-xs font-bold text-ember-muted leading-relaxed uppercase tracking-wider">
        {desc}
      </p>
    </div>
  );
}

export default LandingPage;