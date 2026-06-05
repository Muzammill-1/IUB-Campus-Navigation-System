import { Link } from 'react-router-dom';
import { Navigation, Search, MapPin, Clock, Smartphone, Shield, ArrowRight, User } from 'lucide-react';
import { motion } from 'framer-motion';
import './pages.css';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } }
};

// eslint-disable-next-line no-unused-vars
const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
};

function Home() {
  return (
    <div className="home-page">

      {/* ── HERO ── */}
      <section className="home-hero">
        <div className="home-hero-bg" />
        <div className="home-hero-overlay" />
        
        <motion.div 
          className="home-hero-content"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div className="home-badge" variants={fadeUp}>
            <MapPin size={13} color="#16a34a" />
            <span>Welcome to IUB Navigation</span>
          </motion.div>

          <motion.h1 className="home-title" variants={fadeUp}>
            Navigate the <span className="home-title-accent">Islamia<br />University</span> of Bahawalpur<br />like never before.
          </motion.h1>

          <motion.p className="home-desc" variants={fadeUp}>
            Your smart guide across the Baghdad-ul-Jadeed Campus. Find departments, labs,<br />
            hostels and auditoriums and get the shortest walking route — all in one place.
          </motion.p>

          <motion.div className="home-actions" variants={fadeUp}>
            <Link to="/map" className="home-btn-primary">
              <Navigation size={15} /> Explore Campus Map
            </Link>
            <Link to="/signup" className="home-btn-ghost">Create free account</Link>
          </motion.div>
        </motion.div>

        {/* Stats bar */}
        <motion.div 
          className="home-hero-stats-wrap"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
        >
          <div className="home-hero-stats">
            {[
              { n: '22+', l: 'Mapped POIs' },
              { n: '1', l: 'Connected campus graph' },
              { n: '<1s', l: 'Avg. route compute' },
              { n: '24/7', l: 'Available anywhere' },
            ].map((s, i) => (
              <div key={i} className="home-hero-stat">
                <div className="home-hero-stat-num">{s.n}</div>
                <div className="home-hero-stat-label">{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section className="home-features-section">
        <motion.div 
          className="home-features-header"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="home-features-eyebrow">  FEATURES</span>
          <h2 className="home-features-title">
            A campus guide that <span className="home-features-title-accent">actually<br />feels modern</span>
          </h2>
          <p className="home-features-sub">
            Designed for students, faculty and visitors of IUB Baghdad-ul-Jadeed Campus. Fast,<br />precise and beautifully simple.
          </p>
        </motion.div>

        <div className="home-features-grid">
          {/* Big featured card */}
          <motion.div 
            className="home-feature-big"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="home-feature-big-icon">
              <Navigation size={22} color="#fff" />
            </div>
            <h3 className="home-feature-big-title">Shortest walking route — every time.</h3>
            <p className="home-feature-big-desc">Our Dijkstra engine snaps to real footpaths, sidewalks and service roads across the entire Baghdad-ul-Jadeed Campus, then renders the path on the map with live distance and walking-time estimates.</p>
            <div className="home-feature-big-stats">
              <div className="home-feature-big-stat">
                <div className="home-feature-big-stat-num">700+</div>
                <div className="home-feature-big-stat-label">PATH NODES</div>
              </div>
              <div className="home-feature-big-stat">
                <div className="home-feature-big-stat-num">25+</div>
                <div className="home-feature-big-stat-label">LOCATIONS</div>
              </div>
              <div className="home-feature-big-stat">
                <div className="home-feature-big-stat-num">&lt;1s</div>
                <div className="home-feature-big-stat-label">COMPUTE</div>
              </div>
            </div>
            <Link to="/map" className="home-feature-big-btn">Try it now <ArrowRight size={14} /></Link>
          </motion.div>

          {/* Right small cards */}
          <motion.div 
            className="home-features-right"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {[
              { icon: <Search size={18} />, title: 'Search any place', desc: 'Departments, hostels, mosques, library, admin offices — find them by name in seconds.' },
              { icon: <Navigation size={18} />, title: 'Shortest path routing', desc: 'Dijkstra-based engine picks the shortest walkable route along real campus pathways.' },
              { icon: <MapPin size={18} />, title: 'Live GPS location', desc: 'Track yourself in real time and start a route from wherever you are on campus.' },
              { icon: <Clock size={18} />, title: 'Walking distance & time', desc: 'Each route shows precise distance in metres and estimated walking time.' },
              { icon: <Smartphone size={18} />, title: 'Turn-by-turn map', desc: 'An interactive Leaflet map with smooth zoom, markers and a highlighted route line.' },
              { icon: <Shield size={18} />, title: 'Secure accounts', desc: 'Sign in with email or Google. Your session is protected and managed securely.' },
            ].map((f, i) => (
              <motion.div key={i} className="home-feature-sm" variants={fadeUp}>
                <div className="home-feature-sm-icon">{f.icon}</div>
                <div>
                  <div className="home-feature-sm-title">{f.title}</div>
                  <div className="home-feature-sm-desc">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── 3 STEPS ── */}
      <section className="home-steps-section">
        <motion.div 
          className="home-steps-left"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="home-steps-title">Plan your route in three simple steps</h2>
          <div className="home-steps-list">
            {[
              { num: '1', title: 'Pick your starting point', desc: 'Use your live GPS location or search for any building on campus.' },
              { num: '2', title: 'Choose your destination', desc: 'Search by department, building, hostel, mosque, sports facility and more.' },
              { num: '3', title: 'Walk the highlighted path', desc: 'Follow the shortest route with live distance and time estimation.' },
            ].map((s, i) => (
              <motion.div 
                key={i} 
                className="home-step-row"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <div className="home-step-circle">{s.num}</div>
                <div>
                  <div className="home-step-title">{s.title}</div>
                  <div className="home-step-desc">{s.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
          <Link to="/map" className="home-steps-btn">
            <User size={15} /> Open the map
          </Link>
        </motion.div>
        <motion.div 
          className="home-steps-right"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <img src="/image1.png" alt="IUB Campus" className="home-steps-img" />
        </motion.div>
      </section>

      {/* ── CTA ── */}
      <motion.section 
        className="home-cta"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="home-cta-title">Ready to explore IUB Bahawalpur?</h2>
        <p className="home-cta-desc">Create a free account or jump straight to the map — your campus, simplified.</p>
        <div className="home-actions">
          <Link to="/map" className="home-cta-btn-primary">
            <Navigation size={15} /> Launch map
          </Link>
          <Link to="/signup" className="home-cta-btn-outline">Get started — free</Link>
        </div>
      </motion.section>
    
    </div>
  );
}

export default Home;