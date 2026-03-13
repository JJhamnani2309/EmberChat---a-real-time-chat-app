import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Mobile menu state
  
  const { theme, toggleTheme } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();

  // Handle OAuth callback token
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
      localStorage.setItem('token', token);
      const completeOAuth = async () => {
        try {
          await api.get('/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          window.location.href = '/'; 
        } catch (err) {
          setError('OAuth login failed to fetch user profile');
        }
      };
      completeOAuth();
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 selection:bg-orange-200 selection:text-black text-ember-main font-[Inter] flex flex-col relative overflow-x-hidden transition-colors">
      <div className="absolute inset-0 dot-grid pointer-events-none opacity-40"></div>
      
      {/* Navbar */}
      <nav className="relative z-30 flex bg-[var(--ember-bg)] items-center justify-between border-b-4 border-ember-black px-6 md:px-8 py-4 md:py-6 max-w-8xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="size-8 md:size-10 bg-ember-orange border-2 border-ember-black flex items-center justify-center tactile-shadow">
            <span className="material-symbols-outlined text-white text-xl md:text-2xl">local_fire_department</span>
          </div>
          <span className="serif-header text-lg md:text-xl tracking-tighter uppercase">EMBERCHAT</span>
        </div>
        
        {/* Desktop Links */}
        <div className="hidden lg:flex items-center mr-32 gap-12">
          {['FEATURES', 'COMMUNITY', 'PRICING'].map((item) => (
            <a key={item} href={`/#${item.toLowerCase()}`} className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-colors">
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
          
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden size-10 flex items-center justify-center border-2 border-ember-black bg-white dark:bg-zinc-800">
             <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        {/* Mobile Dropdown */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-[var(--ember-bg)] border-b-4 border-ember-black flex flex-col p-6 gap-4 lg:hidden z-40 animate-in slide-in-from-top-2">
            {['FEATURES', 'COMMUNITY', 'PRICING'].map((item) => (
              <Link key={item} to={`/#${item.toLowerCase()}`} onClick={() => setIsMenuOpen(false)} className="text-sm font-black uppercase tracking-widest">
                {item}
              </Link>
            ))}
          </div>
        )}
      </nav>
      
      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center px-6 md:px-12 py-12">
        
        {/* LEFT COLUMN (Hidden on mobile) */}
        <div className="hidden lg:flex flex-col justify-center items-start space-y-8">
          <div className="size-16 md:size-20 bg-[var(--ember-peach)] border-2 border-ember-black flex items-center justify-center tactile-shadow">
             <span className="material-symbols-outlined text-4xl text-ember-main">auto_awesome</span>
          </div>

          <h1 className="text-5xl md:text-7xl xl:text-8xl serif-header leading-[0.85] tracking-tighter">
            Conversations <br />
            <span className="text-ember-orange italic drop-shadow-sm">Redefined.</span>
          </h1>

          <p className="text-lg text-ember-muted max-w-md font-bold italic leading-relaxed pt-2">
            A warm environment for your team's most eccentric ideas. Real-time, refined, and ready.
          </p>
        </div>

        {/* RIGHT COLUMN: Login Form Card */}
        <div className="flex justify-center lg:justify-end w-full">
          <div className="w-full max-w-md tactile-card bg-[#FDE6D2] dark:bg-zinc-900 p-8 md:p-10 relative">
            
            <div className="mb-8 md:mb-10 text-left">
              <h2 className="serif-header text-4xl md:text-5xl mb-3 leading-tight">Welcome Back</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ember-muted">Login to your dashboard</p>
            </div>
            
            {error && (
              <div className="bg-red-50 border-2 border-red-500 text-red-700 p-3 mb-6 font-bold text-xs uppercase tracking-tight">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] md:text-xs font-black uppercase tracking-widest" htmlFor="email">Email Address</label>
                <input
                  className="w-full tactile-input text-sm"
                  id="email"
                  placeholder="name@company.com"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] md:text-xs font-black uppercase tracking-widest" htmlFor="password">Password</label>
                  <a className="text-[10px] font-black uppercase text-ember-muted hover:text-ember-orange transition-colors" href="#">Forgot?</a>
                </div>
                <div className="relative">
                  <input
                    className="w-full tactile-input text-sm"
                    id="password"
                    placeholder="••••••••"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ember-muted hover:text-ember-main transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 py-1">
                <input className="size-5 border-2 border-ember-black text-ember-orange focus:ring-0 rounded-none cursor-pointer bg-white" id="remember" type="checkbox" />
                <label className="text-[10px] font-black uppercase tracking-wide cursor-pointer select-none" htmlFor="remember">Keep me logged in</label>
              </div>

              <button disabled={loading} className="w-full tactile-button py-4 text-lg md:text-xl italic" type="submit">
                {loading ? 'Stoking...' : 'Enter EmberChat'}
                <span className="material-symbols-outlined ml-2 font-black">arrow_forward</span>
              </button>
            </form>

            <div className="relative py-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-b-2 border-ember-black/10 dark:border-white/10"></span>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#FDE6D2] dark:bg-[var(--ember-bg-alt)] px-4 font-black uppercase text-[8px] text-ember-muted tracking-wider">Authorized access only</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OAuthButton icon="https://www.svgrepo.com/show/475656/google-color.svg" label="Google" href="/api/auth/google" />
              <OAuthButton icon="code" isMaterial label="Github" href="/api/auth/github" />
            </div>
            
            <p className="mt-8 md:mt-10 text-center text-[10px] md:text-[11px] font-black uppercase tracking-widest text-ember-muted">
              New user? 
              <Link className="text-ember-orange hover:text-orange-600 ml-2 border-b-2 border-ember-orange" to="/signup">Create account</Link>
            </p>
          </div>
        </div>
      </main>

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

// Small helper for OAuth buttons to clean up main JSX
function OAuthButton({ icon, label, href, isMaterial }) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  return (
    <a 
      href={`${baseUrl}${href}`}
      className="flex items-center justify-center gap-2 py-3 border-2 border-ember-black font-black text-[10px] uppercase text-ember-main hover:bg-black hover:text-white transition-all bg-white dark:bg-zinc-800 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none" 
    >
      {isMaterial ? (
        <span className="material-symbols-outlined text-lg">{icon}</span>
      ) : (
        <img src={icon} alt={label} className="w-4 h-4" />
      )}
      {label}
    </a>
  );
}

export default Login;