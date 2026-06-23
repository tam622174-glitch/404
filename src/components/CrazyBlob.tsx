import { useState, useEffect, useRef } from "react";
import { motion, useAnimation } from "motion/react";
import { PetMood } from "../types";
import { audioSynth } from "../utils/audio";

interface CrazyBlobProps {
  mood: PetMood;
  setMood: (mood: PetMood) => void;
  madnessLevel: number;
}

const QUOTES_ARABIC = [
  "دغدغني أكثر! هههه! 🤪",
  "لا تضغط على زر الذعر الكوني! أرجوك! 🌋",
  "أرى كائنات فضائية تأكل الخيار خلف شاشتك... 👽🥒",
  "هل علمت أن البطاطس تكسب احترام الجميع في الفضاء؟ 🥔",
  "عقلي يعمل بطاقة 3 ثمرات موز وقلم رصاص! 🍌✏️",
  "أنا لست هلاماً! أنا كائن مهيب ممتد البنية! 😤",
  "هل جربت توجيه العراف الفوضوي بالسؤال عن البطن الزرقاء؟ 🦕",
  "أشعر بالدوار عندما تحرك فارتك بسرعة! 💫"
];

const QUOTES_ENGLISH = [
  "Tickle me more! It tickles! 🤪",
  "Do NOT press the panic button! I'm warning you! 🌋",
  "I see aliens eating pickles behind your screen... 👽🥒",
  "Did you know potatoes govern 90% of the parallel universe? 🥔",
  "My brain runs on 3 bananas and half a pencil! 🍌✏️",
  "I am not a blob! I am a majestically expanded lifeform! 😤",
  "Ask the oracle about the blue flying eggplant! 🍆🛸",
  "I spin when you move your cursor too fast! 💫"
];

