import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PetMood } from "./types";
import { audioSynth } from "./utils/audio";
import CrazyBlob from "./components/CrazyBlob";
import GravitySandbox from "./components/GravitySandbox";
import ChaoticOracle from "./components/ChaoticOracle";
import BizarreIdeaGenerator from "./components/BizarreIdeaGenerator";
import { Volume2, VolumeX, ShieldAlert, Sparkles, HelpCircle } from "lucide-react";

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [petMood, setPetMood] = useState<PetMood>("Happy");
  const [madnessLevel, setMadnessLevel] = useState<number>(5);
  const [panicActive, setPanicActive] = useState(false);
  const [vibrationTimer, setVibrationTimer] = useState(0);
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Sync Audio Setting
  useEffect(() => {
    audioSynth.enabled = soundEnabled;
  }, [soundEnabled]);

  // Screen shaking effect during Panic Button activation
  useEffect(() => {
    let interval: any;
    if (panicActive) {
      setPetMood("Panicked");
      // Rapid ticking sounds if sound is on
      interval = setInterval(() => {
        setVibrationTimer(prev => prev + 1);
        if (soundEnabled) {
          audioSynth.playBloop(120 + Math.random() * 60, 0.05);
        }
      }, 80);
      
      const timeout = setTimeout(() => {
        setPanicActive(false);
        setPetMood("Happy");
        clearInterval(interval);
      }, 5000);

      return () => {
        clearTimeout(timeout);
        clearInterval(interval);
      };
    } else {
      setVibrationTimer(0);
    }
  }, [panicActive]);

  const triggerPanic = () => {
    setPanicActive(true);
    audioSynth.playRandomChaoticNoise();
  };

  // Crazy CSS classes based on Madness Level and Panic states
  const getWobbleClass = () => {
    if (panicActive) return "animate-[shake_0.2s_infinite]";
    if (madnessLevel >= 9) return "hover:skew-x-3 duration-300";
    if (madnessLevel >= 7) return "hover:skew-y-1 duration-500";
    return "";
  };

  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    // Directly play a test sound so browser context acts
    audioSynth.enabled = nextVal;
    if (nextVal) {
      audioSynth.playCoin();
    }
  };

  return (
    <div className={`min-h-screen bg-[#070b19] text-slate-100 transition-all duration-700 relative overflow-x-hidden p-3 md:p-6 select-none font-sans ${getWobbleClass()}`}>
      
      {/* Background Matrix/Nebula effect using grids and gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(189,0,255,0.1),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(0,229,255,0.1),transparent_50%)] pointer-events-none" />

      {/* Embedded Panic full screen flashing veil */}
      <AnimatePresence>
        {panicActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.25, 0, 0.25, 0] }}
            exit={{ opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute inset-0 bg-red-600/30 z-30 pointer-events-none mix-blend-color-burn"
          />
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Navigation & Controls header */}
        <header className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 md:p-5 relative overflow-hidden">
          {/* Neon line decoration */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600" />
          
          <div className="flex items-center gap-3">
            <span className="text-4xl animate-[spin_5s_linear_infinite] inline-block">🧪</span>
            <div>
              <h1 className="text-xl md:text-2xl font-black bg-gradient-to-r from-pink-400 via-cyan-400 to-yellow-300 bg-clip-text text-transparent font-sans tracking-wide">
                THE CRAZY LAB / المختبر الرقمي الفوضوي
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-mono mt-0.5 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Status: Spherically Absurd & Powered by Gemini AI
              </p>
            </div>
          </div>

          {/* Settings / Actions */}
          <div className="flex items-center gap-3">
            {/* Guide Button */}
            <button
              onClick={() => {
                setShowGuideModal(true);
                audioSynth.playCoin();
              }}
              className="px-3 py-2 bg-slate-800/40 border border-white/10 hover:border-pink-500/30 rounded-xl text-slate-300 text-xs flex items-center gap-1.5 transition-all cursor-pointer font-sans"
              id="guide-btn-header"
            >
              <HelpCircle className="w-4 h-4 text-pink-400" />
              <span>دليل المختبر / Guide</span>
            </button>

            {/* Dynamic Sound System On/Off Toggle */}
            <button
              onClick={toggleSound}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold tracking-wider flex items-center gap-2 border transition-all cursor-pointer ${
                soundEnabled
                  ? "bg-pink-600/20 text-pink-400 border-pink-500/40"
                  : "bg-slate-800/40 text-slate-400 border-slate-700/60 hover:bg-slate-800"
              }`}
              id="sound-opt-toggle"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>SOUND ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>MUTE SOUND</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Global Warnings Warnings Panel (Silly warnings for structural fun) */}
        <section className="bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-transparent border-l-4 border-yellow-500 rounded-r-xl p-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">⚠️</span>
            <div className="text-right sm:text-left">
              <p className="text-xs font-black text-yellow-400 font-sans">
                تحذير: لا تحك شاشتك بشدة، الكائنات الفضائية الكعكولية شديدة الحساسية!
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                Laboratory warning: Exceeding madness level 7 might invoke minor quantum distortions in your browser window.
              </p>
            </div>
          </div>
          <span className="text-xs bg-slate-800/80 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded font-mono hidden sm:inline">
            COSMIC STABILITY: QUIRKY
          </span>
        </section>

        {/* Dynamic Sound Alert / Quick Tutorial for maximum ease of use */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Sound Alert Card */}
          <div className="md:col-span-4 bg-slate-900/60 border border-pink-500/20 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-pink-500/10 to-transparent rounded-full blur-xl" />
            <div className="space-y-1.5 z-10">
              <div className="flex items-center gap-2 text-pink-400">
                <Volume2 className="w-5 h-5 animate-bounce" />
                <h4 className="text-sm font-black font-sans">🔊 جودة التجربة تكمن في الصوت!</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans text-right" dir="rtl">
                يحتوي هذا المختبر على مولّد أصوات ريترو حية (أثير تماثلي). يرجى التكتكة على زر التشغيل لتفعيل الألحان في الأعلى والتمتع بالفوضى!
              </p>
            </div>
            
            <button
              onClick={toggleSound}
              className={`mt-3 w-full py-2 rounded-xl text-xs font-black font-sans transition-all cursor-pointer flex items-center justify-center gap-2 border ${
                soundEnabled
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                  : "bg-pink-600 hover:bg-pink-500 text-white border-transparent shadow-lg shadow-pink-600/20"
              }`}
            >
              {soundEnabled ? "✅ الصوت مفعّل الآن! (اضغط لكتمه)" : "🔊 اضغط هنا لتفعيل الصوت الفوري!"}
            </button>
          </div>

          {/* Quick Step-by-Step interactive guide row */}
          <div className="md:col-span-8 bg-slate-900/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
            <div className="border-b border-white/5 pb-2 mb-2 flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">🚀 كيف يعمل هذا المختبر المجنون؟ (طريقك للفوضى السهلة)</h4>
              <span className="text-[10px] text-pink-400 bg-pink-400/10 px-1.5 py-0.5 rounded font-bold font-sans">بسيط بلمحة واحدة</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-right" dir="rtl">
              <div className="bg-white/5 p-2 rounded-xl border border-white/5 space-y-1 hover:border-pink-500/20 transition-all">
                <p className="text-sm">👾 <span className="font-bold text-pink-400">كعبول الهلامي</span></p>
                <p className="text-[11px] text-slate-400 leading-normal font-sans">انقر عليه ودغدغه لتغيير حالته المزاجية وإطعامه الكعك السحري.</p>
              </div>

              <div className="bg-white/5 p-2 rounded-xl border border-white/5 space-y-1 hover:border-cyan-500/20 transition-all">
                <p className="text-sm">🔮 <span className="font-bold text-cyan-400">العرّاف الحائر</span></p>
                <p className="text-[11px] text-slate-400 leading-normal font-sans">اكتب أي سؤال مع تحريك مقياس الجنون لطلب طقس مرح من Gemini!</p>
              </div>

              <div className="bg-white/5 p-2 rounded-xl border border-white/5 space-y-1 hover:border-emerald-500/20 transition-all">
                <p className="text-sm">🪐 <span className="font-bold text-emerald-400">قوانين الجاذبية</span></p>
                <p className="text-[11px] text-slate-400 leading-normal font-sans">انقر داخل مربع الجاذبية لتوليد العناصر وتحفيز الثقب الأسود!</p>
              </div>

              <div className="bg-white/5 p-2 rounded-xl border border-white/5 space-y-1 hover:border-red-500/20 transition-all">
                <p className="text-sm">🚨 <span className="font-bold text-red-400">زر الانفجار</span></p>
                <p className="text-[11px] text-slate-400 leading-normal font-sans">اضغط الزر الأحمر الكبير في الأسفل لخلخلة توازن الصفحة بهلع طريف.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid Layout to balance modules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (Blob Companion & Absurd Ideas) */}
          <div className="lg:col-span-5 space-y-6 flex flex-col">
            
            {/* Companion blob card */}
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-4 md:p-6 backdrop-blur-sm shadow-xl flex flex-col justify-between">
              <div className="border-b border-white/5 pb-3 mb-3 text-center">
                <h3 className="text-lg font-bold text-white font-sans flex items-center justify-center gap-2">
                  <span>كعبول / Blobbo Companion</span>
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Your local neural pet. Tickle him to test kinetic hyper-responsiveness.
                </p>
              </div>
              <CrazyBlob mood={petMood} setMood={setPetMood} madnessLevel={madnessLevel} />
            </div>

            {/* Bizarre Idea generator */}
            <BizarreIdeaGenerator />
          </div>

          {/* Right Column (Chaotic Oracle & Gravity sandbox) */}
          <div className="lg:col-span-7 space-y-6 flex flex-col">
            
            {/* Chaotic Oracle Portal */}
            <ChaoticOracle
              petMood={petMood}
              setPetMood={setPetMood}
              madnessLevel={madnessLevel}
              setMadnessLevel={setMadnessLevel}
            />

            {/* Sandbox physics engine */}
            <GravitySandbox />
          </div>

        </div>

        {/* Bizarre Panic Button Block (Stretched full absolute width centered footer banner) */}
        <footer className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-center relative overflow-hidden">
          {/* Flashing Neon Backlight */}
          <div className={`absolute inset-0 bg-red-600/10 blur-xl opacity-0 transition-opacity duration-500 ${panicActive ? "opacity-100" : ""}`} />

          <div className="max-w-lg mx-auto space-y-4 relative z-10">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white font-sans flex justify-center items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" /> 
                زر الذعر الأقصى الكوني / THE GRAND PANIC INITIATOR
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Clicking this recruits full quantum gravitational sirens. Blobbo explodes in extreme shock!
              </p>
            </div>

            <motion.button
              onClick={triggerPanic}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-8 py-4 rounded-2xl font-sans font-black tracking-widest text-sm text-white shadow-xl flex items-center justify-center gap-3 mx-auto cursor-pointer transition-all ${
                panicActive
                  ? "bg-gradient-to-r from-red-700 via-rose-600 to-amber-605 shadow-xl shadow-red-900/50 border-t-2 border-red-400 animate-pulse"
                  : "bg-gradient-to-r from-red-600 via-orange-600 to-red-500 shadow-red-600/45 hover:brightness-110 border-t-2 border-red-500"
              }`}
              id="grand-panic-trigger"
            >
              <span>🚨 </span>
              {panicActive ? "💥 MORE NOISE! / اضغط لمزيد من الجنون" : "اضغط بقوة للتدمير البصري / PRESS TO INITIATE CHAOS"}
              <span> 🚨</span>
            </motion.button>
          </div>
        </footer>

      </div>

      {/* Interactive Guide Modal popup */}
      <AnimatePresence>
        {showGuideModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 15 }}
              className="bg-slate-900 border border-white/10 rounded-2xl max-w-lg w-full p-6 text-right relative overflow-hidden"
              dir="rtl"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-indigo-500" />
              
              <h3 className="text-lg font-black text-pink-400 font-sans mb-3 text-center sm:text-right">
                📖 دليل استخدام المختبر الفوضوي المجنون
              </h3>

              <div className="space-y-4 text-xs md:text-sm text-slate-300 font-sans leading-relaxed">
                <div>
                  <p className="font-extrabold text-white text-sm mb-1">1. الكائن الهلامي (كعبول):</p>
                  <p>تفاعل معه بالنقر أو دغدغته، سيتكلم بعبارات طريفة ويتحول شكله بناءً على حالتك النفسية، يمكنك إطعامه بقطعة الكعك الكونية!</p>
                </div>

                <div>
                  <p className="font-extrabold text-white text-sm mb-1">2. العرّاف الفوضوي الذكي (API-Driven):</p>
                  <p>اسأله عما تشاء، وحدد زر درجة الهذيان من 1 إلى 10! عند ضبط مقياس الجنون لعتبة عالية، سيعطيك العراف أجوبة بليغة وفوضوية للغاية مع وصفة طقوس مرحة لحل معضلات حياتك.</p>
                </div>

                <div>
                  <p className="font-extrabold text-white text-sm mb-1">3. محاكي الجاذبية (Gravity):</p>
                  <p>انقر لتثوير الرموز التعبيرية؛ جرب تغيير دفة الجاذبية للأعلى أو تفعيل خاصية الثقب الأسود الكهرومغناطيسي ليتبع المؤثر فارتك الرقمية!</p>
                </div>

                <div>
                  <p className="font-extrabold text-white text-sm mb-1">4. زر الذعر (Panic):</p>
                  <p>لتفعيل صدمة بصرية صوتية مرحة، سيحدث للاهتزاز في صفحة المتصفح مع إطلاق طوفان لرموز مجنونة في المختبر.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowGuideModal(false);
                  audioSynth.playCoin();
                }}
                className="w-full mt-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl font-bold cursor-pointer transition-all"
              >
                حسناً، فلتبدأ الفوضى! 🧪✨
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
