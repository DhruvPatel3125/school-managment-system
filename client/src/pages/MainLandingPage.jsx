import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield, ArrowRight, CheckCircle,
  ExternalLink, Users, BookOpen, BarChart3,
  Menu, X, Building2, GraduationCap,
  CreditCard, Lock, TrendingUp, Globe,
  Check, Phone, Mail, MapPin, ChevronDown,
  Database, Server, FileText, Zap, ArrowUpRight
} from 'lucide-react';
import logo from '../assets/logo.svg';

import { API_URL } from '../config/api';

/* ── Social SVG icons ── */
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const TwitterIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

/* ── useInView hook ── */
const useInView = (threshold = 0.12) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

/* ── Reveal wrapper ── */
const Reveal = ({ children, delay = 0, className = '' }) => {
  const [ref, inView] = useInView(0.08);
  return (
    <div ref={ref} className={`reveal ${inView ? 'in-view' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

/* ── Animated counter ── */
const AnimatedCounter = ({ target, suffix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return <span ref={ref} className="tnum">{count.toLocaleString()}{suffix}</span>;
};

/* ── School logos marquee ── */
const SchoolLogos = () => {
  const schools = ['Greenwood Academy','Sunrise Public School','Excel International','Tapovan Vidhyalay','Delhi Public School Surat','St. Xavier\'s High School','Shree Swaminarayan Vidyalay','Nirman High School','National Public School','Bright Future Academy'];
  const items = [...schools, ...schools];
  return (
    <div className="overflow-hidden py-2">
      <div className="marquee-track">
        {items.map((name, i) => (
          <div key={i} className="flex items-center gap-2.5 mx-8 shrink-0">
            <div className="w-7 h-7 rounded-md bg-ink flex items-center justify-center font-semibold text-xs text-white shrink-0">
              {name.charAt(0)}
            </div>
            <span className="text-sm font-medium whitespace-nowrap text-stone-warm">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Dashboard mockup — mirrors the real product UI ── */
const DashboardMockup = () => (
  <div className="w-full rounded-xl overflow-hidden bg-white border border-ink/15 shadow-modal text-left">
    {/* Browser bar */}
    <div className="flex items-center gap-2 px-4 py-2.5 bg-white border-b border-slate-200">
      <div className="flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
      </div>
      <div className="mx-3 flex-1 rounded-md px-3 py-1 text-[11px] font-medium bg-slate-50 border border-slate-100 text-slate-400">
        greenwood.educore.app
      </div>
    </div>
    {/* App content */}
    <div className="flex bg-app min-h-[280px]">
      {/* Sidebar — white, like the real portal */}
      <div className="w-36 shrink-0 py-4 px-2.5 bg-white border-r border-slate-200 hidden sm:block">
        <div className="flex items-center gap-2 mb-5 px-1.5">
          <div className="w-5 h-5 rounded bg-ink flex items-center justify-center">
            <GraduationCap className="w-3 h-3 text-white" />
          </div>
          <span className="text-ink text-[11px] font-semibold tracking-tight">EduCore</span>
        </div>
        {[
          { label: 'Dashboard', icon: BarChart3, active: true },
          { label: 'Students', icon: Users, active: false },
          { label: 'Attendance', icon: Check, active: false },
          { label: 'Fees', icon: CreditCard, active: false },
          { label: 'Homework', icon: BookOpen, active: false },
          { label: 'Reports', icon: FileText, active: false },
        ].map(({ label, icon: Icon, active }) => (
          <div key={label} className={`flex items-center gap-2 px-2 py-1.5 rounded-md mb-0.5 ${active ? 'bg-slate-900/[0.055]' : ''}`}>
            <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-brand' : 'text-slate-400'}`} />
            <span className={`text-[11px] ${active ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{label}</span>
          </div>
        ))}
      </div>
      {/* Main content */}
      <div className="flex-1 p-4">
        <div className="text-xs font-semibold text-slate-900 mb-3">Good morning, Principal Sharma</div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: 'Students', val: '1,247', cls: 'text-slate-900' },
            { label: 'Present today', val: '94.2%', cls: 'text-emerald-600' },
            { label: 'Fees due', val: '₹3.2L', cls: 'text-brand' },
          ].map(({ label, val, cls }) => (
            <div key={label} className="rounded-lg p-2.5 bg-white border border-slate-200/80">
              <div className="text-[10px] text-slate-400 mb-0.5">{label}</div>
              <div className={`text-sm font-bold tnum ${cls}`}>{val}</div>
            </div>
          ))}
        </div>
        <div className="rounded-lg overflow-hidden bg-white border border-slate-200/80">
          <div className="px-3 py-2 flex items-center justify-between border-b border-slate-100">
            <span className="text-[11px] font-semibold text-slate-900">Recent attendance</span>
            <span className="text-[10px] font-medium text-brand">View all</span>
          </div>
          {[
            { name: 'Aarav Shah', cls: '10-A', status: 'Present', badge: 'badge-green' },
            { name: 'Priya Mehta', cls: '9-B', status: 'Absent', badge: 'badge-red' },
            { name: 'Rohan Patel', cls: '10-A', status: 'Present', badge: 'badge-green' },
            { name: 'Sana Khan', cls: '8-C', status: 'Late', badge: 'badge-amber' },
          ].map(({ name, cls, status, badge }) => (
            <div key={name} className="flex items-center justify-between px-3 py-2 border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-ink flex items-center justify-center text-[8px] font-bold text-white">{name.charAt(0)}</div>
                <div>
                  <div className="text-[11px] font-medium text-slate-800 leading-tight">{name}</div>
                  <div className="text-[9px] text-slate-400">Class {cls}</div>
                </div>
              </div>
              <span className={`badge ${badge} text-[9px] px-1.5 py-px`}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────── MAIN COMPONENT ─────────────── */
const MainLandingPage = () => {
  const navigate = useNavigate();
  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [contactForm, setContactForm] = useState({ firstName: '', lastName: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState({ loading: false, success: false, error: '' });

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ loading: true, success: false, error: '' });
    try {
      await axios.post(`${API_URL}/api/v1/contacts`, contactForm);
      setContactStatus({ loading: false, success: true, error: '' });
      setContactForm({ firstName: '', lastName: '', email: '', message: '' });
      setTimeout(() => setContactStatus(s => ({ ...s, success: false })), 5000);
    } catch (err) {
      setContactStatus({ loading: false, success: false, error: err.response?.data?.error || 'Failed to send message.' });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/api/v1/tenants`)
      .then(r => setSchools(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingSchools(false));
  }, []);

  const launchTenant = (subdomain) => {
    const { protocol, hostname, port } = window.location;
    window.open(`${protocol}//${subdomain}.${hostname}:${port}`, '_blank');
  };

  const featureGroups = [
    {
      tab: 'Student Management',
      icon: Users,
      headline: 'Every student. Every detail. One place.',
      body: 'Enroll students, manage profiles, track academic history, and give each student their own secure dashboard. Parents stay informed in real time.',
      bullets: ['Bulk enrollment & CSV import', 'Parent portal access', 'Academic history tracking', 'Document management'],
      data: [
        { label: 'Aarav Shah — Class 10-A — Roll #42', tag: 'Active' },
        { label: 'Priya Mehta — Class 9-B — Roll #07', tag: 'Active' },
        { label: 'Rohan Patel — Class 10-A — Roll #18', tag: 'Active' },
        { label: 'Sana Khan — Class 8-C — Roll #31', tag: 'Active' },
      ],
    },
    {
      tab: 'Attendance & Academics',
      icon: BookOpen,
      headline: 'From bell to bell — fully automated.',
      body: 'Mark attendance with one click, assign homework, manage the syllabus, and schedule exams. Less paperwork, more teaching.',
      bullets: ['One-click daily attendance', 'Homework & assignment tracker', 'Exam scheduling & results', 'Timetable management'],
      data: [
        { label: 'Present today', val: '94.2%', color: '#4ade80' },
        { label: 'Homework submitted', val: '78 / 95', color: '#E8957A' },
        { label: 'Exams this week', val: '3 scheduled', color: '#fff' },
        { label: 'Syllabus completion', val: '67%', color: '#facc15' },
      ],
    },
    {
      tab: 'Fees & Finance',
      icon: CreditCard,
      headline: 'Zero overdue fees. Zero manual follow-ups.',
      body: 'Automate the full fee cycle: generate invoices, accept online payments, send overdue reminders, and export financial reports — no spreadsheets.',
      bullets: ['Automated invoicing', 'Online payment gateway', 'Overdue SMS/email alerts', 'PDF receipt generation'],
      data: [
        { label: 'Collected this term', val: '₹12.4L', color: '#4ade80' },
        { label: 'Overdue fees', val: '₹1.2L', color: '#E8957A' },
        { label: 'Invoices generated', val: '1,247', color: '#fff' },
        { label: 'Reminders sent (week)', val: '38', color: '#facc15' },
      ],
    },
    {
      tab: 'Analytics & Reports',
      icon: BarChart3,
      headline: 'Data that drives better decisions.',
      body: 'Real-time dashboards give principals a clear picture of attendance, fee collection, academic performance, and more. Export any report in one click.',
      bullets: ['Live attendance dashboard', 'Fee collection reports', 'Student performance analytics', 'PDF / Excel export'],
      data: [
        { label: 'Avg. attendance rate', val: '91.4%', color: '#4ade80' },
        { label: 'Top class', val: '10-A (96%)', color: '#fff' },
        { label: 'Reports exported (month)', val: '24', color: '#E8957A' },
        { label: 'Fee collection rate', val: '88.3%', color: '#facc15' },
      ],
    },
  ];

  const steps = [
    { num: '01', title: 'Create School Account', desc: 'Log in to the Super Admin panel and launch the guided onboarding wizard — takes under 2 minutes.' },
    { num: '02', title: 'Configure Identity & Brand', desc: 'Set your school name, upload a logo, pick brand colors, and choose a subdomain. Entirely your own branded space.' },
    { num: '03', title: 'Set Admin Credentials', desc: "Create the school administrator's secure login. They get instant access to the full admin dashboard." },
    { num: '04', title: 'Go Live Instantly', desc: 'Your school portal is live at your subdomain. Add teachers, enroll students, and start managing today.' },
  ];

  const plans = [
    {
      name: 'Starter', price: '₹1,999', period: '/month', featured: false,
      desc: 'For small schools getting started with digital management.',
      features: ['Up to 200 students', '5 Teacher accounts', 'Attendance & Homework', 'Fee Management', 'Email support'],
      cta: 'Get Started Free',
    },
    {
      name: 'Professional', price: '₹4,499', period: '/month', featured: true,
      desc: 'The complete package for growing institutions that need everything.',
      features: ['Up to 1,000 students', '25 Teacher accounts', 'All Starter features', 'Analytics & Reports', 'SMS Notifications', 'Priority support'],
      cta: 'Start 14-Day Trial',
    },
    {
      name: 'Enterprise', price: 'Custom', period: '', featured: false,
      desc: 'For large institutions, school chains, and district deployments.',
      features: ['Unlimited students', 'Unlimited teachers', 'All Pro features', 'Custom integrations', 'Dedicated SLA', '24/7 phone support'],
      cta: 'Contact Sales',
    },
  ];

  const faqs = [
    { q: 'Can each school have its own subdomain?', a: 'Yes — every school gets a unique subdomain (e.g. greenwood.educore.app). You can also map a fully custom domain.' },
    { q: 'Is data isolated between schools?', a: "Completely. Each school operates in its own isolated environment. No school can access another's data, ever." },
    { q: 'How long does onboarding take?', a: 'Under 5 minutes. Fill the wizard, submit, and your school portal is immediately live. No technical setup required.' },
    { q: 'Can we customize branding per school?', a: 'Yes — each school can have its own logo, primary color, secondary color, school name, and subdomain throughout the portal.' },
    { q: 'Is there a free trial?', a: 'Yes. The Professional plan includes a 14-day free trial — no credit card required.' },
    { q: 'What happens to our data if we cancel?', a: 'Your data is yours. Export everything as CSV/PDF before cancellation. We retain data for 30 days post-cancellation for recovery.' },
  ];

  const testimonials = [
    {
      quote: 'Fee collection time dropped from 3 weeks to under 4 days. Parents pay online, reminders go out automatically, and my staff finally has time for actual student support.',
      name: 'Priya Sharma', role: 'Principal', school: 'Greenwood Academy, Ahmedabad',
      metric: 'Fee collection: 3 weeks → 4 days',
    },
    {
      quote: 'We onboarded 1,100 students in a single afternoon. The branded portal gave us a professional presence we could never have built ourselves.',
      name: 'Rajesh Kumar', role: 'Director', school: 'Sunrise Public School, Surat',
      metric: '1,100 students onboarded in one day',
    },
    {
      quote: 'The multi-tenant isolation was the deciding factor. Our student data never leaves our environment. It was an easy sell to our parent community.',
      name: 'Anjali Mehta', role: 'IT Coordinator', school: 'Excel International, Vadodara',
      metric: 'Complete data isolation per school',
    },
  ];

  const [statsRef, statsInView] = useInView();
  const navItems = ['Features', 'How It Works', 'Schools', 'Pricing', 'FAQ'];

  return (
    <div className="min-h-screen overflow-x-hidden antialiased bg-paper text-slate-800 scroll-smooth">

      {/* ══ NAVBAR ══ */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-paper/95 backdrop-blur-md border-b border-ink/10' : 'border-b border-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <img src={logo} alt="EduCore" className="h-9" />
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g,'-')}`} className="text-sm font-medium text-ink hover:text-brand transition-colors">{item}</a>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <button onClick={() => navigate('/super-admin')} className="btn btn-ghost">
              <Shield className="w-4 h-4" /> Admin login
            </button>
            <button onClick={() => navigate('/super-admin')} className="btn btn-brand">
              Get started free <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <button className="md:hidden p-2 rounded-lg text-ink" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden px-6 py-5 space-y-1 bg-paper border-t border-ink/10">
            {navItems.map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g,'-')}`} onClick={() => setMobileMenuOpen(false)} className="block py-2.5 text-sm font-medium text-ink border-b border-ink/5">{item}</a>
            ))}
            <button onClick={() => navigate('/super-admin')} className="btn btn-brand w-full mt-3">Get started free</button>
          </div>
        )}
      </header>

      {/* ══ HERO ══ */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 bg-paper">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[58%_42%] gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-7">
                <div className="h-px w-10 shrink-0 bg-brand" />
                <span className="eyebrow ">Trusted by 500+ schools across India</span>
              </div>
              <h1 className="font-display text-ink mb-6 leading-[1.08] tracking-tight text-[clamp(2.6rem,5.5vw,4.2rem)]">
                Your school.<br />
                <em>Fully online.</em><br />
                <span className="text-brand">Completely yours.</span>
              </h1>
              <p className="text-base md:text-lg leading-relaxed mb-9 max-w-[480px] text-stone-deep">
                EduCore gives every school its own fully-branded online portal — attendance, fees, homework, exams, and analytics — ready in under 5 minutes. No IT department needed.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <button onClick={() => navigate('/super-admin')} className="btn btn-brand btn-lg">
                  Start for free <ArrowRight className="w-4 h-4" />
                </button>
                <a href="#how-it-works" className="btn btn-secondary btn-lg">
                  See how it works
                </a>
              </div>
              <div className="flex flex-wrap gap-5">
                {[{ icon: Check, label: 'No credit card required' }, { icon: Zap, label: 'Live in under 5 minutes' }, { icon: Shield, label: 'SOC 2 data isolation' }].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0 text-brand" />
                    <span className="text-sm text-stone-deep">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <Reveal delay={200} className="relative pt-8 lg:pt-0">
              <DashboardMockup />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── School logos marquee ── */}
      <div className="py-5 border-y border-ink/[0.08] bg-white">
        <p className="eyebrow  text-center" style={{ color: 'var(--color-stone-warm)' }}>Trusted by schools across Gujarat & India</p>
        <SchoolLogos />
      </div>

      {/* ══ STATS / ROI ══ */}
      <section ref={statsRef} className="py-20 bg-ink">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Reveal>
            <p className="eyebrow text-center mb-12" style={{ color: 'var(--color-brand-light)' }}>Real numbers. Real schools.</p>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-white/10">
            {[
              { val: 500, suf: '+', label: 'Schools onboarded', sub: 'Across 6 states' },
              { val: 120, suf: 'K+', label: 'Active students', sub: 'Managed on the platform' },
              { val: 10, suf: ' hrs/week', label: 'Saved per school', sub: 'On admin paperwork' },
              { val: 99, suf: '.9%', label: 'Uptime SLA', sub: 'Guaranteed availability' },
            ].map(({ val, suf, label, sub }) => (
              <div key={label} className="text-center py-10 px-6 border-r border-b border-white/10">
                <div className="font-display text-3xl md:text-4xl text-white mb-2">
                  {statsInView ? <AnimatedCounter target={val} suffix={suf} /> : `0${suf}`}
                </div>
                <div className="text-sm font-semibold text-[#E8E0D5] mb-1">{label}</div>
                <div className="text-xs text-white/35">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES (Tabbed) ══ */}
      <section id="features" className="py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="mb-14">
              <p className="eyebrow">Everything you need</p>
              <h2 className="font-display text-ink leading-tight max-w-xl text-[clamp(2rem,3.5vw,3rem)]">
                One platform covers every workflow in your school.
              </h2>
            </div>
          </Reveal>
          {/* Tab navigation */}
          <div className="flex flex-wrap gap-2 mb-10 pb-4 border-b border-ink/10">
            {featureGroups.map((fg, i) => (
              <button key={fg.tab} onClick={() => setActiveFeature(i)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeFeature === i ? 'bg-ink text-white' : 'text-stone-warm hover:text-ink hover:bg-ink/5'}`}>
                {fg.tab}
              </button>
            ))}
          </div>
          {/* Feature content */}
          <div className="grid grid-cols-1 lg:grid-cols-[55%_43%] gap-12 items-start">
            <div>
              <div className="w-10 h-10 rounded-lg bg-ink flex items-center justify-center mb-5">
                {React.createElement(featureGroups[activeFeature].icon, { className: 'w-5 h-5 text-brand-light' })}
              </div>
              <h3 className="font-display text-ink mb-4 leading-snug text-[clamp(1.5rem,2.5vw,2rem)]">
                {featureGroups[activeFeature].headline}
              </h3>
              <p className="text-base leading-relaxed mb-8 text-stone-deep">{featureGroups[activeFeature].body}</p>
              <ul className="space-y-3">
                {featureGroups[activeFeature].bullets.map(b => (
                  <li key={b} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded bg-brand/10 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-brand" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-ink p-6">
              <div className="eyebrow mb-5" style={{ color: 'var(--color-brand-light)' }}>{featureGroups[activeFeature].tab}</div>
              <div className="space-y-3">
                {featureGroups[activeFeature].data.map((row, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                    <span className="text-xs text-white/55">{row.label}</span>
                    {row.tag && <span className="badge bg-brand/20 text-brand-light ">{row.tag}</span>}
                    {row.val && <span className="text-xs font-bold tnum shrink-0" style={{ color: row.color || '#fff' }}>{row.val}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ COMPARISON ══ */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="text-center mb-14">
              <p className="eyebrow">The EduCore difference</p>
              <h2 className="font-display text-ink text-[clamp(1.8rem,3vw,2.6rem)]">Still using registers and spreadsheets?</h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Reveal delay={0}>
              <div className="rounded-xl p-7 bg-paper border border-ink/10 h-full">
                <div className="eyebrow mb-5 pb-3 border-b border-ink/[0.08]" style={{ color: '#9C8F87' }}>The old way</div>
                {['Attendance registers filled by hand daily','Fee collection tracked across 3 spreadsheets','Homework tracked on paper & WhatsApp groups','Reports compiled manually — takes days','No parent visibility until parent-teacher day','Data lives in a local hard drive or register'].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 mb-3.5">
                    <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-2.5 h-2.5 text-red-500" />
                    </div>
                    <span className="text-sm leading-relaxed text-[#7A6F6A]">{item}</span>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="rounded-xl p-7 bg-ink h-full">
                <div className="eyebrow mb-5 pb-3 border-b border-white/[0.08]" style={{ color: 'var(--color-brand-light)' }}>With EduCore</div>
                {['One-click attendance from any device, anywhere','Automated invoices, payments tracked in real time','Homework dashboard — students see assignments instantly','Reports export to PDF/Excel in seconds','Parents get live updates on attendance & fees','Encrypted cloud — zero data loss, 99.9% uptime'].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 mb-3.5">
                    <div className="w-4 h-4 rounded-full bg-brand/25 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5 text-brand-light" />
                    </div>
                    <span className="text-sm leading-relaxed text-white/80">{item}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section id="how-it-works" className="py-24 bg-ink-2">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[40%_58%] gap-16 items-center">
            <Reveal>
              <div>
                <p className="eyebrow" style={{ color: 'var(--color-brand-light)' }}>Simple setup</p>
                <h2 className="font-display text-white leading-tight mb-6 text-[clamp(2rem,3.5vw,3rem)]">
                  From sign-up to live portal in under 5 minutes.
                </h2>
                <p className="text-base leading-relaxed mb-8 text-white/55">
                  No IT department. No technical setup. Our guided wizard handles everything — your branded school portal is live the moment you finish.
                </p>
                <button onClick={() => navigate('/super-admin')} className="btn btn-brand btn-lg">
                  Create your school portal <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-xs mt-3 text-white/30">No credit card · No commitment · Cancel anytime</p>
              </div>
            </Reveal>
            <div>
              {steps.map(({ num, title, desc }, i) => (
                <Reveal key={num} delay={i * 80}>
                  <div className={`flex gap-6 py-7 ${i < steps.length - 1 ? 'border-b border-white/[0.06]' : ''}`}>
                    <span className="font-display text-4xl leading-none shrink-0 text-brand/70">{num}</span>
                    <div>
                      <h3 className="font-semibold text-white mb-2">{title}</h3>
                      <p className="text-sm leading-relaxed text-white/50">{desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ SECURITY CALLOUT ══ */}
      <section className="py-20 bg-paper-2">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-[45%_52%] gap-12 items-center">
              <div>
                <p className="eyebrow">Security & privacy</p>
                <h2 className="font-display text-ink leading-tight mb-5 text-[clamp(1.8rem,3vw,2.6rem)]">
                  Your students' data stays completely private.
                </h2>
                <p className="text-base leading-relaxed text-stone-deep">
                  EduCore uses a strict multi-tenant isolation model. Every school's data lives in its own encrypted namespace — no school can ever access another's records. This isn't just a feature; it's architecture.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: Database, title: 'Tenant-Level Isolation', desc: "Each school's data is logically isolated at the database level. Zero cross-contamination." },
                  { icon: Server, title: 'Daily Encrypted Backups', desc: 'Automated backups every 24 hours with 30-day retention. Your data is never at risk.' },
                  { icon: Lock, title: 'Role-Based Access Control', desc: 'Granular permissions for Super Admins, School Admins, Teachers, Students, and Parents.' },
                  { icon: Shield, title: '99.9% Uptime SLA', desc: 'Enterprise-grade infrastructure with guaranteed uptime and 24/7 monitoring.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="card card-pad">
                    <div className="w-8 h-8 rounded-md bg-ink/[0.06] flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4 text-ink" />
                    </div>
                    <h4 className="font-semibold text-sm text-ink mb-1.5">{title}</h4>
                    <p className="text-xs leading-relaxed text-[#7A6F6A]">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ SCHOOL REGISTRY ══ */}
      <section id="schools" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="eyebrow">Live portals</p>
                <h2 className="font-display text-ink text-[clamp(1.8rem,3vw,2.6rem)]">Schools live on EduCore</h2>
              </div>
              <p className="text-sm text-stone-warm max-w-[280px]">Click any school below to launch their live portal.</p>
            </div>
          </Reveal>
          {loadingSchools ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-ink border-t-transparent animate-spin" />
              <p className="text-sm text-stone-warm">Loading school directory…</p>
            </div>
          ) : schools.length === 0 ? (
            <div className="empty-state py-16 rounded-xl border border-dashed border-ink/15 bg-paper">
              <Building2 className="w-10 h-10 mx-auto mb-4 text-ink/20" />
              <h3 className="empty-state-title">No schools yet</h3>
              <p className="text-sm mb-6">Be the first to onboard your school on EduCore.</p>
              <button onClick={() => navigate('/super-admin')} className="btn btn-brand">Onboard first school</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {schools.map(school => (
                <Reveal key={school._id || school.id}>
                  <div className="card card-pad h-full transition-colors hover:border-ink/40">
                    <div className="flex items-center gap-3.5 mb-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-ink/10">
                        <img src={school.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(school.schoolName)}&background=0D1B2A&color=fff&size=48&bold=true&format=svg`} alt={school.schoolName} className="w-full h-full object-cover"
                          onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(school.schoolName)}&background=0D1B2A&color=fff&size=48&bold=true&format=svg`; }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm leading-snug text-ink">{school.schoolName}</h3>
                        <span className="badge badge-slate mt-1">{school.plan || 'Starter'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-4 text-xs text-stone-warm">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" /> {school.subdomain}.localhost
                      </span>
                      <div className="flex gap-1.5">
                        {school.primaryColor && <span className="w-4 h-4 rounded-full border border-white shadow-sm" style={{ background: school.primaryColor }} />}
                        {school.secondaryColor && <span className="w-4 h-4 rounded-full border border-white shadow-sm" style={{ background: school.secondaryColor }} />}
                      </div>
                    </div>
                    <button onClick={() => launchTenant(school.subdomain)} className="btn btn-ink w-full">
                      Launch portal <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section className="py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="mb-14">
              <p className="eyebrow">From the principals themselves</p>
              <h2 className="font-display text-ink text-[clamp(1.8rem,3vw,2.6rem)]">What school leaders say.</h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map(({ quote, name, role, school, metric }, i) => (
              <Reveal key={name} delay={i * 100}>
                <div className="card card-pad flex flex-col h-full">
                  <div className="badge badge-brand self-start mb-5">
                    <TrendingUp className="w-3.5 h-3.5" /> {metric}
                  </div>
                  <div className="font-display text-5xl leading-none mb-4 -ml-1 text-paper-2">"</div>
                  <p className="text-sm leading-relaxed mb-6 flex-1 text-[#4A4440]">{quote}</p>
                  <div className="border-t border-ink/[0.06] pt-4">
                    <div className="font-semibold text-sm text-ink">{name}</div>
                    <div className="text-xs mt-0.5 text-stone-warm">{role}</div>
                    <div className="text-xs mt-0.5 text-stone-warm">{school}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PRICING ══ */}
      <section id="pricing" className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6 md:px-10">
          <Reveal>
            <div className="text-center mb-14">
              <p className="eyebrow">Pricing</p>
              <h2 className="font-display text-ink mb-4 text-[clamp(1.8rem,3vw,2.8rem)]">Transparent pricing. No surprises.</h2>
              <p className="text-base text-stone-deep">Start free, scale when you need. No hidden fees, ever.</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {plans.map(({ name, price, period, featured, desc, features: feats, cta }, i) => (
              <Reveal key={name} delay={i * 80}>
                <div className={`relative flex flex-col h-full rounded-xl p-7 border ${featured ? 'bg-ink border-ink' : 'bg-white border-ink/[0.12]'}`}>
                  {featured && <div className="absolute top-0 left-7 right-7 h-0.5 bg-brand" />}
                  <div className="mb-6">
                    <h3 className={`font-semibold text-lg mb-1.5 ${featured ? 'text-white' : 'text-ink'}`}>
                      {name}
                      {featured && <span className="badge ml-2 bg-brand/20 text-brand-light border-transparent align-middle">Most chosen</span>}
                    </h3>
                    <p className={`text-sm leading-relaxed ${featured ? 'text-white/55' : 'text-[#7A6F6A]'}`}>{desc}</p>
                  </div>
                  <div className="mb-7">
                    <span className={`font-display text-4xl ${featured ? 'text-white' : 'text-ink'}`}>{price}</span>
                    {period && <span className={`text-sm ml-1 ${featured ? 'text-white/40' : 'text-stone-warm'}`}>{period}</span>}
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {feats.map(f => (
                      <li key={f} className="flex items-center gap-2.5 text-sm">
                        <Check className={`w-4 h-4 shrink-0 ${featured ? 'text-brand-light' : 'text-brand'}`} />
                        <span className={featured ? 'text-white/75' : 'text-[#4A4440]'}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => navigate('/super-admin')} className={`btn w-full ${featured ? 'btn-brand' : 'btn-secondary'}`}>
                    {cta}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <p className="text-center text-sm mt-8 text-stone-warm">All plans include a 14-day free trial. No credit card required. Cancel anytime.</p>
          </Reveal>
        </div>
      </section>

      {/* ══ FAQ ══ */}
      <section id="faq" className="py-24 bg-paper">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[35%_62%] gap-16">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <p className="eyebrow">FAQ</p>
                <h2 className="font-display text-ink leading-tight mb-5 text-[clamp(1.8rem,2.5vw,2.4rem)]">
                  Questions we hear from school admins.
                </h2>
                <p className="text-sm leading-relaxed mb-6 text-stone-deep">
                  Can't find what you're looking for? Reach us at{' '}
                  <a href="mailto:dhruvjpatel5@gmail.com" className="text-brand underline underline-offset-2 hover:text-brand-hover">dhruvjpatel5@gmail.com</a>
                </p>
              </div>
            </Reveal>
            <div>
              {faqs.map(({ q, a }, i) => (
                <Reveal key={i} delay={i * 60}>
                  <div className="border-b border-ink/10 cursor-pointer" onClick={() => setActiveFaq(activeFaq === i ? null : i)}>
                    <div className="flex items-start gap-5 py-6">
                      <span className="font-display text-sm text-brand mt-0.5 shrink-0 w-6 text-right">{String(i+1).padStart(2,'0')}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="font-semibold text-sm leading-snug text-ink">{q}</h3>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${activeFaq === i ? 'bg-ink rotate-180' : 'bg-ink/[0.08]'}`}>
                            <ChevronDown className={`w-3.5 h-3.5 ${activeFaq === i ? 'text-white' : 'text-ink'}`} />
                          </div>
                        </div>
                        {activeFaq === i && (
                          <p className="text-sm leading-relaxed mt-3 pr-10 text-stone-deep">{a}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section id="contact" className="py-24 bg-white border-t border-ink/[0.08]">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <Reveal>
              <div>
                <p className="eyebrow">Get in touch</p>
                <h2 className="font-display text-ink leading-tight mb-6 text-[clamp(1.8rem,3vw,2.6rem)]">Let's talk about your school.</h2>
                <p className="text-base leading-relaxed mb-10 text-stone-deep max-w-[400px]">
                  Whether you need a custom enterprise plan or a personalized demo, our team is here to help your school go digital — without the complexity.
                </p>
                <div className="space-y-7">
                  {[
                    { icon: Mail, label: 'Email us', value: 'dhruvjpatel5@gmail.com' },
                    { icon: Phone, label: 'Call us', value: '+91 98249 34361' },
                    { icon: MapPin, label: 'Based in', value: 'Surat, Gujarat, India' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-4">
                      <div className="w-9 h-9 rounded-lg bg-paper border border-ink/[0.08] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-ink" />
                      </div>
                      <div>
                        <div className="eyebrow" style={{ color: 'var(--color-stone-warm)' }}>{label}</div>
                        <div className="text-sm font-medium text-ink">{value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div className="rounded-xl p-8 bg-paper border border-ink/[0.08]">
                <h3 className="font-semibold text-lg text-ink mb-6">Send a message</h3>
                {contactStatus.success && (
                  <div className="alert alert-success mb-5">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-px" />
                    <p>Thanks! We'll get back to you within 24 hours.</p>
                  </div>
                )}
                {contactStatus.error && (
                  <div className="alert alert-error mb-5">
                    <X className="w-4 h-4 shrink-0 mt-px" />
                    <p>{contactStatus.error}</p>
                  </div>
                )}
                <form className="space-y-4" onSubmit={handleContactSubmit}>
                  <div className="grid grid-cols-2 gap-4">
                    {[{ key: 'firstName', label: 'First name', ph: 'Priya' }, { key: 'lastName', label: 'Last name', ph: 'Sharma' }].map(({ key, label, ph }) => (
                      <div key={key}>
                        <label className="label" htmlFor={`contact-${key}`}>{label}</label>
                        <input id={`contact-${key}`} type="text" required placeholder={ph} value={contactForm[key]} onChange={e => setContactForm({ ...contactForm, [key]: e.target.value })} className="input" />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="label" htmlFor="contact-email">Email address</label>
                    <input id="contact-email" type="email" required placeholder="principal@school.com" value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} className="input" />
                  </div>
                  <div>
                    <label className="label" htmlFor="contact-message">Message</label>
                    <textarea id="contact-message" required rows={4} placeholder="Tell us about your school and what you're looking for..." value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} className="textarea resize-none" />
                  </div>
                  <button type="submit" disabled={contactStatus.loading} className="btn btn-ink btn-lg w-full">
                    {contactStatus.loading ? 'Sending…' : 'Send message'}
                  </button>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══ FINAL CTA ══ */}
      <section className="py-24 bg-ink">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <Reveal>
            <h2 className="font-display text-white leading-tight mb-6 text-[clamp(2.2rem,4.5vw,3.8rem)]">
              Give your school the digital infrastructure it deserves.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-base md:text-lg leading-relaxed mb-10 max-w-2xl mx-auto text-white/55">
              Join 500+ schools already running on EduCore. Set up your portal today — it's free to start, no credit card required.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => navigate('/super-admin')} className="btn btn-brand btn-lg">
                Get started free <ArrowRight className="w-5 h-5" />
              </button>
              <a href="#schools" className="btn btn-lg border border-white/25 text-white hover:border-white/60 hover:bg-white/5">
                Browse active schools <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="pt-16 pb-8 bg-ink-deep border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
            <div className="md:col-span-1">
              <img src={logo} alt="EduCore" className="h-8 mb-4 brightness-[10] opacity-75" />
              <p className="text-sm leading-relaxed mb-5 text-white/35">India's most trusted school management SaaS — giving every school a branded, secure digital home.</p>
              <div className="flex gap-3">
                {[FacebookIcon, TwitterIcon, LinkedinIcon].map((Icon, i) => (
                  <a key={i} href="#" aria-label="Social link" className="w-8 h-8 rounded-md bg-white/[0.06] text-white/40 hover:bg-white/[0.12] hover:text-white flex items-center justify-center transition-colors">
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
            {[
              { heading: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'How It Works', href: '#how-it-works' }, { label: 'Schools', href: '#schools' }, { label: 'Pricing', href: '#pricing' }] },
              { heading: 'Company', links: [{ label: 'Contact Us', href: '#contact' }, { label: 'Privacy Policy', href: '/privacy-policy' }, { label: 'Terms of Service', href: '/terms-of-service' }] },
              { heading: 'For Schools', links: [{ label: 'Admin Login', href: '/super-admin' }, { label: 'Onboard Your School', href: '/super-admin' }, { label: 'FAQ', href: '#faq' }] },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="eyebrow" style={{ color: 'rgba(255,255,255,0.3)' }}>{heading}</h4>
                <ul className="space-y-2.5">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      {href.startsWith('/') ? (
                        <Link to={href} className="text-sm text-white/45 hover:text-white transition-colors">
                          {label}
                        </Link>
                      ) : (
                        <a href={href} className="text-sm text-white/45 hover:text-white transition-colors">
                          {label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 text-xs border-t border-white/[0.06] text-white/25">
            <span>© {new Date().getFullYear()} EduCore. All rights reserved. Built with care in Surat, Gujarat.</span>
            <div className="flex gap-5">
              <Link to="/privacy-policy" className="hover:text-white/60 transition-colors">Privacy Policy</Link>
              <Link to="/terms-of-service" className="hover:text-white/60 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default MainLandingPage;
