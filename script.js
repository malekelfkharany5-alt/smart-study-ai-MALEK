// Smart Study AI - وظائف الصفحة الرئيسية
"use strict";

function showMessage() {
  const name = document.getElementById("studentName").value.trim();
  if (!name) return alert("من فضلك اكتب اسمك أولاً");
  alert(`أهلاً بك يا ${name} في Smart Study AI 🎓`);
}

const grades = [];
const gradesForm = document.getElementById("gradesForm");
gradesForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const subjectName = document.getElementById("subject").value.trim();
  const grade = Number(document.getElementById("grade").value);
  if (!subjectName || !Number.isFinite(grade) || grade < 0 || grade > 100) {
    alert("أدخل اسم المادة ودرجة صحيحة من 0 إلى 100."); return;
  }
  const existing = grades.find(x => x.subject.toLowerCase() === subjectName.toLowerCase());
  if (existing) existing.grade = grade;
  else grades.push({subject: subjectName, grade});
  displayGrades();
  gradesForm.reset();
});

function displayGrades() {
  const result = document.getElementById("gradesResult");
  result.replaceChildren();
  const heading = document.createElement("h3"); heading.textContent = "نتائجك الدراسية"; result.append(heading);
  grades.forEach(item => {
    const p = document.createElement("p"); p.textContent = `${item.subject}: ${item.grade}%`; result.append(p);
  });
  const average = grades.reduce((sum, x) => sum + x.grade, 0) / grades.length;
  document.getElementById("subjectsCount").textContent = grades.length;
  document.getElementById("averageGrade").textContent = `${average.toFixed(1)}%`;
  document.getElementById("progressResult").textContent = `متوسط مستواك الدراسي: ${average.toFixed(1)}%`;
}

document.getElementById("createSchedule").addEventListener("click", () => {
  const result = document.getElementById("scheduleResult");
  if (!grades.length) { result.textContent = "أضف درجات المواد أولاً لإنشاء جدول مناسب."; return; }
  result.replaceChildren();
  const heading = document.createElement("h3"); heading.textContent = "جدول المذاكرة المقترح"; result.append(heading);
  [...grades].sort((a,b) => a.grade-b.grade).forEach((item,index) => {
    const p = document.createElement("p");
    const minutes = item.grade < 50 ? 90 : item.grade < 75 ? 60 : 30;
    p.textContent = `اليوم ${index+1}: مادة ${item.subject} — ${minutes} دقيقة`;
    result.append(p);
  });
});

