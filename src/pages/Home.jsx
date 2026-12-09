import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useMotionTemplate, useTransform, useSpring } from 'framer-motion';
import useFetch from '../hooks/useFetch';
import { homeApi, getStorageUrl } from '../services/api';
import { Link } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import * as LucideIcons from 'lucide-react';
import EPHOD_INFO from '../data/ephod';
import { ProjectSkeleton } from '../components/UI/Skeleton';
import { useLanguage } from '../contexts/LanguageContext';
import translations from '../data/translations';
import './Home.css';

const LOCAL_PARTNERS = [
  { id: 'benevolencia', name: 'Bénévolencia Grand Lac',      logo: '/assets/logos/BENEVOLENCIA_GRAND_LAC.png' },
  { id: 'follereau',    name: 'Fondation Follereau',          logo: '/assets/logos/FONDATION_FOLLEREAU.png' },
  { id: 'ghovodi',      name: 'GHOVODI ASBL',                 logo: '/assets/logos/GHOVODIasbl.png' },
  { id: 'jrs',          name: 'JRS',                          logo: '/assets/logos/JRS.png' },
  { id: 'mercy',        name: 'Mercy Corps',                  logo: '/assets/logos/MERCY_CORPS.png' },
  { id: 'odh',          name: 'ODH',                          logo: '/assets/logos/ODH.png' },
  { id: 'pariss',       name: 'PARISS',                       logo: '/assets/logos/PARISS.png' },
  { id: 'racoj',        name: 'RACOJ Nord-Kivu',              logo: '/assets/logos/RACOJ_NORD-KIVU.png' },
  { id: 'save',         name: 'Save The Children',            logo: '/assets/logos/SAVE_THE_CHILDREN.png' },
  { id: 'unhcr',        name: 'UNHCR',                        logo: '/assets/logos/UNHCR.png' },
  { id: 'unicef',       name: 'UNICEF',                       logo: '/assets/logos/UNICEF.png' },
  { id: 'umoja',        name: 'Umoja In Action',              logo: '/assets/logos/Umoja_in_action.png' },
  { id: 'christian',    name: 'Christian Aid',                logo: '/assets/logos/christian_aid.png' },
];

// ─── Composant Grid Partenaires (V2 - Statique & Épuré) ───────────────────────
const PartnersGrid = ({ partners = [] }) => {
  // On combine les partenaires locaux avec ceux du backend pour ne pas vider la section
  const apiPartners = partners.map(p => ({ ...p, isLocal: false }));
  const localItems  = LOCAL_PARTNERS.map(p => ({ name: p.name, logo_path: p.logo, isLocal: true }));
  
  // On affiche les partenaires de l'API en premier, puis les locaux
  const allPartners = [...apiPartners, ...localItems];

  return (
    <div className="partners-static-grid">
      {allPartners.map((p, idx) => (
        <div key={p.id || `local-${idx}`} className="partner-grid-item">
          <img 
            src={p.isLocal ? p.logo_path : getStorageUrl(p.logo_path)} 
            alt={p.name} 
            className="partner-logo-static" 
            loading="lazy"
            width="140"
            height="70"
          />
        </div>
      ))}
    </div>
  );
};

// ─── Composant Typewriter (Technique Silicon Valley) ────────────────────────
const TypewriterTitle = ({ text }) => {
  const [displayText, setDisplayText] = useState("");
  
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayText(text.substring(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 100);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <span className="typewriter-text">
      {displayText}
      <motion.span 
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="cursor"
      >
        |
      </motion.span>
    </span>
  );
};

