import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { biz } from './config.js';
import Journey from './Journey.jsx';

const services = [
  ['truck', 'Goods Transport', 'Reliable transportation for your goods from pickup to destination.'],
  ['full-load', 'Full Truck Load', 'Dedicated truck booking for your entire consignment.'],
  ['part-load', 'Part Load', 'Ship smaller consignments without booking a full truck.'],
  ['all-india', 'All India Service', 'Talk to us about your transport requirements across India.']
];
const faqs = [
  ['How is the freight rate calculated?', 'The freight rate depends on pickup and destination, goods weight and volume, truck type, distance, loading requirements and delivery timeline. Share these details for a tailored quote.'],
  ['What is a full truck load?', 'A full truck load means the vehicle is dedicated to one customer or consignment. It is suitable when you have enough goods to use the full truck or want a direct shipment.'],
  ['What is a part load?', 'A part load means you share truck space with other compatible consignments. It is a cost-effective option for smaller goods that do not require a complete vehicle.'],
  ['How long will delivery take?', 'Delivery time depends on the route, distance, road conditions and shipment priority. Our team confirms an estimated pickup and delivery schedule when you request a quote.'],
  ['How should I prepare goods for transport?', 'Use strong, labelled packaging and separate fragile items clearly. Share the dimensions, approximate weight and any special handling instructions with our team.'],
  ['How can I get a quote?', 'Fill out the quote form with your name, mobile number, pickup city, destination and goods details. You can also contact us directly through WhatsApp or phone.']
];
const benefits = [
  ['01', 'Safe & secure', 'We handle your goods with care throughout the journey.'],
  ['02', 'Timely delivery', 'Clear communication about pickup and delivery.'],
  ['03', 'Competitive rates', 'Request a quote based on your route and consignment.']
];
const steps = [
  ['01', 'Share your details', 'Tell us your pickup location, destination and goods details.'],
  ['02', 'Confirm your rate', 'Discuss your route and freight with our team.'],
  ['03', 'Book your transport', 'Finalise the details and move ahead with your booking.']
];

const whatsappUrl = message =>
  `https://wa.me/${biz.whatsapp}?text=${encodeURIComponent(message)}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  [biz.address, biz.city, biz.region, biz.postalCode].filter(Boolean).join(', ')
)}`;
const reviewUrl = biz.googleReviewUrl || mapsUrl;
const trackContact = (method, location) => {
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', 'contact_click', {
    method,
    contact_location: location
  });
};

function Crates() {
  // isometric line boxes: [x, y] of each top corner
  const boxes = [[90, 120], [210, 120], [150, 154], [150, 86]];
  return (
    <svg className="crates reveal" viewBox="0 0 300 250" aria-hidden="true">
      {boxes.map(([x, y], n) => (
        <g key={n} className="crate" style={{ animationDelay: `${n * -0.9}s` }}>
          <path d={`M${x} ${y - 34}l58 33-58 33-58-33z`} />
          <path d={`M${x - 58} ${y - 1}v36l58 33v-36zM${x + 58} ${y - 1}v36l-58 33`} />
          <path className="tape" d={`M${x - 29} ${y - 18}l58 33v18`} />
        </g>
      ))}
    </svg>
  );
}

function Marquee() {
  const words = ['Goods Transport', 'Full Truck Load', 'Part Load', 'All India Service'];
  return (
    <div className="marquee" aria-hidden="true">
      <div>{[...words, ...words, ...words, ...words].map((w, n) => <span key={n}>{w}</span>)}</div>
    </div>
  );
}

function ReviewCard() {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(reviewUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#20231f', light: '#ffffff' },
      errorCorrectionLevel: 'M'
    }).then(setQr).catch(() => setQr(''));
  }, []);
  return (
    <article className="review-card reveal">
      <div className="review-copy">
        <span className="eyebrow">HAPPY WITH OUR SERVICE?</span>
        <h2>Share your experience.</h2>
        <p>Scan the QR code or tap below to leave us a Google review.</p>
        <a className="btn btn-primary" href={reviewUrl} target="_blank" rel="noreferrer" onClick={() => trackContact('google_review', 'review_card')}>
          Leave a Google review <span aria-hidden="true">↗</span>
        </a>
      </div>
      {qr && (
        <a className="review-qr" href={reviewUrl} target="_blank" rel="noreferrer" aria-label="Open Google review page" onClick={() => trackContact('google_review_qr', 'review_card')}>
          <img src={qr} alt="QR code for the Google review page" />
          <span>Scan to review</span>
        </a>
      )}
    </article>
  );
}

