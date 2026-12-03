import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Fingerprint, CreditCard, ScrollText, Map, Contact, Car, Plane, Vote, IndianRupee, GraduationCap, Bus, Printer, MapPin, Phone, ChevronLeft, ChevronRight, Lock, ExternalLink } from 'lucide-react';
import { SHOP_NAME, PHONE_DISPLAY, WHATSAPP, ADDRESS, MAP_QUERY, LOCATION_IMG, BANNER_IMG } from '../config.js';

/* ------------------------------------------------------------------
   IMAGE SLIDES  (images are inside:  frontend/public/ )
   To add more slides later, just add one more line to this list.
------------------------------------------------------------------- */
const SLIDE_SECONDS = 5; // time before it goes to the next slide
const SLIDES = [
  { src: '/adhaar.png', alt: 'Aadhaar services at your e-Sevai centre' },
  { src: '/pan.png', alt: 'PAN card services at your e-Sevai centre' },
  { src: '/passport.png', alt: 'Passport services' },
   { src: '/tnega.png', alt: 'all tnega certificate' },
  { src: '/chitta-patta.png', alt: 'Chitta and Patta land records' },
  { src: '/train-bus.png', alt: 'Train and bus ticket booking' },
  { src: '/ration.png', alt: 'ration card' },
  { src: '/voter.png', alt: 'voter card' },
  { src: '/flight.png', alt: 'flight booking' },
  { src: '/birth-death.png', alt: 'Birth and death certificate' },
   { src: '/xerox.png', alt: 'xerox lamination color printout ' },
    { src: '/mobile.png', alt: 'recharge' },
  // { src: '/ration-card.png', alt: 'Ration card services' },
];

/* Service cards shown below the slider */
const SERVICES = [
  { id: 'aadhaar', icon: Fingerprint, title: 'Aadhaar Services', line: 'New enrolment, update and print at one counter.', from: '#ff7a18', to: '#af002d' },
  { id: 'pan', icon: CreditCard, title: 'PAN Card', line: 'Apply for a new PAN or correct the one you have.', from: '#5b43f5', to: '#1b1464' },
  { id: 'cert', icon: ScrollText, title: 'Government Certificates', line: 'EC, BC, CC, IC and more, applied online for you.', from: '#0b6bcb', to: '#08224d' },
  { id: 'patta', icon: Map, title: 'Patta, Chitta, Adangal, FMB', line: 'Land records without running around offices.', from: '#2e9e5b', to: '#0c4a2a' },
  { id: 'ration', icon: Contact, title: 'Ration Card', line: 'New card and every kind of update.', from: '#12a08e', to: '#064e55' },
  { id: 'passport', icon: Plane, title: 'Passport', line: 'Apply for a passport and track it until it arrives.', from: '#2d4fd0', to: '#0a1a5c' },
  { id: 'voter', icon: Vote, title: 'Voter ID', line: 'New voter ID or correction in your details.', from: '#8e44ad', to: '#3b1250' },
  { id: 'pay', icon: IndianRupee, title: 'Payments and Money Transfer', line: 'Pay bills and send money from one place.', from: '#0fb9a8', to: '#04535b' },
  { id: 'edu', icon: GraduationCap, title: 'Education Services', line: 'Applications, results and certificates for students.', from: '#f5a623', to: '#7a4a00' },
  { id: 'ticket', icon: Bus, title: 'Train, Bus and Flight Tickets', line: 'Book your journey without the queue.', from: '#ff5a6e', to: '#7a1230' },
  { id: 'print', icon: Printer, title: 'Print, Scan, Xerox, Lamination', line: 'Colour and black and white, fast and affordable.', from: '#3a6ea5', to: '#10233d' },
];

/* Slider styles live here so this one file is all you need to replace */
const SLIDER_CSS = `
.img-slider { position: relative; background: linear-gradient(160deg, #0b1230, #1c2a5a); padding-top: 68px; }
.s-frame { position: relative; margin: 0 auto; width: min(100%, calc((100vh - 68px) * 16 / 9)); width: min(100%, calc((100svh - 68px) * 16 / 9)); aspect-ratio: 16 / 9; overflow: hidden; background: #0b1230; touch-action: pan-y; }
.s-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; cursor: grab; user-select: none; }
.s-img:active { cursor: grabbing; }
.s-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 3; width: 52px; height: 52px; border-radius: 50%; border: 0; background: rgba(11,18,48,.5); color: #fff; display: grid; place-items: center; backdrop-filter: blur(6px); opacity: 0; transition: opacity .25s, background .2s, transform .2s; }
.s-frame:hover .s-arrow { opacity: 1; }
.s-arrow:hover { background: rgba(11,18,48,.9); transform: translateY(-50%) scale(1.1); }
.s-prev { left: 18px; } .s-next { right: 18px; }
.s-progress { position: absolute; left: 0; right: 0; bottom: 0; height: 5px; background: rgba(255,255,255,.2); z-index: 3; }
.s-bar { display: block; height: 100%; background: #ffb020; animation: sFill var(--secs) linear forwards; }
@keyframes sFill { from { width: 0; } to { width: 100%; } }
.s-dots { position: absolute; left: 0; right: 0; bottom: 16px; z-index: 3; display: flex; justify-content: center; gap: 8px; }
.s-dot { width: 10px; height: 10px; border-radius: 99px; border: 0; padding: 0; background: rgba(255,255,255,.55); box-shadow: 0 1px 4px rgba(0,0,0,.4); transition: width .3s, background .3s; }
.s-dot.on { width: 34px; background: #ffb020; }
@media (max-width: 700px) { .s-arrow { width: 38px; height: 38px; opacity: 1; } .s-dots { bottom: 10px; } .s-dot { width: 7px; height: 7px; } .s-dot.on { width: 22px; } }
`;

