import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, HeartHandshake, Coffee, Moon, Utensils, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const QUICK_PROMPTS = [
  { id: 'checkin', label: '2-Min Daily Check-in', icon: HeartHandshake },
  { id: 'cravings', label: 'Evening sugar cravings?', icon: Coffee },
  { id: 'indian-snack', label: 'Healthy Indian snack', icon: Utensils },
  { id: 'sleep', label: 'Improve sleep & cortisol', icon: Moon }
];

export const AyuCompanion = () => {
  const { user, isAuthenticated } = useAuth();
  const { lang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Friend';

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ayu',
      text:
        lang === 'hi'
          ? `नमस्ते ${firstName}! मैं आयु हूँ — आपकी दैनिक स्वास्थ्य साथी। आज आपकी एनर्जी, नींद और मूड कैसा है?`
          : `Namaste ${firstName}! I'm Ayu, your everyday care companion. How are your energy, cravings, and sleep feeling today?`
    }
  ]);

  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener('open-ayu', handler);
    return () => window.removeEventListener('open-ayu', handler);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, isOpen]);

  const generateReply = (promptText) => {
    const q = promptText.toLowerCase();
    const bmiText = user?.bmi ? ` (your current BMI is ${user.bmi} kg/m²)` : '';

    if (q.includes('check-in') || q.includes('checkin')) {
      return `Let's do a gentle 2-minute check-in, ${firstName}:\n1. Have you had 2+ glasses of water since waking up?\n2. Notice any afternoon fatigue or bloating?\nTip: Pairing 10 soaked almonds or roasted chana with evening chai keeps blood sugar steady${bmiText}.`;
    }
    if (q.includes('craving') || q.includes('sugar') || q.includes('sweet')) {
      return `Evening sweet cravings are super common with insulin/cortisol dips! Try 1 tsp cinnamon in warm water, a small piece of jaggery with roasted peanuts, or dates + 2 walnuts. That satisfies the craving without spiking glucose.`;
    }
    if (q.includes('snack') || q.includes('indian') || q.includes('food') || q.includes('eat')) {
      return `Top SwasthGo Indian Smart Swaps:\n• Swap biscuits → Roasted Makhana (fox nuts) with ghee & black pepper\n• Swap white poha → Vegetable Moong Dal Chilla or Sprouts Poha\n• Swap fruit juice → Whole guava or jamun with chaat masala (fiber slows sugar absorption!)`;
    }
    if (q.includes('sleep') || q.includes('stress') || q.includes('cortisol')) {
      return `To calm evening cortisol before bed:\n• Dim screens 30 mins before sleep\n• Try 4 rounds of Anulom Vilom or 4-7-8 breathing\n• Keep dinner light (like moong khichdi or dal-roti) at least 2 hours before sleeping.`;
    }
    if (q.includes('period') || q.includes('pcos') || q.includes('cycle') || q.includes('pcod')) {
      return `Hormonal balance improves step-by-step with consistent sleep (7.5+ hrs), 20 mins post-meal walking (Shatapavali), and protein-rich Indian breakfasts. You can log any cycle symptoms in the Cycle Care tab anytime!`;
    }
    return `Thank you for sharing, ${firstName}! Focus on one small win today: log your lunch in "Snap Plate", drink +250ml water, and take a 10-minute walk after dinner. Small daily steps build lasting recovery.`;
  };

  const handleSend = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    const userMsg = { id: Date.now(), sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setTyping(true);

    setTimeout(() => {
      const replyText = generateReply(clean);
      setMessages((prev) => [...prev, { id: Date.now() + 1, sender: 'ayu', text: replyText }]);
      setTyping(false);
    }, 650);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn-shine fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-[#6B1D2A] hover:bg-[#4A2222] text-[#FFF6EE] shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-[#F9C5C8]/40"
        aria-label="Open Ayu Health Companion"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#E88A8A] text-white shadow-inner">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        </span>
        <span className="text-xs font-semibold tracking-tight">{t('askAyu')}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#160B0E]/45 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#FFF6EE] dark:bg-[#160B0E] h-full shadow-2xl border-l border-[#F9C5C8]/60 dark:border-[#49232C] flex flex-col">
            <div className="p-5 bg-[#FDEFE6] dark:bg-[#241217] border-b border-[#F9C5C8]/50 dark:border-[#49232C] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F9C5C8]/60 dark:bg-[#2F171E] text-[#6B1D2A] dark:text-[#F9C5C8] flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-[#4A2222] dark:text-[#FFF6EE]">
                      Ayu Companion
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F9C5C8]/60 text-[#6B1D2A] dark:bg-[#2F171E] dark:text-[#F9C5C8]">
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7A4E4E] dark:text-[#E5C7C7]">
                    Empathetic daily check-in • Warm care guide
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-[#F9C5C8]/40 dark:hover:bg-[#2F171E] text-[#4A2222] dark:text-[#FFF6EE] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isAuthenticated && user && (
              <div className="px-5 py-2.5 bg-[#F9C5C8]/30 dark:bg-[#2F171E]/70 border-b border-[#F9C5C8]/40 dark:border-[#49232C] flex items-center justify-between text-[11px] text-[#6B1D2A] dark:text-[#F9C5C8] font-medium">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  Synced with {user.name}'s profile
                </span>
                <span>BMI: {user.bmi || '22.0'}</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#6B1D2A] dark:bg-[#E88A8A] text-[#FFF6EE] dark:text-[#160B0E] rounded-br-sm'
                        : 'bg-white dark:bg-[#241217] text-[#4A2222] dark:text-[#FFF6EE] border border-[#F9C5C8]/60 dark:border-[#49232C] rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-[#241217] border border-[#F9C5C8]/60 dark:border-[#49232C] rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E88A8A] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E88A8A] animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E88A8A] animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="px-4 py-2.5 bg-[#FDEFE6]/80 dark:bg-[#241217] border-t border-[#F9C5C8]/50 dark:border-[#49232C] flex gap-2 overflow-x-auto scrollbar-none">
              {QUICK_PROMPTS.map((qp) => {
                const Icon = qp.icon;
                return (
                  <button
                    key={qp.id}
                    onClick={() => handleSend(qp.label)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#2F171E] hover:bg-[#F9C5C8]/30 text-[#4A2222] dark:text-[#FFF6EE] text-[11px] font-semibold border border-[#F9C5C8]/60 dark:border-[#49232C] transition-colors"
                  >
                    <Icon className="w-3 h-3 text-[#E88A8A]" />
                    {qp.label}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-4 bg-[#FDEFE6] dark:bg-[#241217] border-t border-[#F9C5C8]/50 dark:border-[#49232C] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Ayu about food, cravings, sleep, PCOS..."
                className="flex-1 py-2.5 px-4 rounded-full bg-[#FFF6EE] dark:bg-[#160B0E] border border-[#F9C5C8]/70 dark:border-[#49232C] text-xs sm:text-sm text-[#4A2222] dark:text-[#FFF6EE] focus:outline-none focus:ring-2 focus:ring-[#E88A8A]"
              />
              <button
                type="submit"
                className="btn-shine p-2.5 rounded-full bg-[#6B1D2A] hover:bg-[#4A2222] dark:bg-[#E88A8A] text-white dark:text-[#160B0E] shadow-sm transition-transform hover:scale-105 active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
