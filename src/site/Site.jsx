import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONTENT } from '../../shared/default-content.js';
import { api } from '../lib/api.js';
import { scrollToId } from '../lib/helpers.js';
import { SiteContext } from './context.js';
import Header from './Header.jsx';
import Hero from './Hero.jsx';
import Marquee from './Marquee.jsx';
import About from './About.jsx';
import Services from './Services.jsx';
import WhyUs from './WhyUs.jsx';
import Process from './Process.jsx';
import Equipment from './Equipment.jsx';
import Gallery from './Gallery.jsx';
import VideoSection from './VideoSection.jsx';
import Faq from './Faq.jsx';
import Contact from './Contact.jsx';
import Footer from './Footer.jsx';
import FloatingActions from './FloatingActions.jsx';

export default function Site() {
  const [content, setContent] = useState(null);
  const [quoteRequest, setQuoteRequest] = useState(null);
  const [playSignal, setPlaySignal] = useState(0);

  useEffect(() => {
    let alive = true;
    api('/api/site')
      .then((data) => {
        if (!alive) return;
        if (data?.settings) setContent(data);
        else setContent(structuredClone(DEFAULT_CONTENT));
      })
      .catch(() => {
        if (alive) setContent(structuredClone(DEFAULT_CONTENT));
      });
    return () => {
      alive = false;
    };
  }, []);

  const watchVideo = useCallback(() => {
    scrollToId('video');
    setPlaySignal((n) => n + 1);
  }, []);

  const requestQuote = useCallback((service) => {
    setQuoteRequest({ title: service.title, ts: Date.now() });
    window.setTimeout(() => scrollToId('contact'), 80);
  }, []);

  if (!content) {
    return (
      <div className="site-loader" role="status" aria-live="polite">
        <img src="/images/brand/logo-mark.webp" alt="" width="92" height="70" />
        <span>Chargement du site…</span>
      </div>
    );
  }

  return (
    <SiteContext.Provider value={content}>
      <a className="skip-link" href="#contenu">
        Aller au contenu principal
      </a>
      <Header />
      <main id="contenu">
        <Hero onWatchVideo={watchVideo} />
        <Marquee />
        <About />
        <Services onRequestQuote={requestQuote} />
        <WhyUs />
        <Process />
        <Equipment />
        <Gallery />
        <VideoSection playSignal={playSignal} />
        <Faq />
        <Contact quoteRequest={quoteRequest} />
      </main>
      <Footer />
      <FloatingActions />
    </SiteContext.Provider>
  );
}
