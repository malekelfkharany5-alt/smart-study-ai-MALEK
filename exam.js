 "use strict";
let questions = [], currentQuestion = 0, userAnswers = [], timeLeft = 15*60, timerInterval = null;
const $ = id => document.getElementById(id);
const setup=$("setup"), exam=$("exam"), result=$("result");
const student=$("student"), subject=$("subject"), term=$("term"), timer=$("timer");
const questionText=$("questionText"), questionNumber=$("questionNumber"), answers=$("answers");
const prevBtn=$("prevBtn"), nextBtn=$("nextBtn");
$("startBtn").addEventListener("click",startExam);
prevBtn.addEventListener("click",()=>move(-1));
nextBtn.addEventListener("click",()=>move(1));
$("submitBtn").addEventListener("click",submitExam);

function shuffle(list) {
  const copy=[...list];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
function startExam(){
  if(!window.SSAAuth?.currentUser){alert("سجّل الدخول أولاً من الصفحة الرئيسية، ثم ارجع لبدء الاختبار.");return;}
  if(!student.value.trim()){alert("اكتب اسم الطالب أولاً");student.focus();return;}
  if(!window.questionBank){alert("قاعدة الأسئلة لم يتم تحميلها. راجع questions.js.");return;}
  const bank=window.questionBank[subject.value]?.[term.value];
  if(!Array.isArray(bank)||!bank.length){alert("لا توجد أسئلة متاحة لهذه المادة في هذا الترم حاليًا.");return;}
  questions=shuffle(bank).slice(0,Math.min(15,bank.length));
  userAnswers=Array(questions.length).fill(null);currentQuestion=0;
  $("examTitle").textContent=`اختبار ${subject.options[subject.selectedIndex].text} - ${term.options[term.selectedIndex].text}`;
  setup.hidden=true;exam.hidden=false;result.hidden=true;showQuestion();startTimer();
}
function showQuestion(){
  const q=questions[currentQuestion];
  questionNumber.textContent=`السؤال ${currentQuestion+1} من ${questions.length}`;
  questionText.textContent=q.question;answers.replaceChildren();
  q.options.forEach((option,index)=>{
    const label=document.createElement("label");label.className="answer-option";
    const input=document.createElement("input");input.type="radio";input.name="answer";input.value=index;
    input.checked=userAnswers[currentQuestion]===index;
    input.addEventListener("change",()=>userAnswers[currentQuestion]=index);
    label.append(input,document.createTextNode(option));answers.append(label);
  });
  prevBtn.disabled=currentQuestion===0;nextBtn.disabled=currentQuestion===questions.length-1;
  $("progressBar").style.width=((currentQuestion+1)/questions.length*100)+"%";
}
function move(direction){const next=currentQuestion+direction;if(next>=0&&next<questions.length){currentQuestion=next;showQuestion();}}
function startTimer(){
  clearInterval(timerInterval);timeLeft=15*60;updateTimer();
  timerInterval=setInterval(()=>{timeLeft--;updateTimer();if(timeLeft<=0)submitExam(true);},1000);
}
function updateTimer(){timer.textContent=`${String(Math.floor(timeLeft/60)).padStart(2,"0")}:${String(timeLeft%60).padStart(2,"0")}`;}
function submitExam(auto=false){
  if(exam.hidden)return;clearInterval(timerInterval);
  const score=questions.reduce((n,q,i)=>n+(userAnswers[i]===q.answer?1:0),0);
  exam.hidden=true;result.hidden=false;
  $("score").textContent=`${student.value.trim()} — نتيجتك ${score} من ${questions.length} (${Math.round(score/questions.length*100)}%)${auto?" — انتهى الوقت":""}`;
  const subjectName=subject.options[subject.selectedIndex].text;
  const scoreText=`${score} من ${questions.length} (${Math.round(score/questions.length*100)}%)`;
  const record={subject:subjectName,score,maximum:questions.length,percentage:Math.round(score/questions.length*100),scoreText,date:new Date().toLocaleString("ar-EG"),student:student.value.trim()};
  try{const key="smartStudyDataV2";const saved=JSON.parse(localStorage.getItem(key)||"{}");saved.exams=Array.isArray(saved.exams)?saved.exams:[];saved.exams.push(record);localStorage.setItem(key,JSON.stringify(saved));window.SSAApp?.updateExamRecord(record);window.SSACloud?.saveExam(record).catch(err=>console.warn("تعذر الحفظ السحابي",err));}catch(err){console.warn(err);}
  const review=$("review");review.replaceChildren();
  questions.forEach((q,i)=>{
    const item=document.createElement("div");item.className="review-item";
    const title=document.createElement("h3");title.textContent=`السؤال ${i+1}: ${q.question}`;item.append(title);
    q.options.forEach((option,j)=>{
      const p=document.createElement("p");p.textContent=option;
      if(j===q.answer)p.className="correct-answer";
      else if(j===userAnswers[i])p.className="wrong-answer";
      item.append(p);
    });
    const status=document.createElement("p");
    status.textContent=userAnswers[i]===q.answer?"إجابة صحيحة ✓":userAnswers[i]===null?"لم تتم الإجابة":"إجابة خاطئة ✗";
    status.className=userAnswers[i]===q.answer?"correct-answer":"wrong-answer";item.append(status);
    if(q.lesson){const lesson=document.createElement("p");lesson.textContent="الدرس: "+q.lesson;item.append(lesson);}
    if(q.explanation){const exp=document.createElement("p");exp.textContent="التفسير: "+q.explanation;item.append(exp);}
    review.append(item);
  });
}
