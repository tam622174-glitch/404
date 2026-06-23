import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "firebase/auth";
import { 
  googleSignIn, 
  logout, 
  initAuth 
} from "../utils/firebase";
import { 
  Mail, 
  Send, 
  Loader2, 
  Lock, 
  RefreshCw, 
  LogOut, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  Sparkles,
  ChevronLeft,
  Volume2
} from "lucide-react";
import { audioSynth } from "../utils/audio";

interface EmailMessage {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

interface CosmicMailerProps {
  madnessLevel: number;
}

export default function CosmicMailer({ madnessLevel }: CosmicMailerProps) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  const [translating, setTranslating] = useState(false);
  const [chaoticTranslation, setChaoticTranslation] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Send Email Info
  const [toInput, setToInput] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [bodyInput, setBodyInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  
  // Custom Confirmation Dialog state
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Sync auth on load
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setLoginError(null);
        fetchRecentEmails(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    audioSynth.playCoin();
    setLoading(true);
    setLoginError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        setLoginError(null);
        fetchRecentEmails(result.accessToken);
      }
    } catch (err: any) {
      console.error("Authentication failed:", err);
      setLoginError(
        err.message || 
        "حدث خطأ غير متوقع! هذا يحصل عادة بسبب حظر النوافذ المنبثقة للـ OAuth داخل صندوق الـ iframe. يرجى الضغط على زر 'Open in new tab' بالأعلى لتفادي القيود."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    audioSynth.playBloop(150, 0.15);
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setEmails([]);
    setSelectedEmail(null);
    setChaoticTranslation(null);
  };

  // List recent email headers and snippet
  const fetchRecentEmails = async (token: string) => {
    if (!token) return;
    setLoading(true);
    try {
      // Step 1: List message IDs
      const listRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=7", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!listRes.ok) {
        throw new Error("Failed to fetch message identifiers");
      }
      const listData = await listRes.json();
      
      if (!listData.messages || listData.messages.length === 0) {
        setEmails([]);
        setLoading(false);
        return;
      }

      // Step 2: Fetch detailed metadata for these message IDs
      const detailedEmails: EmailMessage[] = await Promise.all(
        listData.messages.map(async (msg: { id: string }) => {
          const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const detailData = await detailRes.json();
          
          let subject = "بلا عنوان / No Subject";
          let from = "مجهول / Unknown";
          let date = "";

          const headers = detailData.payload?.headers || [];
          headers.forEach((h: { name: string; value: string }) => {
            if (h.name === "Subject") subject = h.value;
            if (h.name === "From") from = h.value;
            if (h.name === "Date") date = h.value;
          });

          return {
            id: msg.id,
            subject,
            from,
            date: new Date(date).toLocaleDateString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
            snippet: detailData.snippet || ""
          };
        })
      );
      setEmails(detailedEmails);
    } catch (err) {
      console.error("Error retrieving emails:", err);
    } finally {
      setLoading(false);
    }
  };

