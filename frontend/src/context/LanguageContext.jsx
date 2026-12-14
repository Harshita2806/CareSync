import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

const TRANSLATIONS = {
  en: {
    brandSub: 'Continuous Care',
    navHome: 'Home',
    navToday: 'Today',
    navNutrition: 'Snap Plate',
    navCycle: 'Cycle Care',
    navVitals: 'Vitals',
    navRecords: 'Health Book',
    navDoctors: 'Doctors',
    navGoals: 'Ojas Goals',
    ctaStart: 'Start Today View',
    heroBadge: 'Science-Backed Everyday Health Companion',
    heroTitle1: 'Bridge the gap between',
    heroTitleAccent: 'every doctor visit.',
    heroDesc:
      'Your calm, daily companion for PCOS/PCOD balance, Indian meal nutrition tracking, cycle care, vitals, and continuous recovery—built to keep every habit effortless.',
    btnExploreToday: 'Open Today Dashboard',
    btnAssessment: 'Take 1-Min Pattern Check',
    askAyu: 'Ask Ayu • 2-min Check-in',
    needsAttention: 'Needs Your Attention',
    recoveryCompass: 'Recovery Compass',
    ojasPoints: 'Ojas Score'
  },
  hi: {
    brandSub: 'निरंतर स्वास्थ्य साथी',
    navHome: 'होम',
    navToday: 'आज (Today)',
    navNutrition: 'थाली स्कैन',
    navCycle: 'साइकिल केयर',
    navVitals: 'वाइटल्स',
    navRecords: 'हेल्थ बुक',
    navDoctors: 'डॉक्टर्स',
    navGoals: 'ओजस लक्ष्य',
    ctaStart: 'आज का डैशबोर्ड',
    heroBadge: 'विज्ञान-आधारित दैनिक स्वास्थ्य साथी',
    heroTitle1: 'हर डॉक्टर विज़िट के बीच',
    heroTitleAccent: 'रोज़ का भरोसेमंद साथ।',
    heroDesc:
      'PCOS/PCOD संतुलन, भारतीय भोजन (रोटी-दाल-डोसा) पोषण, पीरियड ट्रैकिंग, और दैनिक सेहत की आदतों के लिए आपका सरल व शांत स्वास्थ्य साथी।',
    btnExploreToday: 'आज का डैशबोर्ड खोलें',
    btnAssessment: '1-मिनट हेल्थ पैटर्न जांच',
    askAyu: 'आयु से पूछें • डेली चेक-इन',
    needsAttention: 'आपका ध्यान आवश्यक है',
    recoveryCompass: 'रिकवरी कंपास',
    ojasPoints: 'ओजस स्कोर'
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('caresync_lang') || 'en');

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'hi' : 'en';
    setLang(next);
    localStorage.setItem('caresync_lang', next);
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
