import { type FormEvent, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useMarketingStyles } from '../hooks/useMarketingStyles';

interface Props {
  onLogin: () => void;
  onRegister: () => void;
}

const HERO_SLIDES = [
  {
    image:
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1920&q=80',
    title: 'Manage Every Task with',
    highlight: 'LogiTask',
    description:
      'Assign operational tasks, monitor real-time progress across departments, collect daily work reports with attachments, and track employee performance in one platform.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1920&q=80',
    title: 'Real-Time Visibility Over',
    highlight: 'Daily Operations',
    description:
      'Track pending, in-progress, and awaiting-approval tasks with client and shipment reference numbers, priority levels, and instant WebSocket notifications.',
  },
  {
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80',
    title: 'Clear Reporting & Team',
    highlight: 'Performance',
    description:
      'Review staff submissions with supporting files, spot non-reporting employees early, and evaluate department performance across any period.',
  },
];

export function LandingPage({ onLogin, onRegister }: Props) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeSection, setActiveSection] = useState<'home' | 'about' | 'contact'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const stylesReady = useMarketingStyles();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 160;
      const contactEl = document.getElementById('contact');
      const aboutEl = document.getElementById('about');

      if (contactEl && scrollPos >= contactEl.offsetTop) {
        setActiveSection('contact');
      } else if (aboutEl && scrollPos >= aboutEl.offsetTop) {
        setActiveSection('about');
      } else {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setContactSubmitted(true);
    event.currentTarget.reset();
  };
  if (!stylesReady) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-white text-slate-600"
        role="status"
        aria-label="Loading landing page"
      >
        Loading...
      </div>
    );
  }

  return (
    <div>
      {/* Header / Navbar & Hero */}
      <section>
        <header className="fixed left-0 top-0 z-[99] w-full border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
          <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
            <div className="flex min-h-16 items-center justify-between gap-4 py-2">
              <a href="#home" className="shrink-0 text-[26px] font-bold tracking-tight text-[#222222] no-underline">
                Logi<span className="text-[#EEC41E]">Task</span>
              </a>

              <div className="hidden items-center gap-2 lg:flex">
                <a
                  className={`rounded-md px-3 py-2 text-sm font-medium no-underline transition hover:bg-slate-50 ${
                    activeSection === 'home' ? 'text-amber-700' : 'text-slate-700'
                  }`}
                  href="#home"
                  aria-current={activeSection === 'home' ? 'page' : undefined}
                  onClick={() => setActiveSection('home')}
                >
                  Home
                </a>
                <a
                  className={`rounded-md px-3 py-2 text-sm font-medium no-underline transition hover:bg-slate-50 ${
                    activeSection === 'about' ? 'text-amber-700' : 'text-slate-700'
                  }`}
                  href="#about"
                  aria-current={activeSection === 'about' ? 'page' : undefined}
                  onClick={() => setActiveSection('about')}
                >
                  About
                </a>
                <a
                  className={`rounded-md px-3 py-2 text-sm font-medium no-underline transition hover:bg-slate-50 ${
                    activeSection === 'contact' ? 'text-amber-700' : 'text-slate-700'
                  }`}
                  href="#contact"
                  aria-current={activeSection === 'contact' ? 'page' : undefined}
                  onClick={() => setActiveSection('contact')}
                >
                  Contact
                </a>
                <button
                  type="button"
                  onClick={onLogin}
                  className="ml-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={onRegister}
                  className="rounded-md bg-[#EEC41E] px-5 py-2 text-sm font-semibold text-[#222222] transition hover:bg-amber-400"
                >
                  Register
                </button>
              </div>

              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400 lg:hidden"
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

            {mobileMenuOpen && (
              <div id="mobile-navigation" className="border-t border-slate-200 pb-4 pt-2 lg:hidden">
                <div className="flex flex-col gap-1">
                  <a
                    className={`rounded-md px-3 py-2.5 text-sm font-medium no-underline ${
                      activeSection === 'home' ? 'bg-amber-50 text-amber-800' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    href="#home"
                    onClick={() => { setActiveSection('home'); setMobileMenuOpen(false); }}
                  >
                    Home
                  </a>
                  <a
                    className={`rounded-md px-3 py-2.5 text-sm font-medium no-underline ${
                      activeSection === 'about' ? 'bg-amber-50 text-amber-800' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    href="#about"
                    onClick={() => { setActiveSection('about'); setMobileMenuOpen(false); }}
                  >
                    About
                  </a>
                  <a
                    className={`rounded-md px-3 py-2.5 text-sm font-medium no-underline ${
                      activeSection === 'contact' ? 'bg-amber-50 text-amber-800' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    href="#contact"
                    onClick={() => { setActiveSection('contact'); setMobileMenuOpen(false); }}
                  >
                    Contact
                  </a>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); onLogin(); }}
                      className="rounded-md border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-800"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); onRegister(); }}
                      className="rounded-md bg-[#EEC41E] px-3 py-2.5 text-sm font-semibold text-[#222222]"
                    >
                      Register
                    </button>
                  </div>
                </div>
              </div>
            )}
          </nav>
        </header>

        <div id="home" className="header_slider" style={{ position: 'relative' }}>
          <div
            className="single_slider bg_cover d-flex align-items-center"
            style={{
              backgroundImage: `linear-gradient(rgba(9, 30, 62, 0.65), rgba(9, 30, 62, 0.65)), url(${currentSlide.image})`,
              transition: 'background-image 0.5s ease-in-out',
            }}
          >
            <div className="container">
              <div className="row">
                <div className="col-lg-6 col-md-8">
                  <div className="slider_content">
                    <h2 className="slider_title">
                      {currentSlide.title}<span> {currentSlide.highlight}</span>
                    </h2>
                    <p>{currentSlide.description}</p>
                    <button type="button" onClick={onRegister} className="main-btn mr-3">
                      Register Company
                    </button>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="btn btn-outline-light px-4 py-3"
                      style={{ borderRadius: '5px', fontWeight: 500 }}
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Slide Dots */}
          <div
            style={{
              position: 'absolute',
              bottom: '28px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '10px',
              zIndex: 10,
            }}
          >
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                style={{
                  width: idx === activeSlide ? '28px' : '12px',
                  height: '12px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: idx === activeSlide ? '#EEC41E' : 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="about_area pt-130 pb-130">
        <div className="about_wrapper">
          <div
            className="about_image bg_cover"
            style={{
              backgroundImage:
                'url(https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80)',
            }}
          ></div>
          <div className="container">
            <div className="row justify-content-end">
              <div className="col-lg-6">
                <div className="about_content">
                  <div className="section_title">
                    <h3 className="title">
                      About LogiTask <br /> Your Team, <span>In Sync</span>
                    </h3>
                    <p>
                      LogiTask is a task management and performance tracking website for clearing and forwarding,
                      logistics, and warehousing teams. It brings task assignment, progress updates, staff reports, and
                      manager reviews together in one shared workspace.
                    </p>
                    <h4 className="mt-4 mb-2">What you can do with LogiTask</h4>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '22px', marginBottom: 0 }}>
                      <li className="mb-2">
                        <strong>Organize daily work:</strong> Managers assign tasks by department and employee, set
                        deadlines and priority levels, and include client or shipment reference numbers.
                      </li>
                      <li className="mb-2">
                        <strong>Keep everyone up to date:</strong> Staff can view assigned work, update task progress,
                        and submit reports with work details, time information, and supporting attachments.
                      </li>
                      <li className="mb-2">
                        <strong>Review and follow up:</strong> Managers can review submissions, approve work, or ask
                        for clarification, while notifications highlight updates and approaching deadlines.
                      </li>
                      <li className="mb-2">
                        <strong>Understand team performance:</strong> Dashboards summarize task activity, completion,
                        and overdue work; performance and operational reports can be exported as PDF or Excel.
                      </li>
                      <li>
                        <strong>Manage company staff:</strong> Super admins can view staff roles and update, suspend,
                        reactivate, or remove staff accounts.
                      </li>
                    </ul>
                  </div>
                  <button type="button" onClick={onRegister} className="main-btn">
                    Get Started
                  </button>
                </div>
                <div className="about_counter d-flex flex-wrap">
                  <div className="single_counter counter_1 d-flex justify-content-center align-items-center">
                    <div className="counter_wrapper">
                      <span className="counter">3</span>
                      <p>User Roles</p>
                    </div>
                  </div>
                  <div className="single_counter counter_2 d-flex justify-content-center align-items-center">
                    <div className="counter_wrapper">
                      <span className="counter">6</span>
                      <p>Task Statuses</p>
                    </div>
                  </div>
                  <div className="single_counter counter_2 d-flex justify-content-center align-items-center">
                    <div className="counter_wrapper">
                      <span className="counter">4</span>
                      <p>Priority Levels</p>
                    </div>
                  </div>
                  <div className="single_counter counter_1 d-flex justify-content-center align-items-center">
                    <div className="counter_wrapper">
                      <span className="counter">24/7</span>
                      <p>Live Monitoring</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="contact_area pt-120 pb-130">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="section_title text-center pb-25">
                <h3 className="title">Get in Touch</h3>
                <p>
                  Have questions about onboarding your clearing, forwarding, or warehousing team on LogiTask? Send us
                  a message.
                </p>
              </div>
            </div>
          </div>
          <div className="contact_form">
            {contactSubmitted && (
              <p className="alert alert-success" role="status">
                Thanks for reaching out! We will get back to you soon.
              </p>
            )}
            <form onSubmit={handleContactSubmit} onChange={() => setContactSubmitted(false)} id="contact-form">
              <div className="row">
                <div className="col-lg-6">
                  <div className="single_form">
                    <input type="text" name="name" id="name" placeholder="Full Name" required />
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="single_form">
                    <input type="text" name="phone" id="phone" placeholder="Phone Number" />
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="single_form">
                    <input type="email" name="email" id="email" placeholder="Work Email" required />
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="single_form">
                    <select id="inquiry" name="inquiry" defaultValue="0" className="form-control" style={{ height: '55px' }} required>
                      <option value="0" disabled>Select Inquiry Type</option>
                      <option value="1">Company Onboarding</option>
                      <option value="2">Product Demo</option>
                      <option value="3">Reporting &amp; Analytics</option>
                      <option value="4">Technical Support</option>
                    </select>
                  </div>
                </div>
                <div className="col-lg-12">
                  <div className="single_form">
                    <textarea name="message" id="message" placeholder="Tell us about your team and operations" required></textarea>
                  </div>
                </div>
                <div className="col-lg-12">
                  <div className="single_form">
                    <button type="submit" className="main-btn">Send Message</button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <section id="footer" className="footer_area">
        <div className="footer_widget pt-80 pb-130">
          <div className="container">
            <div className="row">
              <div className="col-lg-6 col-md-6 order-md-1 order-lg-1">
                <div className="footer_about mt-50">
                  <a href="#home" style={{ textDecoration: 'none' }}>
                    <span
                      style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        color: '#222222',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      Logi<span style={{ color: '#EEC41E' }}>Task</span>
                    </span>
                  </a>
                  <p>
                    Employee Task Management, Monitoring &amp; Performance Tracking built for clearing, forwarding,
                    logistics, and warehousing teams.
                  </p>
                  <ul className="social">
                    <li>
                      <a className="social_1" href="#footer"><i className="lni lni-facebook-original"></i></a>
                    </li>
                    <li>
                      <a className="social_2" href="#footer"><i className="lni lni-twitter-original"></i></a>
                    </li>
                    <li>
                      <a className="social_3" href="#footer"><i className="lni lni-instagram-original"></i></a>
                    </li>
                    <li>
                      <a className="social_4" href="#footer"><i className="lni lni-linkedin-original"></i></a>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-6 col-md-12 order-md-2 order-lg-2">
                <div className="footer_link_wrapper d-flex flex-wrap">
                  <div className="footer_link mt-45">
                    <h4 className="footer_title">Quick Link</h4>
                    <ul className="link">
                      <li><a href="#home">Home</a></li>
                      <li><a href="#about">About</a></li>
                      <li><a href="#contact">Contact</a></li>
                    </ul>
                  </div>
                  <div className="footer_link mt-45">
                    <h4 className="footer_title">Account</h4>
                    <ul className="link">
                      <li>
                        <a
                          href="#login"
                          onClick={(e) => {
                            e.preventDefault();
                            onLogin();
                          }}
                        >
                          Sign In
                        </a>
                      </li>
                      <li>
                        <a
                          href="#register"
                          onClick={(e) => {
                            e.preventDefault();
                            onRegister();
                          }}
                        >
                          Register Company
                        </a>
                      </li>
                      <li><a href="#contact">Customer Support</a></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Back to top */}
      <a href="#home" className="back-to-top"><i className="lni lni-chevron-up"></i></a>
    </div>
  );
}
