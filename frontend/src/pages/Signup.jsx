import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight, Eye, EyeOff, Mail, User } from 'lucide-react';
import './pages.css';

function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password } = form;
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters'); return;
    }
    setLoading(true); setError('');
    try {
      const res = await authAPI.register(username, email, password);
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Account created!');
      navigate('/map');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="signup-page">
      <motion.div 
        className="signup-card-split"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* LEFT - Form */}
        <motion.div 
          className="signup-card-left"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="signup-card-header">
            <div className="signup-card-logo">
              <MapPin size={22} color="#16a34a" />
              <span>IUB Navigato</span>
            </div>
            <h2>Create account</h2>
            <p>Start navigating your campus today</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="signup-field">
              <label>Username</label>
              <div className="signup-field-wrap">
                <User size={18} color="#94a3b8" className="signup-field-icon" />
                <input type="text" placeholder="Username" value={form.username} onChange={(e) => handleChange('username', e.target.value)} autoFocus />
              </div>
            </div>

            <div className="signup-field">
              <label>Email</label>
              <div className="signup-field-wrap">
                <Mail size={18} color="#94a3b8" className="signup-field-icon" />
                <input type="email" placeholder="Email address" value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
              </div>
            </div>

            <div className="signup-field">
              <label>Password</label>
              <div className="signup-field-wrap">
                <LockIcon />
                <input type={showPassword ? 'text' : 'password'} placeholder="Password (min 6 chars)" value={form.password} onChange={(e) => handleChange('password', e.target.value)} />
                <button type="button" className="signup-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <motion.p className="signup-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{error}</motion.p>}

            <motion.button 
              type="submit" 
              className="signup-submit-btn" 
              disabled={loading} 
              whileHover={{ scale: 1.02, backgroundColor: '#16a34a' }} 
              whileTap={{ scale: 0.97 }}
            >
              {loading ? (
                <span className="signup-spinner" />
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </motion.button>
          </form>

          <p className="signup-card-link">Already have an account? <Link to="/login">Sign in</Link></p>
        </motion.div>

        {/* RIGHT - Image */}
        <motion.div 
          className="signup-card-right"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          <img src="/iub-hero.jpg" alt="IUB Campus" />
          <div className="signup-card-right-overlay" />
          <motion.div 
            className="signup-card-right-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <p>Start exploring</p>
            <span>IUB Campus today.</span>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function LockIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="signup-field-icon"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}

export default Signup;