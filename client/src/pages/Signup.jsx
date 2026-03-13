import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [terms, setTerms] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Added for responsiveness
  const { register } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setProfilePic(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) return setError('Passwords do not match');
    if (!terms) return setError('You must agree to the Terms of Service');

    setLoading(true);
    try {
      let imageUrl = profilePic ? preview : '';
      await register(name, email, password, imageUrl);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 selection:bg-orange-200 selection:text-black font-[Inter] flex flex-col relative overflow-x-hidden transition-colors">

      {/* Navbar */}
      <nav className="relative z-30 flex bg-[var(--ember-bg)] items-center justify-between border-b-4 border-ember-black px-6 md:px-8 py-4 md:py-6 max-w-8xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="size-8 md:size-10 bg-ember-orange border-2 border-ember-black flex items-center justify-center tactile-shadow">
            <span className="material-symbols-outlined text-white text-xl md:text-2xl">local_fire_department</span>
          </div>
          <span className="serif-header text-lg md:text-xl tracking-tighter uppercase">EMBERCHAT</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-12">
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

      <main className="flex-1 flex flex-col lg:grid lg:grid-cols-12 relative z-10">

        {/* Left Side: Branding (Hidden/Secondary on Mobile) */}
        <div className="hidden lg:flex lg:col-span-4 flex-col justify-center p-12 xl:p-20 border-r-4 border-ember-black bg-white dark:bg-zinc-800 relative overflow-hidden">
          <div className="relative z-10 mb-12">
            <div className="size-16 bg-ember-orange border-4 border-black flex items-center justify-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] mb-6">
              <span className="material-symbols-outlined text-white text-4xl">local_fire_department</span>
            </div>
            <h1 className="serif-header text-5xl xl:text-6xl leading-tight">
              The Heat <br />
              <span className="text-ember-orange italic drop-shadow-[3px_3px_0_rgba(0,0,0,1)]">is On!</span>
            </h1>
            <p className="mt-6 text-[10px] font-black uppercase tracking-widest leading-loose text-ember-muted">
              Join 10k+ embers already glowing in our tactile universe.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-zinc-700 ltactile-card p-3 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-ember-orange">bolt</span> Real-time
            </div>
            <div className="bg-white dark:bg-zinc-700 ltactile-card p-3 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-ember-orange">shield</span> Secure
            </div>
          </div>

          <div className="absolute bottom-12 left-12">
            <Link to="/login" className="text-[10px] font-black uppercase tracking-widest text-ember-muted hover:text-ember-orange flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined text-sm">west</span> Back to Login
            </Link>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:col-span-8 flex flex-col dot-grid justify-center py-12 px-6 md:px-12">
          <div className="w-full max-w-md mx-auto tactile-card bg-[#FDE6D2] dark:bg-zinc-900 p-8 md:p-10">
            <div className="mb-8 text-center">
              <h2 className="serif-header text-3xl md:text-4xl mb-1 leading-tight">Create Account</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ember-muted">Start your conversations</p>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-500 text-red-700 p-3 mb-6 font-bold text-xs uppercase">
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-5">
              <div className="space-y-4">
                {/* Profile Pic Upload */}
                <div className="space-y-2 text-center">
                  <div
                    onClick={() => fileInputRef.current.click()}
                    className="size-16 md:size-20 ltactile-card bg-white dark:bg-zinc-800 border-2 border-ember-black mx-auto cursor-pointer relative group overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    {preview ? (
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full group-hover:text-ember-orange text-ember-muted">
                        <span className="material-symbols-outlined text-2xl">add_a_photo</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[8px] font-black uppercase tracking-widest">Profile Picture (Optional)</p>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest">Handle</label>
                  <input
                    className="w-full tactile-input text-sm"
                    placeholder="Alex Ember"
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest">Email</label>
                  <input
                    className="w-full tactile-input text-sm"
                    placeholder="alex@ember.chat"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest">Password</label>
                    <input
                      className="w-full tactile-input text-sm"
                      placeholder="••••"
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest">Confirm</label>
                    <input
                      className="w-full tactile-input text-sm"
                      placeholder="••••"
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    className="size-5 border-2 border-black text-[#F97316] focus:ring-0 rounded-none cursor-pointer shrink-0"
                    id="terms"
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                  />
                  <label
                    className="text-[10px] font-black uppercase tracking-wide cursor-pointer select-none flex items-center gap-1"
                    htmlFor="terms"
                  >
                    I Accept the <span className="underline decoration-1">Terms & Conditions</span>
                  </label>
                </div>
              </div>

              <button disabled={loading} className="w-full tactile-button py-4 text-lg md:text-xl uppercase italic" type="submit">
                {loading ? 'Igniting...' : 'Join EmberChat'}
                <span className="material-symbols-outlined ml-2 font-black">bolt</span>
              </button>
            </form>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <OAuthButton icon="https://www.svgrepo.com/show/475656/google-color.svg" label="Google" href="/api/auth/google" />
              <OAuthButton icon="code" isMaterial label="Github" href="/api/auth/github" />
            </div>

            <p className="mt-8 text-center lg:hidden">
              <Link to="/login" className="text-[10px] font-black uppercase tracking-widest text-ember-orange">Already have an account? Login</Link>
            </p>
          </div>
        </div>
      </main>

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

// Reusable OAuth Button Component
function OAuthButton({ icon, label, href, isMaterial }) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  return (
    <a
      href={`${baseUrl}${href}`}
      className="flex items-center justify-center gap-2 py-3 border-2 border-ember-black font-black text-[9px] uppercase bg-white dark:bg-zinc-800 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:text-white transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
    >
      {isMaterial ? <span className="material-symbols-outlined text-base">{icon}</span> : <img src={icon} alt={label} className="w-3.5 h-3.5" />}
      {label}
    </a>
  );
}

export default Signup;