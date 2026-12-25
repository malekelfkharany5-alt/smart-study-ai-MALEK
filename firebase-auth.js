import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, onAuthStateChanged, signOut, getIdTokenResult } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, getDocs, serverTimestamp, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const config=window.FIREBASE_CONFIG||{};
const ready=config.apiKey&&config.projectId&&config.apiKey!=="YOUR_FIREBASE_API_KEY"&&config.projectId!=="YOUR_PROJECT_ID";
if(!ready){console.warn("Firebase is not configured. Add real project values to firebase-config.js.");}
else{
 const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);
 window.SSAAuth={currentUser:null,signUp:async({name,email,password})=>{const cred=await createUserWithEmailAndPassword(auth,email,password);if(name)await updateProfile(cred.user,{displayName:name});await setDoc(doc(db,"users",cred.user.uid),{uid:cred.user.uid,name,email,role:"student",createdAt:serverTimestamp()});},signIn:async({email,password})=>{await signInWithEmailAndPassword(auth,email,password);},signOut:()=>signOut(auth)};
 window.SSACloud={saveAppData:async data=>{const user=auth.currentUser;if(!user)return;await setDoc(doc(db,"users",user.uid,"appData","main"),{...data,updatedAt:serverTimestamp()});},loadAppData:async()=>{const user=auth.currentUser;if(!user)return null;const snap=await getDoc(doc(db,"users",user.uid,"appData","main"));return snap.exists()?snap.data():null;},saveExam:async record=>{const user=auth.currentUser;if(!user)throw new Error("يجب تسجيل الدخول أولاً");await addDoc(collection(db,"users",user.uid,"exams"),{...record,createdAt:serverTimestamp()});},listStudents:async()=>{const snap=await getDocs(collection(db,"users"));const rows=[];for(const item of snap.docs){const profile=item.data();let data={};try{const appData=await getDoc(doc(db,"users",item.id,"appData","main"));if(appData.exists())data=appData.data();}catch(e){}rows.push({uid:item.id,name:profile.name||"—",email:profile.email||"—",grades:Array.isArray(data.grades)?data.grades.length:0,exams:Array.isArray(data.exams)?data.exams.length:0});}return rows;}};
onAuthStateChanged(auth, async user => {
  window.SSAAuth.currentUser = user;

  const panel = document.getElementById("adminPanel");

  if (!user) {
    document.getElementById("userStatus").textContent = "زائر";
    document.getElementById("loginOpen").textContent = "تسجيل الدخول";
    if (panel) panel.hidden = true;
    return;
  }

  document.getElementById("userStatus").textContent = user.displayName || user.email;
  document.getElementById("loginOpen").textContent = "حسابي";

  const feedback = document.getElementById("authFeedback");
  if (feedback) feedback.textContent = "تم تسجيل الدخول";

  try {
    const token = await getIdTokenResult(user, true);
    const isAdmin = token.claims.admin === true;
    if (panel) panel.hidden = !isAdmin;
console.log("Admin claim:", isAdmin, "Panel found:", !!panel, "Panel hidden:", panel?.hidden);  } catch (err) {
    if (panel) panel.hidden = true;
    console.error("تعذر التحقق من صلاحية المطور:", err);
  }

  try {
    const data = await window.SSACloud.loadAppData();
    if (data && window.SSAApp) window.SSAApp.importData(data);
  } catch (err) {
    console.warn("تعذر تحميل بيانات الحساب من Firestore:", err);
  }
});const refresh=document.getElementById("refreshAdmin");if(refresh)refresh.addEventListener("click",async()=>{const box=document.getElementById("adminStudents");box.textContent="جارٍ تحميل الطلاب...";try{const rows=await window.SSACloud.listStudents();box.className="result-list";box.innerHTML=rows.length?rows.map(r=>`<div class="list-row"><div><b>${String(r.name).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</b><small>${String(r.email).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</small></div><strong>مواد: ${r.grades} · اختبارات: ${r.exams}</strong></div>`).join(""):"لا يوجد طلاب مسجلون بعد.";}catch(e){box.textContent="تعذر تحميل القائمة. تحقق من صلاحية admin وقواعد Firestore.";}});
}
