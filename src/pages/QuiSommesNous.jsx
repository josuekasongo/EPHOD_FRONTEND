import React from 'react';
import { motion } from 'framer-motion';
import useFetch from '../hooks/useFetch';
import { useSettings } from '../contexts/SettingsContext';
import { teamApi, getStorageUrl } from '../services/api';
import EPHOD_INFO from '../data/ephod';
import { User, CheckCircle, Shield, Target, Briefcase, Building2, Globe2, MapPin, Truck, Laptop, Smartphone, Radio, Navigation, Star, Scale, Zap, Fingerprint } from 'lucide-react';
import Skeleton from '../components/UI/Skeleton';
import { useLanguage } from '../contexts/LanguageContext';
import translations from '../data/translations';
import './QuiSommesNous.css';

const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const QuiSommesNous = () => {
  const { language, t } = useLanguage();
  const { data, loading } = useFetch(teamApi);
  const { settings, loadingSettings } = useSettings();

  // Données dynamiques depuis le backend (avec fallbacks bilingues)
  const description = language === 'en' 
    ? (settings.about_description_en || settings.about_description || EPHOD_INFO.description_en || EPHOD_INFO.description)
    : (settings.about_description || EPHOD_INFO.description);

  const mission = language === 'en'
    ? (settings.about_mission_en || settings.about_mission || EPHOD_INFO.mission_en || EPHOD_INFO.mission)
    : (settings.about_mission || EPHOD_INFO.mission);

  const fullContent = `${description} ${mission}`;
  


  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="about-page-modern"
    >
      {/* ── CINEMATIC HERO ────────────────────────────────────────────────── */}
      <section className="about-hero">
        <div className="container overflow-hidden">
          <motion.div variants={itemVariants} className="about-hero-content">
            <h1 className="h1-display">
              {t(translations, 'about_hero_title_1')} <br/>
              <span className="text-outline">{t(translations, 'about_hero_title_2')}</span>
            </h1>
          </motion.div>
        </div>
        <div className="hero-scroll-indicator">
          <div className="mouse-wheel"></div>
        </div>
      </section>

      {/* ── CORE IDENTITY (MISSION & VISION) ─────────────────────────────── */}
      <section className="section bg-white border-y border-gray-100">
        <div className="container grid-two-cols">
          <motion.div 
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="identity-block pr-8 border-r border-gray-50"
          >
            <div className="icon-badge">
              <Target size={20} />
            </div>
            <h2 className="h2-subtitle">{t(translations, 'about_mission_title')}</h2>
            {loadingSettings ? (
              <div className="p-classic" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                <Skeleton width="100%" height="20px" />
                <Skeleton width="100%" height="20px" />
                <Skeleton width="80%" height="20px" />
              </div>
            ) : (
              <p className="p-classic">{fullContent}</p>
            )}
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="about-team-photo-wrapper"
          >
            {loadingSettings ? (
              <Skeleton width="100%" height="100%" style={{ minHeight: '400px', borderRadius: '24px' }} />
            ) : (
              <img 
                src={settings.about_image ? getStorageUrl(settings.about_image) : "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop"} 
                alt="L'équipe EPHOD Consulting" 
                className="about-team-photo"
              />
            )}
          </motion.div>
        </div>
      </section>




      {/* ── NOS PRINCIPES (VALEURS) ───────────────────────────────────────── */}
      <section className="section bg-light border-y border-gray-100">
        <div className="container">
          <div className="section-header-center">
            <span className="overline-red">{t(translations, 'about_principles_overline')}</span>
            <h2 className="h2-standard">
              {t(translations, 'about_principles_title_1')} 
              <span className="text-thin">{t(translations, 'about_principles_title_2')}</span>
            </h2>
            <p className="p-hero-large text-gray-600 mt-4 mx-auto" style={{ maxWidth: '800px' }}>
              {t(translations, 'about_principles_desc')}
            </p>
          </div>
          
          <div className="principles-grid-modern">
            {[
              { 
                icon: Shield, 
                title: t(translations, 'value_integrity_title'), 
                desc: t(translations, 'value_integrity_desc') 
              },
              { 
                icon: Star, 
                title: t(translations, 'value_excellence_title'), 
                desc: t(translations, 'value_excellence_desc') 
              },
              { 
                icon: Scale, 
                title: t(translations, 'value_independence_title'), 
                desc: t(translations, 'value_independence_desc') 
              },
              { 
                icon: Zap, 
                title: t(translations, 'value_performance_title'), 
                desc: t(translations, 'value_performance_desc') 
              }
            ].map((principle, i) => (
              <motion.div 
                key={i}
                variants={itemVariants}
                className="principle-card-architect"
              >
                <div className="principle-icon-box">
                  <principle.icon size={32} strokeWidth={1.5} />
                </div>
                <h3 className="principle-title">{principle.title}</h3>
                <p className="principle-desc">{principle.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NOTRE ÉQUIPE ─────────────────────────────────────────────────── */}
      <section className="section bg-white team-section-light">
        <div className="container">
          <div className="section-header-center">
            <span className="overline-gold">{t(translations, 'about_team_overline')}</span>
          </div>

          <div className="team-grid-architectural">
            {loading ? (
              [1, 2].map(i => <div key={i} className="skeleton-team-card" />)
            ) : data?.consultants?.map(member => (
              <ConsultantDisplay key={member.id} member={member} language={language} />
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
};

const ConsultantDisplay = ({ member, language }) => (
  <motion.div 
    variants={itemVariants}
    className="consultant-architect-card"
  >
    <div className="member-photo-frame">
      {member.photo_path ? (
        <img src={getStorageUrl(member.photo_path)} alt={member.nom} />
      ) : (
        <div className="photo-fallback">
          <User size={60} strokeWidth={1} />
        </div>
      )}
      {member.linkedin_url && (
        <a href={member.linkedin_url} target="_blank" className="linkedin-button">
          LINKEDIN
        </a>
      )}
    </div>
    <div className="member-data">
      <h3 className="member-name">{member.nom}</h3>
      <span className="member-role text-red">{language === 'en' ? (member.poste_en || member.poste_fr) : member.poste_fr}</span>
      <p className="member-bio line-clamp-3">{language === 'en' ? (member.bio_en || member.bio_fr) : member.bio_fr}</p>
    </div>
  </motion.div>
);

export default QuiSommesNous;
