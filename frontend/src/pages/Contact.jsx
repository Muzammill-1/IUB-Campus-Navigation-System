import  { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Message sent successfully!');
    setForm({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="contact-page">
      <div className="contact-hero">
        <div className="contact-badge"><Mail size={14} color="#16a34a" /> <span>Get in touch</span></div>
        <h1 className="contact-title">Contact <span className="contact-title-green">Us</span></h1>
        <p className="contact-subtitle">Have questions about navigating IUB Campus? We're here to help.</p>
      </div>

      <div className="contact-container">
        <div className="contact-grid">
          <div className="contact-info">
            <h3 className="contact-info-title">Reach out to us</h3>
            <p className="contact-info-desc">Visit our campus or contact us through any of the channels below.</p>
            <div className="contact-info-items">
              {[
                { icon: <MapPin size={20} />, title: 'Campus Address', lines: ['Baghdad-ul-Jadeed Campus', 'The Islamia University of Bahawalpur', 'Bahawalpur, Punjab 63100, Pakistan'] },
                { icon: <Mail size={20} />, title: 'Email Address', lines: ['info@iub.edu.pk', 'support@iub.edu.pk'] },
                { icon: <Phone size={20} />, title: 'Phone Numbers', lines: ['+92 62 925 5466', '+92 62 925 0235'] },
                { icon: <Clock size={20} />, title: 'Working Hours', lines: ['Mon - Fri: 8:00 AM - 4:00 PM', 'Sat - Sun: Closed'] },
              ].map((item, i) => (
                <div key={i} className="contact-info-card">
                  <div className="contact-info-icon">{item.icon}</div>
                  <div>
                    <h4 className="contact-info-card-title">{item.title}</h4>
                    {item.lines.map((line, j) => <p key={j} className="contact-info-card-line">{line}</p>)}
                  </div>
                </div>
              ))}
            </div>
            <div className="contact-promo">
              <div className="contact-promo-header"><Globe size={18} color="#16a34a" /><span>Navigate Campus Online</span></div>
              <p>Use our interactive map to find the shortest walking route between any two points on campus.</p>
            </div>
          </div>

          <div className="contact-form-wrapper">
            <div className="contact-form-card">
              <h3 className="contact-form-title">Send a message</h3>
              <p className="contact-form-desc">Fill out the form and we'll get back to you within 24 hours.</p>
              {sent ? (
                <div className="contact-form-success">
                  <div className="contact-form-success-icon"><CheckCircle size={36} color="#16a34a" /></div>
                  <h4>Message Sent!</h4>
                  <p>We'll get back to you soon.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="contact-form-fields">
                    <div className="contact-form-group">
                      <label>Full Name</label>
                      <input type="text" placeholder="John Doe" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    </div>
                    <div className="contact-form-group">
                      <label>Email Address</label>
                      <input type="email" placeholder="john@example.com" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                    </div>
                    <div className="contact-form-group">
                      <label>Subject</label>
                      <input type="text" placeholder="How can we help?" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} />
                    </div>
                    <div className="contact-form-group">
                      <label>Message</label>
                      <textarea rows="5" placeholder="Your message..." required value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
                    </div>
                    <button type="submit" className="contact-form-submit"><Send size={16} /> Send Message</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="contact-footer">© {new Date().getFullYear()} IUB Navigato — Smart Campus Navigation System</footer>
    </div>
  );
}

export default Contact;