function ServiceIcon({ type }) {
  if (type === 'full-load') return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M6 12h25v23H6zM31 20h7l5 7v8H31z" /><circle cx="13" cy="36" r="4" /><circle cx="37" cy="36" r="4" />
      <path d="M11 18h14M11 24h10" />
    </svg>
  );
  if (type === 'part-load') return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M9 17l15-8 15 8v20H9z" /><path d="M24 9v28M9 17l15 8 15-8M24 25l15-8M24 25L9 17" />
      <path d="M16 29h16" />
    </svg>
  );
  if (type === 'all-india') return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="17" /><path d="M7 24h34M24 7c5 5 7 11 7 17s-2 12-7 17c-5-5-7-11-7-17S19 12 24 7z" />
    </svg>
  );
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M5 13h25v21H5zM30 21h8l6 7v6H30z" /><circle cx="12" cy="35" r="4" /><circle cx="37" cy="35" r="4" />
      <path d="M10 19h14M10 25h10" />
    </svg>
  );
}

function Quote() {
  const empty = { name: '', phone: '', from: '', to: '', goods: '', website: '' };
  const [f, setF] = useState(empty);
  const [status, setStatus] = useState('');
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    if (!popup) return;
    const timer = window.setTimeout(() => setPopup(null), 6000);
    const closeOnEscape = event => {
      if (event.key === 'Escape') setPopup(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [popup]);
  const field = (k, label, extra = {}) => (
    <input
      name={k}
      placeholder={label}
      aria-label={label}
      value={f[k]}
      onChange={e => setF({ ...f, [k]: e.target.value })}
      {...extra}
    />
  );
  const wa = whatsappUrl(
    `Hello, I would like a goods transport quote.\nName: ${f.name || '-'}\nMobile: ${f.phone || '-'}\nPickup: ${f.from || '-'}\nDestination: ${f.to || '-'}\nGoods/weight: ${f.goods || '-'}`
  );
  async function submit(e) {
    e.preventDefault();
    setStatus('sending');
    try {
      const r = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f)
      });
      if (r.ok) {
        setF(empty);
        setStatus('');
        setPopup({
          type: 'success',
          title: 'Quote sent successfully!',
          message: 'Thank you! Our team has received your enquiry and will contact you soon.'
        });
      } else {
        setStatus('error');
        setPopup({
          type: 'error',
          title: 'Could not send your quote',
          message: 'Please try again or send the details directly on WhatsApp.'
        });
      }
    } catch {
      setStatus('error');
      setPopup({
        type: 'error',
        title: 'Could not send your quote',
        message: 'Please check your connection or send the details directly on WhatsApp.'
      });
    }
  }

  return (
    <div className="quote-layout">
      <div className="quote-copy">
        <span className="eyebrow">LET'S TALK</span>
        <h2>Get a transport quote</h2>
        <p>Send us your pickup and destination details on WhatsApp. Our team will get in touch.</p>
        <a className="btn btn-whatsapp" href={whatsappUrl('Hello, I would like a goods transport quote.')} target="_blank" rel="noreferrer" onClick={() => trackContact('whatsapp', 'quote_section')}>
          <span aria-hidden="true">◉</span> Chat with us on WhatsApp
        </a>
        <a className="quote-phone" href={`tel:+91${biz.phones[0]}`} onClick={() => trackContact('phone', 'quote_section')}>Or call us: +91 {biz.phones[0]}</a>
      </div>
      <form onSubmit={submit} className="quote-form">
        <h3>Request a quote</h3>
        <p>Fill out the form, or start a chat with us on WhatsApp. See our <a href="/privacy"><u>Privacy Policy</u></a>.</p>
        <div className="form-grid">
          {field('name', 'Your name', { required: true, minLength: 2, maxLength: 80, autoComplete: 'name' })}
          {field('phone', 'Mobile number', { required: true, type: 'tel', pattern: '[6-9][0-9]{9}', title: '10 digit mobile number', inputMode: 'numeric', maxLength: 10, autoComplete: 'tel' })}
          {field('from', 'Pickup city', { required: true, maxLength: 80 })}
          {field('to', 'Destination city', { required: true, maxLength: 80 })}
        </div>
        {field('goods', 'Goods and weight (optional)', { maxLength: 300 })}
        <input className="trap" tabIndex="-1" autoComplete="off" aria-hidden="true" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} />
        <button className="btn btn-submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Submit request'}
        </button>
        <a className="btn btn-whatsapp form-whatsapp" href={wa} target="_blank" rel="noreferrer" onClick={() => trackContact('whatsapp', 'quote_form')}>
          Send details on WhatsApp ↗
        </a>
        <p className="form-status" role="status" aria-live="polite">
          {status === 'error' && 'We could not save your enquiry. Please send it directly on WhatsApp.'}
        </p>
      </form>
      {popup && (
        <div className="quote-popup-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setPopup(null);
        }}>
          <div className={`quote-popup ${popup.type}`} role="alertdialog" aria-modal="true" aria-labelledby="quote-popup-title">
            <button className="quote-popup-close" type="button" aria-label="Close" onClick={() => setPopup(null)}>×</button>
            <div className="quote-popup-icon">{popup.type === 'success' ? '✓' : '!'}</div>
            <div>
              <h3 id="quote-popup-title">{popup.title}</h3>
              <p>{popup.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(
      es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));

    const root = document.documentElement;
    const onScroll = () => root.style.setProperty('--p', window.scrollY / Math.max(1, root.scrollHeight - window.innerHeight));
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 3D tilt for mouse-enabled devices only
    const fine = window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches;
    const cards = fine ? [...document.querySelectorAll('.service-card,.step-card,.quote-form')] : [];
    const move = e => {
      const c = e.currentTarget, r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * (c.tagName === 'FORM' ? 3 : 9)}deg`;
    };
    const leave = e => { e.currentTarget.style.rotate = ''; };
    cards.forEach(c => { c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave); });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      cards.forEach(c => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); });
    };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <nav className="nav">
        <a className="brand" href="#home" aria-label={`${biz.name} home`}>
          <span className="brand-mark">S</span>
          <span>SWASTIK<small>GOODS SERVICE</small></span>
        </a>
        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#about">About us</a>
          <a href="#process">How it works</a>
          <a href="#faq">FAQ</a>
          <a href="#location">Location</a>
        </div>
        <a className="nav-cta" href="#quote">Get a quote <span aria-hidden="true">↗</span></a>
        <details className="menu">
          <summary aria-label="Menu"><i /><i /><i /></summary>
          <div onClick={e => e.currentTarget.parentElement.removeAttribute('open')}>
            <a href="#services">Services</a>
            <a href="#about">About us</a>
            <a href="#process">How it works</a>
            <a href="#faq">FAQ</a>
            <a href="#location">Location</a>
            <a href={`tel:+91${biz.phones[0]}`} onClick={() => trackContact('phone', 'mobile_menu')}>Call now</a>
          </div>
        </details>
      </nav>
      <Journey quoteHref={whatsappUrl('Hello, I would like a goods transport quote.')} />
      <main>
        <Marquee />
        <section id="services" className="section services-section">
          <div className="section-heading reveal">
            <div><span className="eyebrow">TRANSPORT THAT FITS YOUR NEEDS</span><h2>Transport for the way you work.</h2></div>
            <p>Tell us about your goods and route. We’ll help you explore the right transport option.</p>
          </div>
          <div className="service-grid">
            {services.map(([icon, title, text], n) => (
              <article className="service-card reveal" style={{ transitionDelay: `${n * 90}ms` }} key={title}>
                <span className="service-icon" aria-hidden="true"><ServiceIcon type={icon} /></span>
                <span className="card-number">0{n + 1}</span>
                <h3>{title}</h3><p>{text}</p>
                <a href="#quote" aria-label={`Ask about ${title}`}>Ask about this service <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        </section>
        <section id="about" className="about-section">
          <div className="about-inner">
            <div className="about-intro reveal">
              <span className="eyebrow">SWASTIK GOODS SERVICE</span>
              <h2>Your goods.<br /><em>Our commitment.</em></h2>
              <p>We make transport straightforward, with clear communication from your first enquiry. Share your requirements and our team will guide you through the available options.</p>
              <a className="text-link" href="#quote">Tell us what you need <span aria-hidden="true">→</span></a>
              <Crates />
            </div>
            <div className="benefit-list">
              {benefits.map(([number, title, text]) => (
                <article className="benefit reveal" key={number}>
                  <span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><b aria-hidden="true">↗</b>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="process" className="section process-section">
          <div className="section-heading reveal">
            <div><span className="eyebrow">THREE SIMPLE STEPS</span><h2>A simple way to get started.</h2></div>
          </div>
          <div className="steps-grid">
            <div className="route reveal" aria-hidden="true"><i>🚚</i></div>
            {steps.map(([number, title, text]) => (
              <article className="step-card reveal" key={number}>
                <span>{number}</span><h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="location" className="location-section">
          <div className="location-wrap">
            <div className="location-heading reveal">
              <span className="eyebrow">FIND US IN SURAT</span>
              <h2>Visit our office.</h2>
              <p>We’re located near Palasana Chokadi, with Shivam Hospital and SDJ International School nearby.</p>
            </div>
            <div className="location-card reveal">
              <div className="location-details">
                <span className="location-label">OFFICE ADDRESS</span>
                <h3>Swastik Goods Service</h3>
                <address>
                  {biz.address}<br />
                  {biz.city}, {biz.region} {biz.postalCode}
                </address>
                <div className="location-actions">
                  <a className="btn btn-primary" href={mapsUrl} target="_blank" rel="noreferrer">Get directions <span aria-hidden="true">↗</span></a>
                  <a className="location-call" href={`tel:+91${biz.phones[0]}`} onClick={() => trackContact('phone', 'location')}>Call +91 {biz.phones[0]}</a>
                </div>
                <ReviewCard />
              </div>
              <div className="location-art" aria-hidden="true">
                <span className="location-pin">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" fill="currentColor" />
                    <circle cx="12" cy="10" r="2.5" fill="#f5b800" />
                  </svg>
                </span>
                <span className="location-art-label">OUR OFFICE</span>
                <strong>{biz.city}</strong>
                <span className="location-region">{biz.region}, INDIA</span>
              </div>
            </div>
          </div>
        </section>
        <section id="faq" className="faq-section">
          <div className="faq-wrap">
            <div className="faq-heading reveal">
              <div>
                <span className="eyebrow">FREQUENTLY ASKED QUESTIONS</span>
                <h2>Answers before you ship.</h2>
              </div>
              <p>Everything you need to know about rates, load types and the transport process.</p>
            </div>
            <div className="faq-grid">
              {faqs.map(([question, answer], n) => (
                <details className="faq-item reveal" key={question} style={{ transitionDelay: `${n * 50}ms` }}>
                  <summary><span>{question}</span><i aria-hidden="true">+</i></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section id="quote" className="quote-section">
          <Quote />
        </section>
      </main>
      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">S</span><span>SWASTIK<small>GOODS SERVICE</small></span>
        </a>
        <div className="footer-contact">
          <span>GET IN TOUCH</span>
          {biz.owner && <p>{biz.owner}</p>}
          {biz.city && <p>Service location: {biz.city}</p>}
          {biz.phones.map(p => <a key={p} href={`tel:+91${p}`} onClick={() => trackContact('phone', 'footer')}>+91 {p}</a>)}
          {biz.address && <a href="#location">View office address</a>}
          {biz.email && <a href={`mailto:${biz.email}`}>{biz.email}</a>}
        </div>
        <div className="footer-links"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms &amp; Conditions</a></div>
        <div className="footer-end"><span>Goods transport, made simple.</span><a href="#home">Back to top ↑</a></div>
      </footer>
      <a
        className="float"
        href={whatsappUrl('Hello, I would like to know more about your goods transport services.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Start a chat on WhatsApp"
        onClick={() => trackContact('whatsapp', 'floating_button')}
      ><span aria-hidden="true">◉</span><span>Chat on WhatsApp</span></a>
    </>
  );
}