function Slider() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const total = SLIDES.length;

  const go = (n, d = 1) => { setDir(d); setI((n + total) % total); };

  // auto move to next slide every SLIDE_SECONDS
  useEffect(() => {
    if (paused || total < 2) return;
    const t = setTimeout(() => { setDir(1); setI((x) => (x + 1) % total); }, SLIDE_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [i, paused, total]);

  // load the next image early so the change is smooth
  useEffect(() => { const n = new Image(); n.src = SLIDES[(i + 1) % total].src; }, [i, total]);

  const variants = {
    enter: (d) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0.5 }),
    center: { x: 0, opacity: 1 },
    exit: (d) => ({ x: d > 0 ? '-35%' : '35%', opacity: 0 }),
  };

  return (
    <section className="img-slider" aria-roledescription="carousel" aria-label="Our services"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="s-frame">
        <AnimatePresence initial={false} custom={dir}>
          <motion.img key={i} className="s-img" src={SLIDES[i].src} alt={SLIDES[i].alt} draggable={false}
            custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
            onDragEnd={(_, { offset }) => { if (offset.x < -80) go(i + 1, 1); else if (offset.x > 80) go(i - 1, -1); }} />
        </AnimatePresence>
        <button className="s-arrow s-prev" aria-label="Previous slide" onClick={() => go(i - 1, -1)}><ChevronLeft /></button>
        <button className="s-arrow s-next" aria-label="Next slide" onClick={() => go(i + 1, 1)}><ChevronRight /></button>
        <div className="s-dots">
          {SLIDES.map((s, k) => <button key={s.src} className={'s-dot' + (k === i ? ' on' : '')} aria-label={'Go to slide ' + (k + 1)} onClick={() => go(k, k > i ? 1 : -1)} />)}
        </div>
        <div className="s-progress">
          {!paused && <i key={i} className="s-bar" style={{ '--secs': SLIDE_SECONDS + 's' }} />}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="section" id="services">
      <h2 className="h2">All government and online services under one roof</h2>
      <p className="sub">Bring your documents. We do the online work, quick and reliable.</p>
      <div className="grid">
        {SERVICES.map((s, k) => {
          const I = s.icon;
          return (
            <motion.article key={s.id} className="card" style={{ '--from': s.from, '--to': s.to }}
              initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: (k % 4) * 0.08 }}
              whileHover={{ y: -8, rotate: -0.6 }}>
              <div className="card-icon"><I size={28} /></div>
              <h3>{s.title}</h3>
              <p>{s.line}</p>
            </motion.article>
          );
        })}
      </div>
      <motion.div className="banner" initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
        <img src={BANNER_IMG} alt="A4 Internet and e-Sevai Center services" loading="lazy" />
      </motion.div>
    </section>
  );
}

function Ticker() {
  const items = ['Aadhaar', 'PAN Card', 'Certificates', 'Patta and Chitta', 'Ration Card', 'Driving Licence', 'Passport', 'Voter ID', 'Payments', 'Tickets', 'Print and Xerox'];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{[...items, ...items].map((t, k) => <span key={k}>{t}</span>)}</div>
    </div>
  );
}

function Footer() {
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
  return (
    <footer className="footer" id="visit">
      <div className="footer-grid">
        <div>
          <h2 className="h2 light">Visit {SHOP_NAME}</h2>
          <a className="loc-photo" href={mapsLink} target="_blank" rel="noreferrer" aria-label="Open shop location in Google Maps">
            <img src={LOCATION_IMG} alt="Satellite map showing A4 Internet on the main road in Alathur" />
            <span className="pin"><i /><b>A4 Internet</b></span>
            <span className="loc-open"><ExternalLink size={15} /> Open in Google Maps</span>
          </a>
          <p className="foot-line"><MapPin size={18} /> {ADDRESS}</p>
          <p className="foot-line"><Phone size={18} /> <a href={`tel:+${WHATSAPP}`}>{PHONE_DISPLAY}</a></p>
        </div>
        <div className="map">
          <iframe title="A4 Internet location" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`} />
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {SHOP_NAME}, Alathur, Kallakurichi</span>
        <Link to="/admin" className="admin-link"><Lock size={14} /> Admin</Link>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <style>{SLIDER_CSS}</style>
      <header className="nav">
        <a className="logo" href="#top"><b>A4</b> Internet</a>
        <nav>
          <a href="#services">Services</a>
          <a href="#visit">Visit us</a>
          <a className="btn btn-sm" href={`tel:+${WHATSAPP}`}><Phone size={16} /> Call</a>
        </nav>
      </header>
      <main id="top">
        <Slider />
        <Ticker />
        <Services />
      </main>
      <Footer />
    </>
  );
}
