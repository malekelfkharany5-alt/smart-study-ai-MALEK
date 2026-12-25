Smart Study AI – MALEK
=====================

ملفات المشروع
- index.html: الصفحة الرئيسية والخدمات.
- style.css: التصميم المتجاوب والوضع الليلي.
- script.js: وظائف الخدمات والتخزين المحلي.
- exam.html / exam.css / exam.js: الاختبارات وبنك الأسئلة.
- questions.js: بنك الأسئلة المرفق كما هو.
- firebase-config.js: إعدادات Firebase التي يجب استبدالها بإعدادات مشروعك.
- firebase-auth.js: Firebase Authentication وCloud Firestore.

تشغيل محلي
1) افتح مجلد المشروع في VS Code.
2) استخدم إضافة Live Server أو شغّل خادمًا محليًا؛ لا تفتح index.html عبر file:// لأن Firebase Modules تحتاج HTTP/HTTPS.
3) افتح index.html.

إعداد Firebase (مطلوب لتفعيل الحسابات والحفظ السحابي)
1) أنشئ مشروعًا في https://console.firebase.google.com/
2) أضف تطبيق Web وانسخ إعدادات Firebase.
3) ضع القيم الحقيقية بدل YOUR_* داخل firebase-config.js.
4) من Authentication فعّل Email/Password.
5) أنشئ Cloud Firestore.
6) انشر قواعد Firestore آمنة؛ لا تستخدم قواعد القراءة والكتابة العامة.
7) أضف نطاق GitHub Pages إلى Authorized domains في Firebase Authentication.

تنبيه أمني
- لا تضع مفتاح OpenAI أو أسرار خادم في ملفات الواجهة العامة.
- لا تمنح حساب المطور صلاحيات إدارية اعتمادًا على البريد أو قيمة يرسلها المتصفح. يجب منح الدور الإداري من جهة موثوقة (Firebase Admin / Cloud Functions أو إعداد يدوي موثوق).
- الخدمات التي تُدخل بياناتها تحفظ حاليًا في localStorage على الجهاز، وتحتاج ترحيلًا إلى Firestore لكل خدمة قبل اعتبار المزامنة السحابية مكتملة. حفظ نتائج الاختبارات في Firestore مربوط عند تسجيل الدخول.

النشر على GitHub Pages
1) أنشئ مستودع GitHub وارفع محتويات هذا المجلد إلى الجذر.
2) من Settings > Pages اختر Deploy from a branch ثم الفرع main والمجلد /(root).
3) احفظ الإعدادات وانتظر رابط Pages.
4) أضف نطاق Pages في Firebase Authentication > Settings > Authorized domains.

ملاحظات على بنك الأسئلة
- تم الحفاظ على ملف questions.js دون تغيير.
- بيانات الترم الثاني في الملف المرفق فارغة؛ لم تتم إضافة أسئلة غير موثقة.
- لا يحتوي الأرشيف المرفق على ملف الشعار أو صور منفصلة، لذلك يوجد رسم توضيحي CSS مؤقت في الواجهة.

المساعد الذكي والتلخيص
- التلخيص السريع يعمل محليًا من النص الذي يدخله الطالب.
- خيار ChatGPT يفتح ChatGPT ويجهز نص الطلب، لكنه لا يرسل السؤال تلقائيًا.
- لا يوجد خادم API في الأرشيف المرفق؛ لم تتم إضافة مفتاح API مكشوف.

حساب المطور وصلاحيات الإدارة
- لوحة المطور لا تظهر إلا إذا احتوى Firebase ID token على custom claim باسم admin=true.
- لا تجعل الواجهة تمنح نفسها هذه الصلاحية، ولا تعتمد على role يكتبه المستخدم في Firestore.
- امنح صلاحية المطور من بيئة موثوقة باستخدام Firebase Admin SDK بعد معرفة UID لحساب المطور، مثال Node.js في بيئة خادم آمنة:
  await getAuth().setCustomUserClaims("USER_UID", { admin: true });
- بعد منح الصلاحية، سجّل الخروج والدخول مجددًا لتجديد ID token.
- قواعد firestore.rules تسمح للمستخدم بقراءة وكتابة بياناته فقط، وتسمح لحساب admin بقراءة بيانات الطلاب.
