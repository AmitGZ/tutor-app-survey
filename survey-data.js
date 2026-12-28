/* The names, questions and texts of the survey: shared by the survey (app.js) and its results page (results.js). */
window.SURVEY_DATA = {
  // The names in the test: one name everywhere, written in English, with how it is written in Hebrew.
  NAMES: [
    { id: "studly", latin: "Studly", he: "סטאדלי" },
    { id: "klasso", latin: "Klasso", he: "קלאסו" },
    { id: "lerno", latin: "Lerno", he: "לרנו" },
    { id: "nerdlo", latin: "Nerdlo", he: "נרדלו" },
    { id: "teacho", latin: "Teacho", he: "טיצ׳ו" },
    { id: "lessonade", latin: "Lessonade", he: "לסונייד" },
    { id: "lessondash", latin: "LessonDash", he: "לסון־דאש" },
    { id: "lessonjam", latin: "LessonJam", he: "לסון־ג׳אם" },
    { id: "teachbee", latin: "TeachBee", he: "טיץ׳־בי" },
    { id: "lessonfox", latin: "LessonFox", he: "לסון־פוקס" },
    { id: "lessonaut", latin: "Lessonaut", he: "לסונאוט" },
    { id: "lessonleap", latin: "LessonLeap", he: "לסון־ליפ" }
  ],
  DUELS: 8,

  // Questions for each role. Answers are saved as these codes, the same in both languages.
  QUESTIONS: {
    tutor: [
      { id: "students", type: "one", opts: ["1to3", "4to10", "11to20", "over20"] },
      { id: "tools", type: "multi", opts: ["whatsapp", "calendar", "paper", "spreadsheet", "app", "memory"] },
      { id: "features", type: "multi", opts: ["schedule", "booking", "students", "history", "homework", "chat", "paid", "request", "receipts"] },
      { id: "money", type: "one", opts: ["receipts", "track", "none"] },
      { id: "payMethods", type: "multi", opts: ["cash", "bit", "transfer", "card", "other"] },
      { id: "price", type: "one", opts: ["free", "low", "mid", "high"] }
    ],
    student: [
      { id: "find", type: "multi", opts: ["friends", "groups", "site", "school", "none"] },
      { id: "wants", type: "multi", opts: ["next", "reminders", "homework", "book", "chat", "find"] }
    ],
    parent: [
      { id: "find", type: "multi", opts: ["friends", "groups", "site", "school", "none"] },
      { id: "wants", type: "multi", opts: ["schedule", "progress", "homework", "payments", "receipts", "find"] },
      { id: "payMethods", type: "multi", opts: ["cash", "bit", "transfer", "card", "other"] }
    ],
    other: []
  },

  T: {
    he: {
      dir: "rtl",
      back: "חזרה",
      next: "הבא",
      introTitle: "עזרו לנו לבנות את האפליקציה הנכונה",
      introText: "אנחנו בונים אפליקציה חדשה למורים פרטיים ולתלמידים שלהם. היא עוד לא יצאה, אז עכשיו בדיוק הזמן להגיד לנו מה חשוב לכם.",
      introListTitle: "הרעיון בקצרה",
      introList: ["לוח שיעורים ותזכורות", "תלמידים, הערות ושיעורי בית במקום אחד", "תלמידים קובעים ומזיזים שיעורים לבד", "מעקב תשלומים, רק למי שרוצה"],
      introMeta: "2 דקות · אנונימי",
      start: "בואו נתחיל",
      roleTitle: "מי אתם?",
      roleSub: "כדי שנשאל רק מה שרלוונטי אליכם.",
      roles: { tutor: "אני מורה פרטי/ת", student: "אני תלמיד/ה או סטודנט/ית", parent: "אני הורה לתלמיד/ה", other: "אף אחד מאלה, סתם סקרן/ית" },
      duelTitle: "איזה שם הייתם בוחרים לאפליקציה כזו?",
      duelSub: "סמכו על התחושה הראשונה.",
      duelStep: function (i, n) { return "השוואה " + i + " מתוך " + n; },
      or: "או",
      cantDecide: "קשה לבחור",
      hardTitle: "אמרו את השמות בקול. איזה הכי קשה להגיד?",
      hardSub: "בחרו אחד.",
      allEasy: "כולם קלים",
      multiHint: "אפשר לבחור כמה.",
      q: {
        students: { t: "כמה תלמידים יש לכם עכשיו?", o: { "1to3": "1–3", "4to10": "4–10", "11to20": "11–20", over20: "יותר מ־20" } },
        tools: { t: "איך אתם מנהלים היום את השיעורים?", o: { whatsapp: "וואטסאפ", calendar: "יומן בטלפון", paper: "מחברת או יומן נייר", spreadsheet: "אקסל או גוגל שיטס", app: "אפליקציה אחרת", memory: "הכול בראש" } },
        features: { t: "אם היו בה הדברים האלה, במה הייתם באמת משתמשים?", o: { schedule: "קביעת שיעורים ותזכורות", booking: "תלמידים קובעים לבד בשעות הפנויות שלי", students: "רשימת תלמידים והערות", history: "היסטוריית שיעורים", homework: "שיעורי בית ומטלות", chat: "צ׳אט עם תלמידים והורים", paid: "מעקב מי שילם", request: "בקשת תשלום מתלמיד", receipts: "הפקת קבלות" } },
        money: { t: "ומה לגבי כסף?", s: "יש מורים שרוצים הכול במקום אחד, ויש שמעדיפים להשאיר את הכסף מחוץ לאפליקציה.", o: { receipts: "שהאפליקציה תעקוב אחרי תשלומים ותפיק קבלות", track: "רק לראות מי שילם ומי עוד לא. קבלות אני מסדר/ת בדרך שלי", none: "בלי ענייני כסף. רק תלמידים ולוח זמנים" } },
        payMethods: { t: "איך משלמים לכם בדרך כלל?", tParent: "איך אתם משלמים בדרך כלל למורה?", o: { cash: "מזומן", bit: "ביט או פייבוקס", transfer: "העברה בנקאית", card: "כרטיס אשראי", other: "אחרת" } },
        price: { t: "כמה הייתם משלמים על אפליקציה כזו בחודש?", s: "רק הערכה. היא עוד לא יצאה, אז אין כאן שום התחייבות.", o: { free: "רק אם היא בחינם", low: "עד 20 ₪", mid: "20–40 ₪", high: "יותר מ־40 ₪, אם היא ממש טובה" } },
        find: { t: "איך מצאתם את המורה הפרטי שלכם?", tParent: "איך מצאתם מורה פרטי לילד/ה?", o: { friends: "המלצה מחברים או מהמשפחה", groups: "קבוצות בפייסבוק או בוואטסאפ", site: "אתר או אפליקציה", school: "דרך בית הספר או האוניברסיטה", none: "אין כרגע מורה פרטי" } },
        wants: {
          t: "מה הכי יעזור לכם?",
          tParent: "מה הכי יעזור לכם כהורים?",
          o: { next: "לראות מתי השיעור הבא", reminders: "תזכורות לפני שיעור", homework: "שיעורי בית מהמורה במקום אחד", book: "לקבוע או להזיז שיעור לבד", chat: "לדבר עם המורה באפליקציה", find: "למצוא מורה טוב", schedule: "לראות מתי השיעורים של הילד/ה", progress: "לדעת מה עבר בשיעור", payments: "לראות מה שילמתי ומה נשאר", receipts: "לקבל קבלה על כל תשלום" }
        }
      },
      finalTitle: "כמעט סיימנו",
      offerTitle: "תודה! רוצים לעזור עוד דקה?",
      offerAgainTitle: "כבר עניתם על השאלות. תודה!",
      offerText: "לאפליקציה עוד אין שם סופי, ובקרוב נבחר גם עיצוב. רק לבחור בין זוגות, לפי התחושה.",
      offerYes: "כן, בכיף",
      offerNo: "לא תודה, סיימתי",
      namesFinalTitle: "ועוד דבר קטן",
      nameIdea: "יש לכם רעיון לשם? (לא חובה)",
      designContact: "כשהעיצובים יהיו מוכנים, אפשר לשלוח לכם קישור להצבעה? טלפון או מייל (לא חובה)",
      suggestion: "מה עוד הייתם רוצים באפליקציה כזו? רעיונות, בקשות, הכול הולך. (לא חובה)",
      contact: "רוצים לנסות אותה ראשונים, כשתהיה מוכנה? טלפון או מייל (לא חובה)",
      privacy: "התשובות אנונימיות. פרטי קשר נשמרים רק אם כתבתם אותם, ורק כדי לחזור אליכם.",
      send: "שליחה",
      sending: "שולחים…",
      sendError: "לא הצלחנו לשלוח. בדקו את החיבור ונסו שוב.",
      notConnected: "הסקר עוד לא מחובר לגיליון, אז התשובות לא נשמרו.",
      thanksTitle: "תודה רבה!",
      thanksText: "כל תשובה עוזרת לנו לבחור. רוצים לעזור עוד? שלחו את הסקר לחברים, במיוחד למורים פרטיים.",
      againTitle: "כבר עניתם על הסקר. תודה!",
      shareWhatsapp: "שיתוף בוואטסאפ",
      copyLink: "העתקת הקישור",
      copied: "הקישור הועתק",
      shareText: "סקר של 2 דקות על אפליקציה חדשה למורים פרטיים ולתלמידים, שעוד בבנייה:"
    },
    en: {
      dir: "ltr",
      back: "Back",
      next: "Next",
      introTitle: "Help us build the right app",
      introText: "We're building a new app for private tutors and their students. It isn't out yet, so now is exactly the time to tell us what matters to you.",
      introListTitle: "The idea, in short",
      introList: ["Lesson schedule and reminders", "Students, notes and homework in one place", "Students book and move lessons themselves", "Payment tracking, only if you want it"],
      introMeta: "2 minutes · anonymous",
      start: "Let's go",
      roleTitle: "Who are you?",
      roleSub: "So we only ask what's relevant to you.",
      roles: { tutor: "I'm a private tutor", student: "I'm a student", parent: "I'm a parent of a student", other: "None of these, just curious" },
      duelTitle: "Which name would you pick for this app?",
      duelSub: "Go with your gut.",
      duelStep: function (i, n) { return "Pair " + i + " of " + n; },
      or: "or",
      cantDecide: "Can't decide",
      hardTitle: "Say them out loud. Which one is hardest to say?",
      hardSub: "Pick one.",
      allEasy: "They're all easy",
      multiHint: "Pick any that apply.",
      q: {
        students: { t: "How many students do you have right now?", o: { "1to3": "1–3", "4to10": "4–10", "11to20": "11–20", over20: "More than 20" } },
        tools: { t: "How do you keep track of lessons today?", o: { whatsapp: "WhatsApp", calendar: "Phone calendar", paper: "Paper notebook or diary", spreadsheet: "Excel or Google Sheets", app: "Another app", memory: "All in my head" } },
        features: { t: "If it had these, which would you actually use?", o: { schedule: "Scheduling and reminders", booking: "Students book my free slots themselves", students: "Student list and notes", history: "Lesson history", homework: "Homework and assignments", chat: "Chat with students and parents", paid: "Tracking who paid", request: "Asking a student to pay", receipts: "Issuing receipts" } },
        money: { t: "And what about money?", s: "Some tutors want everything in one place; others prefer to keep money out of the app.", o: { receipts: "Track payments and issue receipts for me", track: "Just show who paid and who hasn't. I handle receipts my own way", none: "No money stuff. Just students and schedule" } },
        payMethods: { t: "How do students usually pay you?", tParent: "How do you usually pay the tutor?", o: { cash: "Cash", bit: "Bit or PayBox", transfer: "Bank transfer", card: "Credit card", other: "Other" } },
        price: { t: "Would you pay for an app like this? Per month:", s: "Just a rough guess. It isn't out yet, so there's nothing to commit to.", o: { free: "Only if it's free", low: "Up to $5", mid: "$5–10", high: "More than $10, if it's really good" } },
        find: { t: "How did you find your tutor?", tParent: "How did you find a tutor for your child?", o: { friends: "Friends or family recommended them", groups: "Facebook or WhatsApp groups", site: "A website or app", school: "Through school or university", none: "No tutor right now" } },
        wants: {
          t: "What would help you most?",
          tParent: "What would help you most as a parent?",
          o: { next: "Seeing when my next lesson is", reminders: "Reminders before a lesson", homework: "Homework from my tutor in one place", book: "Booking or moving a lesson myself", chat: "Chatting with my tutor in the app", find: "Finding a good tutor", schedule: "Seeing my child's lesson times", progress: "Knowing what was covered in each lesson", payments: "Seeing what I paid and what's left", receipts: "Getting a receipt for every payment" }
        }
      },
      finalTitle: "Almost done",
      offerTitle: "Thanks! One more minute?",
      offerAgainTitle: "You've already answered the questions. Thanks!",
      offerText: "The app has no final name yet, and its look comes next. Just pick between pairs, by gut.",
      offerYes: "Sure, I'll help",
      offerNo: "No thanks, I'm done",
      namesFinalTitle: "One last thing",
      nameIdea: "Got a name idea? (optional)",
      designContact: "When the design options are ready, can we send you a link to vote? Phone or email (optional)",
      suggestion: "What else would you want in an app like this? Ideas, wishes, anything. (optional)",
      contact: "Want to try it first, when it's ready? Phone or email (optional)",
      privacy: "Answers are anonymous. Contact details are kept only if you write them, and only to get back to you.",
      send: "Send",
      sending: "Sending…",
      sendError: "We couldn't send it. Check your connection and try again.",
      notConnected: "This survey isn't connected to its sheet yet, so the answers were not saved.",
      thanksTitle: "Thank you!",
      thanksText: "Every answer helps us choose. Want to help more? Send the survey to friends, especially private tutors.",
      againTitle: "You already answered. Thanks!",
      shareWhatsapp: "Share on WhatsApp",
      copyLink: "Copy the link",
      copied: "Link copied",
      shareText: "A 2-minute survey about a new app for private tutors and students, still being built:"
    }
  }
};
