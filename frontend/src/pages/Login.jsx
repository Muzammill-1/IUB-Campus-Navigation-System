import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight, Eye, EyeOff } from 'lucide-react';
import './pages.css';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { setError('Please fill in all fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await authAPI.login(username, password);
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Welcome back!');
      navigate('/map');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid username or password');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <motion.div 
        className="login-card-split"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* LEFT - Form */}
        <motion.div 
          className="login-card-left"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="login-card-header">
            <div className="login-card-logo">
              <MapPin size={22} color="#16a34a" />
              <span>IUB Navigato</span>
            </div>
            <h2>Welcome back</h2>
            <p>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label>Username</label>
              <div className="login-field-wrap">
                <UserIcon />
                <input type="text" placeholder="Username" value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} autoFocus />
              </div>
            </div>

            <div className="login-field">
              <label>Password</label>
              <div className="login-field-wrap">
                <LockIcon />
                <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
                <button type="button" className="login-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <motion.p className="login-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{error}</motion.p>}

            <motion.button 
              type="submit" 
              className="login-submit-btn" 
              disabled={loading} 
              whileHover={{ scale: 1.02, backgroundColor: '#16a34a' }} 
              whileTap={{ scale: 0.97 }}
            >
              {loading ? (
                <span className="login-spinner" />
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </motion.button>
          </form>

          <p className="login-card-link">Don't have an account? <Link to="/signup">Create one</Link></p>
        </motion.div>

        {/* RIGHT - Image */}
        <motion.div 
          className="login-card-right"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          <img src="/image1.png" alt="IUB Campus" />
          <div className="login-card-right-overlay" />
          <motion.div 
            className="login-card-right-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <p>Navigate your campus</p>
            <span>with precision.</span>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function UserIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="login-field-icon"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
}

function LockIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="login-field-icon"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}

export default Login;