// تلخيص محلي يعمل دون API أو اتصال بالإنترنت.
function makeLocalSummary(source) {
  const cleaned = String(source || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();

  if (!cleaned) return "اكتب نص الدرس أولاً.";

  // تقسيم النص إلى جمل مع دعم علامات الترقيم العربية والإنجليزية.
  let sentences = cleaned
    .split(/(?<=[.!؟؛])\s+|[\n]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 18);

  if (sentences.length === 0) {
    // إذا كان النص فقرة واحدة دون علامات ترقيم، نقسمه إلى مقاطع معقولة.
    const words = cleaned.split(/\s+/);
    if (words.length < 12) return "النص قصير جدًا. أضف جزءًا أكبر من الدرس للحصول على ملخص مفيد.";
    const chunkSize = Math.ceil(words.length / 4);
    for (let i = 0; i < words.length; i += chunkSize) {
      const part = words.slice(i, i + chunkSize).join(" ").trim();
      if (part) sentences.push(part);
    }
  }

  if (sentences.length === 0) {
    return "لم أتمكن من تقسيم النص. أضف فقرة من الدرس ثم حاول مرة أخرى.";
  }

  const stopWords = new Set([
    "من","في","على","إلى","عن","أن","إن","كان","كانت","هو","هي","هذا","هذه",
    "ذلك","التي","الذي","مع","ما","لا","ولا","ثم","أو","و","ب","ل","قد","كما",
    "كل","بعد","قبل","بين","عند","حيث","إذا","حتى","لكن","إنما","هناك"
  ]);
  const words = cleaned.toLowerCase().match(/[\u0600-\u06FFa-zA-Z0-9]+/g) || [];
  const freq = Object.create(null);
  for (const word of words) {
    if (word.length > 2 && !stopWords.has(word)) freq[word] = (freq[word] || 0) + 1;
  }

  const scored = sentences.map((sentence, index) => {
    const terms = sentence.toLowerCase().match(/[\u0600-\u06FFa-zA-Z0-9]+/g) || [];
    let score = 0;
    for (const term of terms) score += freq[term] || 0;
    score = terms.length ? score / Math.sqrt(terms.length) : 0;
    if (/تعريف|أهمية|يتكون|ينقسم|ينتج|يسمى|يُسمى|يتميز|القانون|القاعدة|النتيجة|السبب/.test(sentence)) score += 2;
    if (index === 0) score += 0.5;
    return { sentence, index, score };
  });

  const wanted = Math.min(5, Math.max(2, Math.ceil(sentences.length * 0.35)));
  const selected = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(wanted, sentences.length))
    .sort((a, b) => a.index - b.index)
    .map(item => "• " + item.sentence);

  return "أهم أفكار الدرس:\\n\\n" + selected.join("\\n\\n");
}
function showSummary(text, title="الملخص") {
  const box = document.getElementById("summaryResult");
  box.replaceChildren();
  const h = document.createElement("h3"); h.textContent = title;
  const p = document.createElement("p"); p.textContent = text;
  box.append(h,p);
}
document.getElementById("summarizeButton").addEventListener("click", () => {
  const text = document.getElementById("lessonText").value.trim();
  if (!text) { showSummary("اكتب نص الدرس أولاً."); return; }
  showSummary(makeLocalSummary(text), "ملخص الدرس");
});

function openChatGPT(prompt) {
  const url = "https://chatgpt.com/?q=" + encodeURIComponent(prompt);
  // Called directly from a click handler to comply with popup-blocker rules.
  const tab = window.open(url, "_blank");
  if (!tab) {
    showSummary("المتصفح منع فتح تبويب جديد. اسمح بالنوافذ المنبثقة لهذا الموقع، أو استخدم زر «تلخيص الدرس» للحصول على ملخص محلي.", "تعذر فتح ChatGPT");
    return false;
  }
  try { tab.opener = null; } catch (_) {}
  return true;
}

document.getElementById("aiSummarizeButton").addEventListener("click", () => {
  const text = document.getElementById("lessonText").value.trim();
  if (!text) { showSummary("اكتب نص الدرس أولاً."); return; }
  const prompt = "لخّص الدرس التالي بالعربية في نقاط واضحة، مع الالتزام بمعلومات النص وعدم إضافة معلومات من خارجه:\\n\\n" + text;
  const opened = openChatGPT(prompt);
  if (opened) {
    showSummary("تم فتح ChatGPT في تبويب جديد ومعه نص الدرس وطلب التلخيص. قد تحتاج إلى تسجيل الدخول ثم الضغط على إرسال داخل ChatGPT.", "التلخيص عبر ChatGPT");
  }
});

function addChatMessage(text, role) {
  const p = document.createElement("p"); p.className = role === "user" ? "user-message" : "bot-message";
  p.textContent = text; document.getElementById("chatMessages").append(p);
  p.scrollIntoView({behavior:"smooth",block:"nearest"});
}
document.getElementById("sendChat").addEventListener("click", () => {
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  if (!message) {
    alert("اكتب سؤالك أولاً.");
    input.focus();
    return;
  }
  addChatMessage(message, "user");
  openChatGPT(message);
  addChatMessage("تم فتح ChatGPT في تبويب جديد مع تجهيز سؤالك. إذا لم يُرسل تلقائيًا، اضغط زر إرسال داخل ChatGPT.", "bot");
  input.value = "";
});

// Enter للإرسال، وShift+Enter لسطر جديد.
document.getElementById("chatInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    document.getElementById("sendChat").click();
  }
});