  // Let Gemini transform this email into a hilarious mad scientist alert
  const translateEmailChaotically = async (email: EmailMessage) => {
    if (!email) return;
    audioSynth.playCoin();
    setTranslating(true);
    setChaoticTranslation(null);
    try {
      const oraclePrompt = `أريدك أن تفعل ترجمة فكاهية لرسالة بريد إلكتروني حقيقية بصفتك "عالم مجنون في مختبر غامض". رسالة البريد الإلكتروني مرسلة من: "${email.from}" وموضوعها: "${email.subject}". والملخص الفعلي للبريد هو: "${email.snippet}". قم بتحويلها إلى تحذير أو تدوينة اختبار غريبة فكاهية تمزج بين العربية والانجليزية حسب مستوى الجنون الحالي (${madnessLevel}/10). ركز على مصطلحات خيالية مثل الجاذبية الكمية، تسريب الزيوت الكونية، والاحتياج لتغذية كائن الهلام 'كعبول' فوراً!`;

      // Use the server-side proxy
      const res = await fetch("/api/chaos-oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: oraclePrompt,
          madnessLevel: madnessLevel,
          petState: "Hyperactive"
        })
      });

      if (res.ok) {
        const data = await res.json();
        setChaoticTranslation(data.reply || "لا يوجد تفاصيل، الدماغ الذكي استسلم للألعاب النارية!");
      } else {
        setChaoticTranslation("فشل الاتصال الطيفي مع العراف الكوني. ربما هناك كتل مغناطيسية على الأنتين!");
      }
    } catch (e) {
      console.error("Chaotic translation errored:", e);
      setChaoticTranslation("انفجار بروتوني أدى لكتم خط المراسلة السحابي الخاص بالعراف!");
    } finally {
      setTranslating(false);
    }
  };

  // Fast content generators to assist the chaotic lab staff
  const loadPreset = (type: string) => {
    audioSynth.playCoin();
    if (type === "quantum") {
      setSubjectInput("🔥 [تنبيه أحمر] انهيار حقل الجاذبية الكمومية في الغرفة 4");
      setBodyInput(`إلى رفاقي في العلوم الفوضوية،\n\nنود إفادتكم بأن كعبول الهلامي التهم المولد البصري بالكامل ومستوى الاضطراب تخطى ${madnessLevel}/10!\nالجاذبية أصبحت سائلة والبطاطس تطير في اتجاهات عشوائية.\n\nبرجاء البقاء متأهبين!\n- مرسل آلياً من المختبر العصبي`);
    } else if (type === "potato") {
      setSubjectInput("🥔 تسريب شيفرات الحمض النووي للبطاطس العرافة المضيئة");
      setBodyInput(`أهلاً بك يا زميل,\n\nتم رصد موجات مايكروويف أثيرية تصدر عن كعكة السحر. النواة أتمت الاندماج بنجاح.\nيرجى فتح بوابة البعد الخامس لتفادي انكماش البريد الكوني!\n\nسلام هلامي،\nمدير الأقسام الخمسة المغناطيسية`);
    } else if (type === "panic") {
      setSubjectInput("🚨 [طلب إغاثة] نداء طوارئ بوييينغ من عمق الثقب الأسود");
      setBodyInput(`عاجل وسري للغاية!\n\nأطلقنا زر الذعر الأقصى ونحتاج شحنة فورية من الطاقة الهلامية الحية.\nإذا تلقيت هذه الرسالة فهذا يعني أن جهاز الرنين يعزف الحاناً ريترو مذهلة!\n\nبسرعة، أدر مقياس الجنون لـ 10!`);
    }
  };

  // Implement UTF-8 safe RFC 2822 email composer and sender
  const handleSendEmail = async () => {
    if (!accessToken) return;
    setSending(true);
    setSendSuccess(false);
    setSendError(null);
    try {
      // Build RFC2822 content with UTF-8 safe Base64Url encoding
      const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subjectInput)))}?=`;
      const emailLines = [
        "Content-Type: text/plain; charset=\"UTF-8\"\r\n",
        "MIME-Version: 1.0\r\n",
        `To: ${toInput}\r\n`,
        `Subject: ${utf8Subject}\r\n\r\n`,
        bodyInput
      ];
      const rawEmailString = emailLines.join("");
      
      const rawBase64Url = btoa(unescape(encodeURIComponent(rawEmailString)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ raw: rawBase64Url })
      });

      if (!response.ok) {
        const errorDetails = await response.text();
        throw new Error(errorDetails || "API returned connection error");
      }

      setSendSuccess(true);
      setToInput("");
      setSubjectInput("");
      setBodyInput("");
      audioSynth.playCoin();
      // Reload inbox to see the sent email in sent folder if applicable, or refresh list
      setTimeout(() => fetchRecentEmails(accessToken), 1200);
    } catch (err: any) {
      console.error("Gmail send API failed:", err);
      setSendError(err.message || "حدث خطأ غير معروف أثناء الإرسال");
    } finally {
      setSending(false);
      setShowConfirmModal(false);
    }
  };

  // Pre-dispatch security checks
  const validateAndTriggerConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toInput || !toInput.includes("@")) {
      setSendError("⚠️ يرجى إدخال عنوان بريد إلكتروني صحيح للجاهز المستقبل!");
      return;
    }
    if (!subjectInput.trim() || !bodyInput.trim()) {
      setSendError("⚠️ لا يمكن إرسال رسائل فارغة المحتوى تلافياً للاقتطاع الفراغي!");
      return;
    }
    setSendError(null);
    audioSynth.playCoin();
    setShowConfirmModal(true);
  };

  return (
    <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-4 md:p-6 backdrop-blur-sm shadow-2xl relative overflow-hidden">
      {/* Decorative neon streak */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-teal-400 via-pink-500 to-amber-400" />
      
      {/* Header section with status */}
      <div className="border-b border-white/5 pb-3 mb-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right" dir="rtl">
          <h3 className="text-base font-black font-sans text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-pink-400 to-amber-200 flex items-center justify-center sm:justify-start gap-2">
            <Mail className="w-5 h-5 text-teal-400 animate-pulse" />
            مرسال البريد الفوضوي الذكي
          </h3>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            اربط بريدك Gmail وترجم مراسلات العمل الجدية إلى فكاهة علمية طريفة!
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10">
            {user.photoURL && (
              <img 
                src={user.photoURL} 
                className="w-5 h-5 rounded-full border border-teal-400" 
                alt="user avatar" 
                referrerPolicy="no-referrer"
              />
            )}
            <div className="text-left">
              <p className="text-xs text-slate-200 font-sans leading-none">{user.email}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Sign out of Google"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        )}
      </div>

      {needsAuth ? (
        /* Login Showcase Container with Material design specs */
        <div className="py-6 flex flex-col items-center text-center max-w-sm mx-auto space-y-4">
          <div className="w-12 h-12 bg-gradient-to-br from-teal-400/20 to-pink-500/20 rounded-full flex items-center justify-center border border-teal-500/30">
            <Lock className="w-6 h-6 text-teal-400 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white font-sans uppercase">🔒 بوابات البريد مقلقة</h4>
            <p className="text-xs text-slate-300 font-sans" dir="rtl">
              سجل الدخول الآمن لقراءة رسائل Gmail وترجمتها وإرسال بريد المختبر الفوضوي!
            </p>
          </div>

          <button 
            type="button" 
            onClick={handleLogin}
            disabled={loading}
            className="gsi-material-button transition-transform hover:scale-101 shadow-xl shadow-teal-500/10 cursor-pointer disabled:opacity-50"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                {loading ? (
                  <Loader2 className="w-5 h-5 text-teal-400 animate-spin" />
                ) : (
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: "block" }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                )}
              </div>
              <span className="gsi-material-button-contents font-sans font-extrabold text-sm">Sign in with Google</span>
            </div>
          </button>

          {loginError && (
            <div className="mt-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-center text-xs text-red-300 font-sans leading-relaxed max-w-sm" dir="rtl">
              <AlertTriangle className="w-5 h-5 text-red-400 mx-auto mb-1.5 animate-bounce" />
              {loginError}
            </div>
          )}
        </div>
      ) : (
        /* Authenticated Gmail Space Dashboard splits into Inbox & Sender panes */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[360px]">
          
          {/* LEFT PANEL: Inbox Stream Container */}
          <div className="lg:col-span-6 bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => accessToken && fetchRecentEmails(accessToken)} 
                  disabled={loading}
                  className="p-1 px-2.5 rounded bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-[11px] text-slate-300 font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  تحديث / REFRESH
                </button>
                <div className="text-right" dir="rtl">
                  <h4 className="text-xs font-black text-teal-400 font-sans tracking-wide">📥 صندوق البريد الأخير (حقيقي)</h4>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">انقر على أي رسالة لترجمتها بشكل مضحك عبر العراف!</p>
                </div>
              </div>

              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
                  <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
                  <p className="text-xs font-mono">Retrieving stream packets...</p>
                </div>
              ) : emails.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-sans text-xs">
                  لا توجد رسائل بريد مؤخرًا في صندوقك أو تعذر جلبها! 📭
                </div>
              ) : (
                /* Scrollable active inbox stream list */
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {emails.map((email) => (
                    <button
                      key={email.id}
                      onClick={() => {
                        audioSynth.playCoin();
                        setSelectedEmail(email);
                        setChaoticTranslation(null);
                      }}
                      className={`w-full text-right p-2.5 rounded-lg border transition-all text-xs flex flex-col gap-1 cursor-pointer ${
                        selectedEmail?.id === email.id
                          ? "bg-teal-500/10 border-teal-500/50 shadow-md"
                          : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10"
                      }`}
                      dir="rtl"
                    >
                      <div className="flex items-center justify-between gap-2 w-full text-[11px]">
                        <span className="font-extrabold text-teal-400 truncate max-w-[150px]">{email.from.split("<")[0]}</span>
                        <span className="text-slate-500 font-mono text-[9px] shrink-0">{email.date}</span>
                      </div>
                      <p className="font-sans font-semibold text-slate-200 truncate w-full">{email.subject}</p>
                      <p className="text-[10px] text-slate-400 truncate w-full font-sans font-light">{email.snippet}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected message reader + chaotic generator display */}
            <AnimatePresence mode="wait">
              {selectedEmail && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 border-t border-white/5 pt-3 space-y-3 text-right"
                  dir="rtl"
                >
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-teal-500/20">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <button 
                        onClick={() => setSelectedEmail(null)}
                        className="text-[10px] text-pink-400 bg-pink-400/10 hover:bg-pink-400/25 px-2 py-0.5 rounded transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" /> إغلاق القارئ
                      </button>
                      <div className="text-slate-300 text-xs">
                        <span className="font-extrabold text-teal-400">الموضوع: </span> 
                        {selectedEmail.subject}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed max-y-[70px] overflow-y-auto font-sans">
                      {selectedEmail.snippet}...
                    </p>
                  </div>

                  {/* AI translation button for selected mail */}
                  {!chaoticTranslation ? (
                    <button
                      onClick={() => translateEmailChaotically(selectedEmail)}
                      disabled={translating}
                      className="w-full py-2 bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-400 text-slate-950 font-black text-xs font-sans rounded-xl shadow-lg hover:brightness-110 active:scale-99 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {translating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                          جاري استنباط الطيف الفوضوي من Gemini...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 animate-bounce text-slate-950" />
                          ترجمة مجنونة عبر العراف الفوضوي / GLITCH SUMMARY
                        </>
                      )}
                    </button>
                  ) : (
                    <motion.div 
                      key="translation"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3 text-right"
                    >
                      <div className="flex items-center gap-1.5 text-emerald-400 mb-1.5 text-xs font-bold font-sans">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span>🔮 ترجمة العرّاف الفوضوية للرسالة:</span>
                      </div>
                      <p className="text-slate-200 text-xs leading-relaxed font-sans mt-1 bg-black/30 p-2.5 rounded-lg border border-white/5 text-justify">
                        {chaoticTranslation}
                      </p>
                      <button
                        onClick={() => setChaoticTranslation(null)}
                        className="mt-2 text-[10px] text-slate-400 hover:text-white underline"
                      >
                        إخفاء الترجمة
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT PANEL: Outbound Chaos Mailer Container */}
          <form 
            onSubmit={validateAndTriggerConfirm}
            className="lg:col-span-6 bg-slate-900/30 p-4 rounded-xl border border-white/5 flex flex-col justify-between"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-pink-400 bg-pink-400/10 px-1.5 py-0.5 rounded font-mono font-bold">MUTATION GUARDED</span>
                <div className="text-right" dir="rtl">
                  <h4 className="text-xs font-black text-pink-400 font-sans">📤 مرسال فوضوي خارجي</h4>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">أرسل رسالة غريبة لأصدقائك بملء الحقول وتحديد القالب عشوائياً!</p>
                </div>
              </div>

              {/* Template generator row */}
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/5 flex flex-col gap-1.5">
                <p className="text-[10px] text-slate-400 text-right font-sans">توليد نصوص جاهزة بضحكات مجنونة:</p>
                <div className="grid grid-cols-3 gap-1.5">
                  <button 
                    type="button" 
                    onClick={() => loadPreset("quantum")}
                    className="py-1 px-1 bg-red-500/10 border border-red-500/20 text-[9px] text-red-300 font-bold font-sans rounded-md hover:bg-red-500/20 transition-all cursor-pointer"
                  >
                    💥 الجاذبية الكمية
                  </button>
                  <button 
                    type="button" 
                    onClick={() => loadPreset("potato")}
                    className="py-1 px-1 bg-amber-500/10 border border-amber-500/20 text-[9px] text-amber-300 font-bold font-sans rounded-md hover:bg-amber-500/20 transition-all cursor-pointer"
                  >
                    🥔 الحمض النووي
                  </button>
                  <button 
                    type="button" 
                    onClick={() => loadPreset("panic")}
                    className="py-1 px-1 bg-pink-500/10 border border-pink-500/20 text-[9px] text-pink-300 font-bold font-sans rounded-md hover:bg-pink-500/20 transition-all cursor-pointer"
                  >
                    🚨 ذعر الثقب
                  </button>
                </div>
              </div>

              {/* Input elements */}
              <div className="space-y-2" dir="rtl">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 font-sans">بريد المستلم / TO EMAIL *</label>
                  <input
                    type="email"
                    value={toInput}
                    onChange={(e) => setToInput(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:border-pink-500 focus:outline-none font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 font-sans">موضوع البريد / SUBJECT *</label>
                  <input
                    type="text"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    placeholder="تقرير علمي غريب..."
                    className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:border-pink-500 focus:outline-none font-sans"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 font-sans font-sans">محتوى البريد الفوضوي / MESSAGE *</label>
                  <textarea
                    rows={4}
                    value={bodyInput}
                    onChange={(e) => setBodyInput(e.target.value)}
                    placeholder="اكتب رسالتك المجنونة هنا أو اختر أحد القوالب في الأعلى لتوليد رسالة فكاهية دافئة تدعم اللغتين العربية والانجليزية لضحك لا ينتهي..."
                    className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:border-pink-500 focus:outline-none leading-relaxed font-sans"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Submition states (Success alert or submit button) */}
            <div className="mt-4 space-y-2">
              {sendSuccess && (
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-2 text-center text-xs text-emerald-400 font-sans flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  تمت بث الإشارة البريدية للمدار الخارجي بنجاح! 🚀📬
                </div>
              )}
              
              {sendError && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-2 text-center text-xs text-red-400 font-sans leading-normal">
                  {sendError}
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 text-white font-black text-xs font-sans rounded-xl shadow-lg shadow-pink-600/30 hover:brightness-110 cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>إبرام المراسلة الكونية / DEPLOY SCI-FI EMAIL</span>
              </button>
            </div>
          </form>

        </div>
      )}

      {/* MANDATORY EXPLICIT CONFIRMATION MODAL before email dispatch */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 10 }}
              className="bg-slate-900 border-2 border-red-500/40 rounded-3xl p-6 text-right max-w-md w-full relative overflow-hidden shadow-2xl"
              dir="rtl"
            >
              {/* Flashing top warning line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-yellow-400 to-red-500" />
              
              <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-3">
                <div className="w-10 h-10 bg-red-500/10 rounded-full flex items-center justify-center text-red-400 shrink-0 select-none animate-pulse">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-sans">⚠️ مصادقة الإرسال الحتمية للمستقبل!</h4>
                  <p className="text-[10px] text-slate-400 font-mono text-left sm:text-right">Awaiting final manual dispatch override...</p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs text-slate-300 font-sans leading-relaxed">
                <p>
                  أنت على وشك استخدام <span className="font-extrabold text-white">حساب بريدك الإلكتروني الحقيقي (Gmail)</span> لإرسال هذه المراسلة. ستصل المراسلة بشكل فوري للمستلم أدناه:
                </p>

                <div className="bg-black/40 border border-white/5 p-3 rounded-xl space-y-1 text-right font-sans">
                  <div>
                    <span className="text-slate-500 font-bold block text-[10px]">عنوان المستقبل</span>
                    <span className="text-pink-400 font-mono font-bold">{toInput}</span>
                  </div>
                  <div className="pt-1.5">
                    <span className="text-slate-500 font-bold block text-[10px]">موضوع الرسالة</span>
                    <span className="text-teal-300 font-semibold">{subjectInput}</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 leading-normal text-right">
                  * كجزء من أمان الحسابات وتطبيقا لقواعد حظر التدمير الصامت، يرجى التثبت من صحة كتابة الإيميل. لا يمكن التراجع عن المراسلة بعد انطلاقها عبر المدار الجوي.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 mt-6 pt-3.5 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.playBloop(150, 0.1);
                    setShowConfirmModal(false);
                  }}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black font-sans rounded-xl cursor-pointer hover:text-white transition-all text-center leading-normal"
                >
                  إجهاض وإلغاء / ABORT
                </button>

                <button
                  type="button"
                  onClick={handleSendEmail}
                  className="py-2 px-3 bg-red-600 hover:bg-red-500 text-white text-xs font-black font-sans rounded-xl hover:brightness-110 cursor-pointer shadow-lg shadow-red-600/20 active:scale-98 transition-all text-center leading-normal flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  إرسال فوري / TRANSMIT
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