// ─── Composant SpotlightCard (Expertise V2 - Épuré) ────────────────
const SpotlightCard = ({ children, className }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for spotlight tracking
  const spotlightX = useSpring(mouseX, { stiffness: 200, damping: 25 });
  const spotlightY = useSpring(mouseY, { stiffness: 200, damping: 25 });

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <motion.div
      className={className}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {/* Content wrapper */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

// ─── Page Home ───────────────────────────────────────────────────────────────
const Home = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const { data, loading } = useFetch(homeApi);

  console.log('--- HOME COMPONENT SETTINGS ---', settings);

  const newsItems = data?.latestProjects || [];
  const services  = data?.services || [];
  const partners  = data?.partners || [];

  useEffect(() => {
    if (newsItems.length === 0) return;
    const interval = setInterval(() => {
      setCurrentNewsIndex((prev) => (prev + 1) % newsItems.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [newsItems.length]);

  const handleNext = () => setCurrentNewsIndex((prev) => (prev + 1) % newsItems.length);
  const handlePrev = () => setCurrentNewsIndex((prev) => (prev - 1 + newsItems.length) % newsItems.length);
  const handleDot  = (index) => setCurrentNewsIndex(index);

  const containerVariants = {
    hidden:  { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.3 } },
  };

  const itemVariants = {
    hidden:  { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } },
  };

  const currentTagline = (language === 'en' && settings.hero_title_en) ? settings.hero_title_en : (settings.hero_title || EPHOD_INFO.tagline);
  // Image par défaut si aucune image n'est définie dans le backend
  const DEFAULT_HERO = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop';
  const heroBg = settings.hero_image ? getStorageUrl(settings.hero_image) : DEFAULT_HERO;
  const letterVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } };

  // Remove global loader to allow incremental rendering (Hero & Expertise first)
  // if (loading) return (
  //   <div className="loader-container"><div className="loader" /></div>
  // );

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="home-page"
    >
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section 
        className="hero-rmda-photo"
        style={heroBg ? { backgroundImage: `url(${heroBg})` } : {}}
      >
        <div className="mesh-gradient-overlay" />
        <div className="container hero-content-rmda">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="hero-headline">
              <TypewriterTitle text={currentTagline.toUpperCase()} />
            </h1>
          </motion.div>

          <motion.div 
            variants={itemVariants} 
            className="hero-description-rmda"
            transition={{ delay: 2, duration: 1.2 }}
          >
            <p>
              {t(translations, 'home_lead_consultancy')}
            </p>
          </motion.div>

          <motion.div 
            variants={itemVariants} 
            className="hero-actions"
            transition={{ delay: 2.2 }}
          >
            <Link to="/contact"      className="btn btn-glass-outline">{t(translations, 'home_start_project')}</Link>
          </motion.div>
        </div>
      </section>


      {/* ── DOMAINES D'EXPERTISE (Summary on Home) ───────────────────────── */}
      <section className="section expertise-summary">
        <div className="container">
          <motion.div 
            className="section-header-centered"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">{t(translations, 'home_expertise_title')}</h2>
            <p className="section-subtitle">
              {t(translations, 'home_expertise_subtitle')}
            </p>
          </motion.div>

          <div className="expertise-grid-standard">
            {services.length > 0 ? (
              services.slice(0, 6).map((service, i) => {
                // icon_class contient un nom Lucide (ex: "Search", "BarChart3")
                const IconComp = LucideIcons[service.icon_class] || LucideIcons.Activity;
                return (
                  <SpotlightCard key={i} className="expertise-card-elite">
                    <div className="expertise-icon-wrapper-v2">
                      <IconComp size={32} />
                    </div>
                    <h3 className="expertise-title-v2">{language === 'en' ? (service.title_en || service.title_fr) : service.title_fr}</h3>
                    <p className="expertise-desc-v2">{language === 'en' ? (service.description_en || service.description_fr) : service.description_fr}</p>
                  </SpotlightCard>
                );
              })
            ) : (
              EPHOD_INFO.domains.slice(0, 4).map((domain, i) => {
                const IconComp = LucideIcons[domain.icon] || LucideIcons.Activity;
                return (
                  <SpotlightCard key={i} className="expertise-card-elite">
                    <div className="expertise-icon-wrapper-v2">
                      <IconComp size={32} className="relative z-10" />
                    </div>
                    <h3 className="expertise-title-v2">{domain.title}</h3>
                    <p className="expertise-desc-v2">{domain.description}</p>
                  </SpotlightCard>
                );
              })
            )}
          </div>

          <div className="view-all-services">
            <Link to="/nos-services" className="btn btn-outline">{t(translations, 'home_view_all_services')}</Link>
          </div>
        </div>
      </section>

      {/* ── SLIDER ACTUALITÉS ────────────────────────────────────────────── */}
      <section className="news-section">
        <div className="container news-flex">
          <div className="news-left">
            <h2 className="news-gold-title">
              {t(translations, 'home_news_title_1')}<br />
              {t(translations, 'home_news_title_2')}<br />
              {t(translations, 'home_news_title_3')}
            </h2>
            <Link to="/nos-realisations" className="btn btn-primary-burgundy">
              {t(translations, 'home_all_projects')}
            </Link>
          </div>

          <div className="news-right">
            <div className="featured-news-card">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="slider-item"
                  >
                    <ProjectSkeleton />
                  </motion.div>
                ) : newsItems.length > 0 ? (
                  <motion.div
                    key={newsItems[currentNewsIndex]?.id || currentNewsIndex}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, filter: 'blur(8px)' }}
                    transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                    className="slider-item"
                  >
                    <div className="news-image-overlay" />
                    <img
                      src={getStorageUrl(newsItems[currentNewsIndex]?.image_path)}
                      alt={newsItems[currentNewsIndex]?.title_fr || 'Actualité'}
                      className="news-image"
                      loading="lazy"
                    />
                    <div className="news-card-content">
                      <h3>{language === 'en' ? (newsItems[currentNewsIndex]?.title_en || newsItems[currentNewsIndex]?.title_fr) : newsItems[currentNewsIndex]?.title_fr}</h3>
                      <p>
                        {((language === 'en' ? (newsItems[currentNewsIndex]?.description_en || newsItems[currentNewsIndex]?.description_fr) : newsItems[currentNewsIndex]?.description_fr))
                           ?.replace(/<[^>]*>/g, '')
                           .substring(0, 150)}...
                      </p>
                      <Link to="/nos-realisations" className="btn btn-glass-outline" style={{ display: 'inline-flex', marginTop: '1rem' }}>
                        {t(translations, 'learn_more')}
                      </Link>
                    </div>
                    <motion.div
                      key={`progress-${currentNewsIndex}`}
                      className="slider-progress-bar"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 5, ease: 'linear' }}
                    />
                  </motion.div>
                ) : (
                  /* Placeholder quand BDD vide */
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="slider-item slider-placeholder"
                  >
                    <div className="news-card-content">
                      <h3>Bientôt disponible</h3>
                      <p>Les dernières réalisations d'Ephod Consulting apparaîtront ici.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {newsItems.length > 1 && (
                <>
                  <div className="news-nav-arrows">
                    <span className="arrow-left" onClick={handlePrev} role="button" aria-label="Précédent">‹</span>
                    <span className="arrow-right" onClick={handleNext} role="button" aria-label="Suivant">›</span>
                  </div>
                  <div className="news-nav-dots">
                    {newsItems.map((_, idx) => (
                      <span
                        key={idx}
                        className={`dot ${idx === currentNewsIndex ? 'active' : ''}`}
                        onClick={() => handleDot(idx)}
                        role="button"
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── PARTENAIRES — Marquee infini ─────────────────────────────────── */}
      <section className="partners-section">
        <div className="container">
          <motion.h2
            className="partners-title"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            {t(translations, 'home_partners_title')}
          </motion.h2>
          <p className="partners-subtitle">
            {t(translations, 'home_partners_subtitle')}
          </p>
        </div>
        <PartnersGrid partners={partners} />
      </section>

    </motion.div>
  );
};

export default Home;
