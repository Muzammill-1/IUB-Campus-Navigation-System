import {
  MapPin,
  Navigation,
  Zap,
  Shield,
  Globe,
  // Award,
  // Target,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "./pages.css";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

function About() {
  return (
    <div className="about-page">
      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="about-eyebrow">
              <Sparkles size={12} /> Smart Campus Navigation
            </span>
            <h1>
              Navigate campus
              <br />
              with <span>precision.</span>
            </h1>
            <p>
              A modern wayfinding system designed specifically for the Islamia
              University of Bahawalpur — Baghdad-ul-Jadeed Campus.
            </p>
            <div className="about-hero-stats">
              <div>
                <span className="about-hero-stat-num">22+</span>
                <span className="about-hero-stat-lbl">POIs</span>
              </div>
              <div>
                <span className="about-hero-stat-num">700+</span>
                <span className="about-hero-stat-lbl">Nodes</span>
              </div>
              <div>
                <span className="about-hero-stat-num">&lt;1s</span>
                <span className="about-hero-stat-lbl">Compute</span>
              </div>
            </div>
          </motion.div>
        </div>
        <div className="about-hero-right">
  <div className="about-hero-visual">
    <div className="about-hero-visual-inner-wrap">
      
      <div className="about-hero-visual-badge">
        <Globe size={14} color="#16a34a" />
        Baghdad-ul-Jadeed Campus
      </div>

      <div className="about-hero-visual-map-icon">
        <MapPin size={36} color="#fff" />
      </div>

      <div className="about-hero-visual-metrics">
        <div className="about-hero-visual-metric">
          <MapPin size={18} className="about-hero-visual-metric-icon" />
          <span>22+</span>
          <small>Mapped POIs</small>
        </div>
        <div className="about-hero-visual-metric">
          <Navigation size={18} className="about-hero-visual-metric-icon" />
          <span>700+</span>
          <small>Path Nodes</small>
        </div>
        <div className="about-hero-visual-metric">
          <Zap size={18} className="about-hero-visual-metric-icon" />
          <span>&lt;1s</span>
          <small>Compute</small>
        </div>
      </div>

    </div>
  </div>
</div>
      </section>

      {/* FEATURES - BENTO GRID */}
      <section className="about-features">
        <div className="about-features-inner">
          <div className="about-features-top">
            <div className="about-features-head">
              <span className="about-eyebrow">Features</span>
              <h2>
                Everything you need <span>to navigate.</span>
              </h2>
            </div>
          </div>

          <motion.div
            className="about-bento"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            {/* Large dark card - LEFT */}
            <motion.div
              className="about-bento-card about-bento-card-lg"
              variants={fadeUp}
            >
              <div className="about-bento-card-bg" />
              <div className="about-bento-card-content">
                <div className="about-bento-card-icon-wrap">
                  <Navigation size={32} color="#fff" />
                </div>
                <h3>Shortest path, every single time.</h3>
                <p>
                  Dijkstra algorithm snaps to real footpaths across the entire
                  campus. 700+ nodes. One connected graph.
                </p>
                <div className="about-bento-stats">
                  <div>
                    <span>700+</span>
                    <small>Nodes</small>
                  </div>
                  <div>
                    <span>25+</span>
                    <small>POIs</small>
                  </div>
                  <div>
                    <span>&lt;1s</span>
                    <small>Compute</small>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 4 Small cards - RIGHT, 2×2 */}
            <div className="about-bento-right">
              <motion.div className="about-bento-card" variants={fadeUp}>
                <Zap size={28} color="#16a34a" />
                <h4>Lightning Fast</h4>
                <p>Routes computed in under 1 second with precise distance.</p>
              </motion.div>
              <motion.div className="about-bento-card" variants={fadeUp}>
                <MapPin size={28} color="#16a34a" />
                <h4>Live GPS</h4>
                <p>Track your real-time location on campus.</p>
              </motion.div>
              <motion.div className="about-bento-card" variants={fadeUp}>
                <Shield size={28} color="#16a34a" />
                <h4>Secure</h4>
                <p>JWT authentication with auto-refresh.</p>
              </motion.div>
              <motion.div className="about-bento-card" variants={fadeUp}>
                <Globe size={28} color="#16a34a" />
                <h4>Real Pathways</h4>
                <p>Routes follow actual sidewalks and roads.</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TECH */}
      <section className="about-tech">
        <div className="about-tech-inner">
          <div className="about-tech-head">
            <span className="about-eyebrow">Technology</span>
            <h2>
              Built with
              <br />
              modern stack.
            </h2>
          </div>
          <div className="about-tech-list">
            {[
              { label: "React + Vite", color: "#61dafb" },
              { label: "Django REST", color: "#16a34a" },
              { label: "SQLite Database", color: "#2563eb" },
              { label: "Leaflet.js Maps", color: "#84cc16" },
              { label: "Dijkstra Algorithm", color: "#f59e0b" },
              { label: "JWT Authentication", color: "#7c3aed" },
            ].map((t, i) => (
              <div key={i} className="about-tech-item">
                <div
                  className="about-tech-dot"
                  style={{ background: t.color }}
                />
                {t.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <h2>Start navigating now</h2>
        <p>Open the map and find your way across campus in seconds.</p>
        <Link to="/map">
          <MapPin size={18} /> Launch Campus Map <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

export default About;
