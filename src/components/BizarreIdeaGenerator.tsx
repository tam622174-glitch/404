import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BizarreIdea } from "../types";
import { audioSynth } from "../utils/audio";

const IDEAS: BizarreIdea[] = [
  {
    id: "idea-1",
    titleArabic: "وسادة الاستيقاظ الصافعة 😴🥊",
    titleEnglish: "The Anti-Snooze Slapper Pillow",
    descArabic: "وسادة هوائية ذكية تنتظر ضغطك على زر الغفوة (Snooze)، لتطلق فوراً ذراعاً قطنية ناعمة تصفع وجنتك بلطف 6 مرات مع صوت بوق سيرك صاخب!",
    descEnglish: "An air-pressured soft pillow that waits for you to click Snooze, immediately triggering a built-in plush boxing arm to slap your cheeks to the tune of circus music!",
    funnyStat: "معدل الاستيقاظ الغاضب: 99.8%",
    category: "household",
    icon: "🛌",
  },
  {
    id: "idea-2",
    titleArabic: "صحن الضمير المتكلم 🍽️📣",
    titleEnglish: "The Sarcastic Diet-Guard Plate",
    descArabic: "طبق طعام مزود بميزان ومستشعر طيف وحي مدمج. إذا حاولت أخذ قطعة كعك ثالثة، يصرخ الطبق بصوت خالتك قائلاً: 'حقاً؟! هل تظن أن شاطئ البحر سينتظرك؟!'.",
    descEnglish: "An advanced scale-sensitive dining plate with voice lines. If you try loading a third piece of chocolate cake, it whispers loudly: 'Really? Are we pretending the beach season is cancelled this year?'",
    funnyStat: "دموع الذنب المسكوبة: 94 لتر",
    category: "food",
    icon: "🍰",
  },
  {
    id: "idea-3",
    titleArabic: "شاحن الموزة الكينيتيكي 🍌🔋",
    titleEnglish: "The Kinetic Banana Charger",
    descArabic: "تثبت هاتفك داخل قشرة موز سليكونية، وتشحنه عن طريق تقشير الموزة وإعادة إغلاقها بسرعة 40 مرة في الدقيقة. تولد الهيدرو-كربونات الكونية طاقة شحن بطيئة جداً!",
    descEnglish: "Slot your smartphone into a banana-skin shaped silicone mount, and juice up your battery by peeling and closing the banana rapidly 40 times a minute.",
    funnyStat: "مستوى رضا القرود النجمية: 120%",
    category: "scientific",
    icon: "🔌",
  },
  {
    id: "idea-4",
    titleArabic: "جوارب الواي-فاي الدافئة 🧦📶",
    titleEnglish: "The Wifi-Repeating Socks",
    descArabic: "جوارب مصنوعة من صوف فضائي مدمج به تيار عاكس. تسخن أقدامك فقط عندما يتصل بها 4 أشخاص من جيرانك مستخدمين قدمك كنقطة بث هوائي مكررة!",
    descEnglish: "Socks built from special space-wool that works as high-speed internet routers. They only warm your feet when your neighbors actively use your toes as a signal repeating hotspot!",
    funnyStat: "سرعة اتصال الأصابع: 450 Mbps",
    category: "cyber",
    icon: "📡",
  },
  {
    id: "idea-5",
    titleArabic: "بخاخ المظهر المثقف 📚👓",
    titleEnglish: "The Instant Intellectual Spray",
    descArabic: "بخاخ رشاش برائحة الكتب القديمة ونفحات القهوة المرة. بمجرد رشه، تظهر في لسانك تلقائياً كلمات معقدة مثل 'الديكوتومية البنيوية' و'الجدلية الفائقة' لتثير حيرة رفقائك!",
    descEnglish: "A spray that smells of vintage library books and robust unroasted coffee beans. Once misted, you automatically start speaking complex words like 'phenomenological duality' to sound ridiculously smart.",
    funnyStat: "حيرة العائلة المترتبة: 100%",
    category: "scientific",
    icon: "💨",
  }
];

export default function BizarreIdeaGenerator() {
  const [index, setIndex] = useState(0);

  const currentIdea = IDEAS[index];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % IDEAS.length);
    audioSynth.playCoin();
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "household": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "food": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "cyber": return "bg-pink-500/20 text-pink-400 border-pink-500/30";
      case "scientific": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div id="bizarre-idea-generator" className="bg-slate-900/65 border border-white/10 rounded-2xl p-5 shadow-2xl relative flex flex-col justify-between h-full min-h-[340px]">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 font-sans">
            💡 Bizarre Ideas / مولد الأفكار والاختراعات المجنونة
          </h3>
          <span className="text-xs font-mono text-slate-500 font-extrabold">
            Idea {index + 1} of {IDEAS.length}
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-4 font-mono">
          Click the generator button to draw a brand-new absurd patent from our scientific archive database.
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdea.id}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            className="bg-slate-950/70 rounded-xl p-4 border border-white/5 shadow-inner"
          >
            {/* Visual Icon & Badge */}
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <span className="text-3xl">{currentIdea.icon}</span>
              <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${getCategoryColor(currentIdea.category)}`}>
                {currentIdea.category}
              </span>
            </div>

            {/* Arabic Panel */}
            <div className="border-b border-white/5 pb-3 mb-3 text-right" dir="rtl">
              <h4 className="text-base font-extrabold text-pink-400 font-sans">
                {currentIdea.titleArabic}
              </h4>
              <p className="text-xs text-slate-300 mt-1 font-sans leading-relaxed">
                {currentIdea.descArabic}
              </p>
            </div>

            {/* English Panel */}
            <div className="text-left" dir="ltr">
              <h4 className="text-sm font-extrabold text-cyan-400 font-sans uppercase tracking-wider">
                {currentIdea.titleEnglish}
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5 font-sans leading-relaxed">
                {currentIdea.descEnglish}
              </p>
            </div>

            {/* Funny Satistical Progress */}
            <div className="mt-4 pt-2.5 border-t border-white/5 flex justify-between items-center bg-white/5 rounded-lg px-2.5 py-1 text-right" dir="rtl">
              <span className="text-[10px] text-pink-300/80 font-mono font-bold tracking-widest">Absurd Stat / إحصاء سخيف:</span>
              <span className="text-[11px] text-yellow-400 font-sans font-black">{currentIdea.funnyStat}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleNext}
        className="w-full mt-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 text-xs font-black uppercase tracking-widest font-mono rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10"
      >
        🌀 Shuffle absurd ideas / اختراع مجنون آخر
      </motion.button>
    </div>
  );
}
