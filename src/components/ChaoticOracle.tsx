import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { OracleReply, PetMood } from "../types";
import { audioSynth } from "../utils/audio";

interface ChaoticOracleProps {
  petMood: PetMood;
  setPetMood: (mood: PetMood) => void;
  madnessLevel: number;
  setMadnessLevel: (level: number) => void;
}

const DEFAULT_REPLIES: OracleReply[] = [
  {
    reply: "أهلاً بك يا ابن الأرض الذكي! اكتب سؤالك هنا وسوف أستشير كائنات البطاطس النجمية لأمنحك حلاً يتحدى قوانين الطبيعة والمطق! 🥔🪐",
    sentiment: "انتظار هادئ للغاية",
    action: "خذ نفساً عميقاً وغمز لشاشتك بلطف 🤫",
    glowColor: "#00e5ff",
  }
];

export default function ChaoticOracle({ petMood, setPetMood, madnessLevel, setMadnessLevel }: ChaoticOracleProps) {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<OracleReply[]>(DEFAULT_REPLIES);
  const [loading, setLoading] = useState(false);
  const [vibe, setVibe] = useState("شحن طاقة الهذيان... 🔋");

  const getSliderLabel = (val: number) => {
    if (val <= 3) return "🥦 Sane-ish / هدوء مريب";
    if (val <= 5) return "🥑 Mildly Weird / مهلوس خفيف";
    if (val <= 7) return "🍥 Quantum Spin / شقلباظ كوني";
    if (val <= 9) return "🌶️ Hyper-Silly / جنون فوضوي";
    return "🔥 TOTAL CHAOS / جنون مطبق وحتمي!";
  };

  const handleConsultOracle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    audioSynth.playLaser(false);
    
    // Choose funny loading status phrases to keep the user giggling
    const phases = [
      "تفتيت خلايا الموز الكونية... 🍌",
      "استشارة كعبول الهلامي... 👾",
      "تقشير حبات البطاطس المحيرة... 🥔",
      "تحليل ذبذبات العقل السخيف... 🧠",
      "صياغة تهم قانونية ضد الجاذبية... ⚖️"
    ];
    let i = 0;
    const interval = setInterval(() => {
      setVibe(phases[i % phases.length]);
      audioSynth.playBloop(300 + Math.random() * 200, 0.08);
      i++;
    }, 800);

    try {
      const response = await fetch("/api/chaos-oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          madnessLevel,
          petState: petMood
        }),
      });

      const data: OracleReply = await response.json();
      
      clearInterval(interval);
      setLoading(false);
      
      // Update oracle feedback details
      setHistory(prev => [data, ...prev.slice(0, 4)]); // Keep last 5 conversations
      setQuestion("");

      // Adjust companion pet's status dynamically matching the Oracle reply
      if (madnessLevel >= 9) {
        setPetMood("Panicked");
        audioSynth.playPanicAlarm(0.5);
      } else if (madnessLevel >= 6) {
        setPetMood("Hyperactive");
        audioSynth.playCoin();
      } else {
        setPetMood("Happy");
        audioSynth.playBloop(600, 0.15);
      }

    } catch (error) {
      console.error(error);
      clearInterval(interval);
      setLoading(false);
      audioSynth.playBloop(150, 0.3);
    }
  };

  return (
    <div id="chaotic-oracle-panel" className="bg-slate-900/65 border border-white/10 rounded-2xl p-5 md:p-6 shadow-2xl relative flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 font-sans">
            🧙‍♂️ Chaotic Oracle / العرّاف الفوضوي الذكي
          </h3>
          <span className="text-xs bg-pink-500/20 text-pink-400 border border-pink-500/30 px-2 py-0.5 rounded font-mono">
            Gemini inside 🧠
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-5 font-mono">
          Ask anything and tune the madness throttle to alter their AI reality parameters.
        </p>

        {/* Input Form */}
        <form onSubmit={handleConsultOracle} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 font-sans mb-1.5" htmlFor="oracle-quest-input">
              💭 Write your deep question / اكتب سؤالك العميق:
            </label>
            <div className="flex gap-2 relative">
              <input
                id="oracle-quest-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="مثال: لماذا الموز ينزلق بمفرده؟ أو هل الفضائيون يحبون الكنافة؟..."
                disabled={loading}
                className="flex-grow bg-slate-950 text-white placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-pink-500 font-sans transition-all disabled:opacity-50"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading || !question.trim()}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 font-sans font-bold text-xs text-white shadow-lg shadow-pink-500/20 cursor-pointer hover:brightness-110 disabled:opacity-50"
              >
                {loading ? "🔮 Consulting..." : "وحي / Consult"}
              </motion.button>
            </div>
          </div>

          {/* Madness Level Slider */}
          <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 font-sans" htmlFor="madness-scale-slider">
                🌀 Madness Level Slider (مقياس هرمون الجنون):
              </label>
              <div className="text-xs font-black font-sans text-pink-400">
                {getSliderLabel(madnessLevel)}
              </div>
            </div>
            <input
              id="madness-scale-slider"
              type="range"
              min="1"
              max="10"
              value={madnessLevel}
              onChange={(e) => {
                const val = Number(e.target.value);
                setMadnessLevel(val);
                audioSynth.playBloop(150 + val * 45, 0.08);
              }}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500 mt-1">
              <span>1 (Normal-ish)</span>
              <span>5 (Quirky)</span>
              <span>10 (ULTRA CHAOS)</span>
            </div>
          </div>
        </form>
      </div>

      {/* Answers History display area */}
      <div className="mt-6 flex-grow overflow-y-auto max-h-72 pr-1 space-y-4">
        {loading ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center animate-pulse flex flex-col items-center gap-2"
          >
            <div className="text-3xl animate-[spin_1.5s_linear_infinite]">🌀</div>
            <p className="text-sm font-semibold text-pink-400 font-sans">{vibe}</p>
            <p className="text-xs text-slate-500 font-mono">The chaotic network forces are align-printing a spiritual output</p>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {history.map((item, idx) => (
              <motion.div
                key={idx + "-" + item.reply.substring(0, 10)}
                initial={{ opacity: 0, y: -20, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 200, damping: 18 }}
                className="p-4 rounded-xl border relative shadow-xl transition-all duration-300 overflow-hidden bg-slate-950/80"
                style={{
                  borderColor: item.glowColor || "#ff007f",
                  boxShadow: `0 4px 14px -4px ${item.glowColor || "#ff007f"}80`
                }}
              >
                {/* Visual marker */}
                <div
                  className="w-1.5 absolute left-0 top-0 bottom-0"
                  style={{ backgroundColor: item.glowColor || "#ff007f" }}
                />

                <div className="pl-2 space-y-2.5">
                  {/* Category Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-1.5">
                    <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">
                      🔮 Oracle Vibe Oracle
                    </span>
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full font-sans"
                      style={{
                        backgroundColor: `${item.glowColor || "#ff007f"}20`,
                        color: item.glowColor || "#ff007f",
                        border: `1px solid ${item.glowColor || "#ff007f"}40`
                      }}
                    >
                      {item.sentiment}
                    </span>
                  </div>

                  {/* Main Response Text */}
                  <p className="text-sm text-slate-100 font-sans leading-relaxed text-right" dir="auto">
                    {item.reply}
                  </p>

                  {/* Mandated Action Ritual widget */}
                  <div className="bg-white/5 rounded-lg p-2.5 border border-white/5 flex items-start gap-2">
                    <span className="text-base">🧙‍♂️👉</span>
                    <div className="text-right flex-grow">
                      <p className="text-[10px] font-bold text-pink-400/90 font-sans uppercase tracking-wider">
                        PRESCRIBED CRAZY ACTION / طقس مضحك مطلوب فعله:
                      </p>
                      <p className="text-xs text-slate-300 font-medium font-sans mt-0.5" dir="auto">
                        {item.action}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