export default function CrazyBlob({ mood, setMood, madnessLevel }: CrazyBlobProps) {
  const [quote, setQuote] = useState("مرحباً بك في المختبر المجنون! 🧪");
  const [eyePos, setEyePos] = useState({ x: 0, y: 0 });
  const [tickleCount, setTickleCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const blobControls = useAnimation();

  useEffect(() => {
    // Eye tracking logic
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const blobX = rect.left + rect.width / 2;
      const blobY = rect.top + rect.height / 2;
      
      const dx = e.clientX - blobX;
      const dy = e.clientY - blobY;
      const angle = Math.atan2(dy, dx);
      
      // Keep eye offset small inside the eye-socket
      const dist = Math.min(8, Math.sqrt(dx * dx + dy * dy) / 15);
      setEyePos({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist
      });

      // If cursor is ultra-fast, make pet dizzy optionally
      const speed = Math.abs(dx) + Math.abs(dy);
      if (speed > 1500 && mood !== "Panicked" && mood !== "Dizzy") {
        setMood("Dizzy");
        setQuote(Math.random() > 0.5 ? "آخ! رأسي يدور كالغسالة! 🌀" : "Whoa! Stop spinning my universe! 🌀");
        audioSynth.playBloop(450, 0.2);
        setTimeout(() => setMood("Happy"), 3000);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mood, setMood]);

  // Periodic random babble
  useEffect(() => {
    const interval = setInterval(() => {
      if (mood === "Panicked") return;
      
      const combined = [...QUOTES_ARABIC, ...QUOTES_ENGLISH];
      const randomQuote = combined[Math.floor(Math.random() * combined.length)];
      setQuote(randomQuote);
      
      // Small bounce animation to represent speaking
      blobControls.start({
        scaleY: [1, 1.2, 0.9, 1],
        scaleX: [1, 0.9, 1.1, 1],
        transition: { duration: 0.5 }
      });
      
      audioSynth.playBloop(200 + Math.random() * 300, 0.08);
    }, 9000);

    return () => clearInterval(interval);
  }, [mood, blobControls]);

  // Handle clicking/tickling the blob
  const handleTickle = () => {
    setTickleCount(prev => prev + 1);
    audioSynth.playBloop(500 + tickleCount * 50, 0.12);

    // Dynamic quote update
    const quotes = Math.random() > 0.5 ? QUOTES_ARABIC : QUOTES_ENGLISH;
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);

    // Trigger crazy wobble animation
    blobControls.start({
      scaleX: [1, 1.4, 0.7, 1.2, 1],
      scaleY: [1, 0.6, 1.3, 0.8, 1],
      rotate: [0, -15, 20, -10, 0],
      transition: { duration: 0.6, ease: "easeInOut" }
    });

    if (tickleCount > 4) {
      setMood("Hyperactive");
      setQuote("فررررط حركة! أنا أطيير الآن! ⚡⚡");
      setTickleCount(0);
      setTimeout(() => setMood("Happy"), 4000);
    } else {
      setMood("Happy");
    }
  };

  // Determine styles/color based on mood and madness level
  const getBlobColor = () => {
    if (mood === "Panicked") return "from-red-500 via-orange-500 to-yellow-500 shadow-red-500/50";
    if (mood === "Dizzy") return "from-purple-500 via-indigo-600 to-pink-500 shadow-purple-500/50";
    if (mood === "Hyperactive") return "from-yellow-400 via-green-400 to-cyan-500 shadow-green-400/60 animate-pulse";
    
    // Normal / Happy but depends on madness level
    if (madnessLevel > 7) {
      return "from-pink-500 via-purple-600 to-indigo-600 shadow-pink-500/50"; // Chaotic mood
    }
    return "from-cyan-400 via-teal-500 to-emerald-400 shadow-cyan-400/50"; // Calm/Safe mood
  };

  return (
    <div id="blob-companion-container" ref={containerRef} className="flex flex-col items-center justify-center py-6 px-4 relative select-none">
      
      {/* Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        key={quote}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-2xl px-4 py-2.5 mb-6 max-w-xs text-center text-sm md:text-base font-semibold shadow-lg relative"
        dir="auto"
      >
        <p className="text-pink-300 font-mono text-[11px] mb-1 uppercase tracking-widest text-center">
          {mood === "Panicked" ? "💥 PANIC MODE" : `👾 Blobbo: ${mood}`}
        </p>
        <p className="leading-relaxed font-sans">{quote}</p>
        
        {/* Triangle arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-white/10 dark:border-t-slate-800" />
      </motion.div>

      {/* Main Blob SVG body */}
      <motion.div
        animate={blobControls}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleTickle}
        className="cursor-pointer relative w-36 h-36 md:w-44 md:h-44 flex items-center justify-center filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
      >
        {/* Glow behind blob */}
        <div className={`absolute inset-2 rounded-full bg-gradient-to-tr ${getBlobColor()} blur-2xl opacity-60 transition-all duration-500`} />

        {/* Outer Blob Body */}
        <div className={`absolute inset-0 rounded-[42%_58%_70%_30%_/_45%_45%_55%_55%] bg-gradient-to-tr ${getBlobColor()} border-2 border-white/20 shadow-inner transition-all duration-500 animate-[wiggle_6s_ease-in-out_infinite]`} style={{
          animationDuration: mood === "Hyperactive" ? "1.5s" : mood === "Panicked" ? "0.8s" : "6s"
        }} />

        {/* Face Elements */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 z-10">
          {/* Eyes Wrapper */}
          <div className="flex gap-4 items-center justify-center">
            {/* Left Eye */}
            <div className="w-8 h-8 md:w-9 md:h-9 bg-white rounded-full flex items-center justify-center relative shadow-md">
              <motion.div
                animate={{
                  x: eyePos.x,
                  y: eyePos.y,
                  scaleY: mood === "Dizzy" ? [1, 0.1, 1] : 1
                }}
                transition={mood === "Dizzy" ? { repeat: Infinity, duration: 0.8 } : {}}
                className="w-4 h-4 md:w-5 md:h-5 bg-black rounded-full flex items-center justify-center relative"
              >
                {/* Pupil Light Refract */}
                <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />
              </motion.div>
            </div>

            {/* Right Eye */}
            <div className="w-8 h-8 md:w-9 md:h-9 bg-white rounded-full flex items-center justify-center relative shadow-md">
              <motion.div
                animate={{
                  x: eyePos.x,
                  y: eyePos.y,
                  scaleY: mood === "Dizzy" ? [1, 0.1, 1] : 1
                }}
                transition={mood === "Dizzy" ? { repeat: Infinity, duration: 0.8 } : {}}
                className="w-4 h-4 md:w-5 md:h-5 bg-black rounded-full flex items-center justify-center relative"
              >
                {/* Pupil Light Refract */}
                <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />
              </motion.div>
            </div>
          </div>

          {/* Mouth */}
          <motion.div
            animate={
              mood === "Panicked"
                ? { height: [12, 28, 12], width: [32, 40, 32] }
                : mood === "Dizzy"
                ? { rotate: 360, height: 4, width: 20 }
                : { height: 12, width: 24 }
            }
            transition={mood === "Dizzy" ? { repeat: Infinity, duration: 1 } : { duration: 0.3 }}
            className="bg-black/80 rounded-full border border-white/10 flex items-center justify-center shadow-lg"
            style={{
              width: mood === "Panicked" ? "36px" : mood === "Dizzy" ? "20px" : "24px",
              height: mood === "Panicked" ? "28px" : mood === "Dizzy" ? "4px" : "12px",
            }}
          >
            {mood === "Happy" && <div className="text-[7px] text-pink-400 font-bold">👅</div>}
          </motion.div>
        </div>

        {/* Tiny floating particles / crown representing mood */}
        {mood === "Hyperactive" && (
          <div className="absolute -top-3 text-2xl animate-bounce">⚡👑⚡</div>
        )}
        {mood === "Dizzy" && (
          <div className="absolute -top-4 text-xl animate-[spin_3s_linear_infinite]">💫💫</div>
        )}
      </motion.div>

      {/* Button to feed Blobbo */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setMood("Happy");
          setQuote(Math.random() > 0.5 ? "مَشششور! بطاطس كوني لذيذة! 🍟🪐" : "Delicious cosmic pizza! Thank you! 🍕🌟");
          audioSynth.playCoin();
          blobControls.start({
            scale: [1, 1.3, 0.8, 1],
            transition: { duration: 0.4 }
          });
        }}
        className="mt-5 px-3 py-1.5 text-xs text-pink-300 font-bold tracking-wider font-mono hover:text-white bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all cursor-pointer"
      >
        🍪 FEED BLOBBO / غذّ كعبول
      </motion.button>
    </div>
  );
}
