import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import '../pages/pages.css';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const staggerChildren = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
};

function Footer() {
  return (
    <footer className="home-footer">
      <motion.div 
        className="home-footer-inner"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={staggerChildren}
      >
        <motion.div className="home-footer-brand-col" variants={fadeUp}>
          <div className="home-footer-brand-row">
            <div className="home-footer-logo-icon"><Globe size={14} color="#16a34a" /></div>
            <div>
              <div className="home-footer-brand-name">IUB Navigato</div>
              <div className="home-footer-brand-tag">Smart Campus Navigation</div>
            </div>
          </div>
          <p className="home-footer-brand-desc">A modern wayfinding system for the Islamia University of Bahawalpur — Baghdad-ul-Jadeed Campus.</p>
        </motion.div>

        <motion.div className="home-footer-col" variants={fadeUp}>
          <div className="home-footer-col-title">Explore</div>
          <ul className="home-footer-links">
            {['Home','Campus Map','About','Contact'].map((text,i) => (
              <motion.li key={i} variants={fadeUp}>
                <Link to={text === 'Home' ? '/' : `/${text.toLowerCase().replace(' ','')}`}>{text}</Link>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div className="home-footer-col" variants={fadeUp}>
          <div className="home-footer-col-title">Account</div>
          <ul className="home-footer-links">
            <motion.li variants={fadeUp}><Link to="/login">Sign in</Link></motion.li>
            <motion.li variants={fadeUp}><Link to="/signup">Create account</Link></motion.li>
          </ul>
        </motion.div>

        <motion.div className="home-footer-col" variants={fadeUp}>
          <div className="home-footer-col-title">University</div>
          <ul className="home-footer-links home-footer-links-info">
            <motion.li variants={fadeUp}><MapPin size={13} /><span>Baghdad-ul-Jadeed Campus, Bahawalpur, Pakistan</span></motion.li>
            <motion.li variants={fadeUp}><Mail size={13} /><span>info@iub.edu.pk</span></motion.li>
            <motion.li variants={fadeUp}><Phone size={13} /><span>+92 62 925 5466</span></motion.li>
          </ul>
        </motion.div>
      </motion.div>

      <motion.div 
        className="home-footer-bottom"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <span>© {new Date().getFullYear()} IUB Navigato. All rights reserved.</span>
        <span>Built for Islamia University of Bahawalpur</span>
      </motion.div>
    </footer>
  );
}

export default Footer;