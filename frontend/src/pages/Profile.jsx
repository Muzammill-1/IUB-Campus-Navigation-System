/* eslint-disable no-empty */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/immutability */
/* eslint-disable no-unused-vars */
import  { useState, useEffect, useRef } from 'react';
import { authAPI, savedRoutesAPI } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  User, Mail, Building, Hash, MapPin, Clock, LogOut, Camera, Edit3, Save, X, Trash2,
  Phone, Calendar, Shield, Navigation, Footprints, Award, ChevronRight, Upload, Image
} from 'lucide-react';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ department: '', registration_number: '', phone_number: '' });
  const [avatar, setAvatar] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('access_token')) { navigate('/login'); return; }
    fetchProfile();
    fetchSavedRoutes();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setProfile(res.data);
      setForm({
        department: res.data.department || '',
        registration_number: res.data.registration_number || '',
        phone_number: res.data.phone_number || '',
      });
      const savedAvatar = localStorage.getItem('user_avatar');
      if (savedAvatar) setAvatar(savedAvatar);
    } catch (err) { toast.error('Failed to load profile'); }
  };

  const fetchSavedRoutes = async () => {
    try { const res = await savedRoutesAPI.getAll(); setRoutes(res.data); } catch (err) {}
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        localStorage.setItem('user_avatar', reader.result);
        setUploading(false);
        toast.success('Profile picture updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAvatar = () => {
    setAvatar(null);
    localStorage.removeItem('user_avatar');
    toast.success('Profile picture removed');
  };

  const handleSaveProfile = async () => {
    try {
     await fetch('http://localhost:8000/api/auth/profile/update/', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify(form),
      });
      toast.success('Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (err) { toast.error('Update failed'); }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
    toast.success('Logged out');
  };

  const handleDeleteRoute = (id) => {
    toast.success('Route removed');
    setRoutes(routes.filter(r => r.id !== id));
  };

  if (!profile) {
    return (
      <div className="profile-loading">
        <div className="profile-loader">
          <div className="profile-loader-ring" />
        </div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  const userInitial = profile.user?.username?.charAt(0)?.toUpperCase() || 'U';
  const totalDistance = routes.reduce((sum, r) => sum + (r.route_data?.total_distance || 0), 0);
  const memberSince = new Date(profile.user?.date_joined || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="profile-page">
      {/* Top Bar */}
      <div className="profile-topbar">
        <div className="profile-topbar-inner">
          <Link to="/" className="profile-logo">
            <MapPin size={20} color="#059669" />
            <span>IUB Navigation</span>
          </Link>
          <span className="profile-topbar-text">My Profile</span>
        </div>
      </div>

      <div className="profile-container">
        {/* Hero Card */}
        <div className="profile-hero-card">
          <div className="profile-hero-bg" />
          <div className="profile-hero-content">
            <div className="profile-avatar-wrapper">
              {avatar ? (
                <img src={avatar} alt="Profile" className="profile-avatar-img" />
              ) : (
                <div className="profile-avatar-placeholder">{userInitial}</div>
              )}
              <div className="profile-avatar-actions">
                <button className="profile-avatar-btn" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  <Camera size={14} /> Change
                </button>
                {avatar && (
                  <button className="profile-avatar-remove" onClick={removeAvatar}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" style={{ display: 'none' }} />
            </div>
            <h1 className="profile-hero-name">{profile.user?.username}</h1>
            <p className="profile-hero-email">{profile.user?.email}</p>
            <div className="profile-hero-badges">
              <span className="profile-badge"><Shield size={12} /> Verified Student</span>
              <span className="profile-badge"><Calendar size={12} /> Joined {memberSince}</span>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="profile-stats-row">
          {[
            { icon: <Footprints size={20} />, value: routes.length, label: 'Saved Routes' },
            { icon: <Navigation size={20} />, value: `${totalDistance}m`, label: 'Total Distance' },
            { icon: <Award size={20} />, value: 'Active', label: 'Account Status' },
          ].map((stat, i) => (
            <div key={i} className="profile-stat-card">
              <div className="profile-stat-icon">{stat.icon}</div>
              <div className="profile-stat-value">{stat.value}</div>
              <div className="profile-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          {[
            { id: 'info', label: 'Information', icon: <User size={16} /> },
            { id: 'routes', label: 'Routes', icon: <MapPin size={16} /> },
            { id: 'settings', label: 'Settings', icon: <Shield size={16} /> },
          ].map(tab => (
            <button
              key={tab.id}
              className={`profile-tab ${activeTab === tab.id ? 'profile-tab-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'info' && (
          <div className="profile-section-card animate-fadeIn">
            <div className="profile-section-header">
              <h3 className="profile-section-title">Personal Information</h3>
              {!editing ? (
                <button className="profile-edit-btn" onClick={() => setEditing(true)}>
                  <Edit3 size={14} /> Edit Profile
                </button>
              ) : (
                <div className="profile-edit-actions">
                  <button className="profile-save-btn" onClick={handleSaveProfile}>
                    <Save size={14} /> Save Changes
                  </button>
                  <button className="profile-cancel-btn" onClick={() => setEditing(false)}>
                    <X size={14} /> Cancel
                  </button>
                </div>
              )}
            </div>
            <div className="profile-info-grid">
              {[
                { icon: <User size={18} />, label: 'Username', value: profile.user?.username, locked: true },
                { icon: <Mail size={18} />, label: 'Email Address', value: profile.user?.email, locked: true },
                { icon: <Building size={18} />, label: 'Department', value: form.department, key: 'department', placeholder: 'e.g. Computer Science' },
                { icon: <Hash size={18} />, label: 'Registration Number', value: form.registration_number, key: 'registration_number', placeholder: 'e.g. 2024-CS-001' },
                { icon: <Phone size={18} />, label: 'Phone Number', value: form.phone_number, key: 'phone_number', placeholder: '+92 300 1234567' },
              ].map((item, i) => (
                <div key={i} className="profile-info-row">
                  <div className="profile-info-icon">{item.icon}</div>
                  <div className="profile-info-content">
                    <span className="profile-info-label">{item.label}</span>
                    {editing && !item.locked ? (
                      <input className="profile-info-input" value={form[item.key]} onChange={e => setForm({...form, [item.key]: e.target.value})} placeholder={item.placeholder} />
                    ) : (
                      <span className="profile-info-value">{item.value || '—'}</span>
                    )}
                  </div>
                  {item.locked && <LockBadge />}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'routes' && (
          <div className="profile-section-card animate-fadeIn">
            <div className="profile-section-header">
              <h3 className="profile-section-title">Saved Routes</h3>
              <Link to="/map" className="profile-new-route-btn">
                <Navigation size={14} /> New Route
              </Link>
            </div>
            {routes.length === 0 ? (
              <div className="profile-empty">
                <MapPin size={40} color="#d1d5db" />
                <h4>No saved routes</h4>
                <p>Start navigating to save your favorite paths.</p>
                <Link to="/map" className="profile-explore-btn">
                  <Navigation size={16} /> Explore Campus Map
                </Link>
              </div>
            ) : (
              <div className="profile-routes-list">
                {routes.map((route, i) => (
                  <div key={i} className="profile-route-card">
                    <div className="profile-route-left">
                      <div className="profile-route-dot" />
                      <div className="profile-route-path">
                        <div className="profile-route-name">{route.route_data?.start_location?.name || 'Start'}</div>
                        <div className="profile-route-to">{route.route_data?.end_location?.name || 'End'}</div>
                      </div>
                    </div>
                    <div className="profile-route-right">
                      <span className="profile-route-distance">{route.route_data?.total_distance || 0}m</span>
                      <span className="profile-route-time">{route.route_data?.estimated_time || '0 min'}</span>
                      <button className="profile-route-delete" onClick={() => handleDeleteRoute(route.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="profile-section-card animate-fadeIn">
            <h3 className="profile-section-title" style={{ marginBottom: 24 }}>Account Settings</h3>
            <div className="profile-settings-list">
              <div className="profile-setting-item">
                <div>
                  <div className="profile-setting-title">Sign Out</div>
                  <div className="profile-setting-desc">Logout from your account</div>
                </div>
                <button onClick={handleLogout} className="profile-setting-danger">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LockBadge() {
  return (
    <span style={{ fontSize: 11, color: '#94a3b8', background: '#f1f5f9', padding: '3px 8px', borderRadius: 6, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
      <Shield size={10} /> Locked
    </span>
  );
}

export default Profile;