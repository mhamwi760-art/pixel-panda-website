/* The Panda Paw — email templates and the email HTML builder.
   Used by the admin panel (admin.html → Email marketing) to preview, and by the GitHub job
   (_admin/scripts/email-send.mjs) to build the exact same HTML that is sent through Brevo.
   House rules (Mohammed, 19 Dec 2026): 600px wide, one column, hero 600×250–350, logo 150px,
   body 16px, headings 24–32px, buttons 48px tall, works on phones. */
(function (root) {
  "use strict";
  var NAVY = "#101F3C", ORANGE = "#FF681F", INK = "#111111", GREY = "#4E586C", LINE = "#E3E6EE", SOFT = "#F7F8FB";
  var PHONE = "+965 9882 8403";

  function T(en, ar) { return { en: en, ar: ar }; }
  var FOOT_SUB = T("The Panda Paw · Kuwait · You get this email because you subscribed on thepandapaw.com.", "ذا باندا باو · الكويت · وصلك هذا البريد لأنك اشتركت في thepandapaw.com.");
  var FOOT_CLIENT = T("The Panda Paw · Kuwait · You get this email because you are our client.", "ذا باندا باو · الكويت · وصلك هذا البريد لأنك من عملائنا.");
  var FOOT_COLD = T("You are getting this one-time email because [Company] is a public business we think we can help. Not interested? Reply “no” and we will not contact you again.", "وصلك هذا البريد مرة واحدة لأن [الشركة] نشاط تجاري معروف ونعتقد أننا نستطيع مساعدته. غير مهتم؟ رد بكلمة «لا» ولن نتواصل معك مرة أخرى.");

  /* ---------- the 11 templates ---------- */
  var TEMPLATES = [
    { id: "promo", name: "Promotional", group: "Sell", use: "Products, services, discounts and offers", kind: "campaign",
      subject: T("Plan Ramadan now, post calmly later", "خطط لرمضان الآن وانشر براحة لاحقاً"), preheader: T("A full month of content, ready before day one.", "شهر كامل من المحتوى، جاهز قبل أول يوم."),
      blocks: [
        { t: "header" },
        { t: "hero", style: "navy", h: 300, kicker: T("RAMADAN 2027", "رمضان ٢٠٢٧"), title: T("Your whole Ramadan content, planned before day one.", "محتوى رمضان كامل، جاهز قبل أول يوم.") },
        { t: "text", text: T("Thirty days of posts, stories and reels, written and designed in English and Arabic, ready to schedule.", "ثلاثون يوماً من المنشورات والستوري والريلز، مكتوبة ومصممة بالعربية والإنجليزية وجاهزة للجدولة.") },
        { t: "text", text: T("Book before [date] and we add your Eid greeting set at no extra cost.", "احجز قبل [التاريخ] ونضيف لك تصاميم تهنئة العيد بدون تكلفة إضافية.") },
        { t: "card", kicker: T("THE OFFER", "العرض"), title: T("Eid set included", "تصاميم العيد مجاناً"), text: T("For any social package booked before [date].", "مع أي باقة سوشيال ميديا تُحجز قبل [التاريخ].") },
        { t: "button", label: T("Request a quote", "اطلب عرض سعر"), url: "https://thepandapaw.com/contact.html" },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "newsletter", name: "Newsletter", group: "Inform", use: "Updates, tips, industry news and articles", kind: "campaign",
      subject: T("Three things worth your time this month", "ثلاثة أشياء تستحق وقتك هذا الشهر"), preheader: T("Notes from the studio.", "ملاحظات من الاستوديو."),
      blocks: [
        { t: "header" },
        { t: "hero", style: "light", h: 260, kicker: T("THE PANDA PAW NOTES", "ملاحظات ذا باندا باو"), title: T("Three things worth your time this month.", "ثلاثة أشياء تستحق وقتك هذا الشهر.") },
        { t: "text", text: T("A short read from the studio: what we made, what we learned, and what is changing on social media in the Gulf.", "قراءة قصيرة من الاستوديو: ماذا صنعنا، وماذا تعلمنا، وما الذي يتغير في السوشيال ميديا في الخليج.") },
        { t: "list", items: [
          { h: T("How often should you post on Instagram?", "كم مرة يجب أن تنشر على انستقرام؟"), p: T("What actually moves reach for small brands.", "ما الذي يرفع الوصول فعلاً للعلامات الصغيرة.") },
          { h: T("Behind the shoot", "كواليس التصوير"), p: T("Three frames, one light, and why we kept it simple.", "ثلاث لقطات وإضاءة واحدة، ولماذا أبقيناها بسيطة.") },
          { h: T("Kuwait media law: what changes in 2027", "قانون الإعلام الكويتي: ما الذي يتغير في ٢٠٢٧"), p: T("What businesses should prepare now.", "ما الذي يجب أن تستعد له الشركات الآن.") }
        ] },
        { t: "button", label: T("Read on our blog", "اقرأ في مدونتنا"), url: "https://thepandapaw.com/blog/" },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "welcome", name: "Welcome", group: "Automatic", use: "Greets every new subscriber or client", kind: "automation", trigger: "When someone subscribes",
      subject: T("Welcome to The Panda Paw", "أهلاً بك في ذا باندا باو"), preheader: T("Here is what to expect from us.", "هذا ما ستحصل عليه منا."),
      blocks: [
        { t: "header" },
        { t: "hero", style: "navy", h: 300, kicker: T("WELCOME", "أهلاً بك"), title: T("Think. Create. Impact. Glad you are here.", "فكّر. اصنع. أثّر. سعداء بانضمامك.") },
        { t: "text", text: T("Thanks for joining The Panda Paw. We are a creative studio in Kuwait for social media and branding. Here is what to expect from us:", "شكراً لانضمامك إلى ذا باندا باو. نحن استوديو إبداعي في الكويت للسوشيال ميديا والهوية التجارية. هذا ما ستحصل عليه منا:") },
        { t: "list", items: [
          { h: T("One useful email a month", "بريد مفيد واحد كل شهر"), p: T("Ideas, examples and trends. No spam.", "أفكار وأمثلة وتوجهات. بدون إزعاج.") },
          { h: T("Our work", "أعمالنا"), p: T("See recent projects for brands across the Gulf.", "شاهد أحدث مشاريعنا لعلامات في الخليج.") },
          { h: T("A quote in one day", "عرض سعر خلال يوم"), p: T("Tell us what you need and we reply within a working day.", "أخبرنا بما تحتاجه ونرد خلال يوم عمل.") }
        ] },
        { t: "button", label: T("See our work", "شاهد أعمالنا"), url: "https://thepandapaw.com/work.html" },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "cart", name: "Abandoned cart", group: "Automatic", use: "A package or quote request left unfinished", kind: "automation", trigger: "24 h after a request is left unfinished",
      subject: T("You were one step away", "كنت على بعد خطوة واحدة"), preheader: T("Your package choice is saved.", "اختيارك محفوظ."),
      blocks: [
        { t: "header" },
        { t: "heading", text: T("You were one step away.", "كنت على بعد خطوة واحدة.") },
        { t: "text", text: T("You started a request for one of our packages but did not send it. Everything you chose is saved.", "بدأت طلباً لإحدى باقاتنا ولم ترسله. كل ما اخترته محفوظ.") },
        { t: "card", kicker: T("YOUR CHOICE", "اختيارك"), title: T("Create · اصنع", "اصنع · Create"), text: T("Social media package", "باقة سوشيال ميديا") },
        { t: "button", label: T("Finish my request", "أكمل طلبي"), url: "https://thepandapaw.com/packages.html" },
        { t: "signature", l1: T("Questions first? Reply to this email or WhatsApp us.", "عندك سؤال؟ رد على هذا البريد أو راسلنا واتساب."), l2: T(PHONE, PHONE) },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "cold", name: "Cold email", group: "New clients", use: "First contact with a business that fits", kind: "campaign", cold: true,
      subject: T("A quick idea for [Company]", "فكرة سريعة لـ [الشركة]"), preheader: T("Bilingual content that sounds natural.", "محتوى بلغتين يبدو طبيعياً."),
      blocks: [
        { t: "header", plain: true },
        { t: "text", text: T("Hi [First name],", "مرحباً [الاسم]،") },
        { t: "text", text: T("I saw [Company]’s new [product / branch] on Instagram. The photos are strong, but the captions are English only, and most of your comments are in Arabic.", "شاهدت [المنتج / الفرع] الجديد لـ [الشركة] على انستقرام. الصور قوية، لكن النصوص بالإنجليزية فقط ومعظم التعليقات بالعربية.") },
        { t: "text", text: T("We help Kuwaiti brands run bilingual social media that sounds natural in both languages. Would a 15-minute call next week be useful?", "نساعد العلامات الكويتية على إدارة حسابات بلغتين بأسلوب طبيعي في اللغتين. هل تفيدك مكالمة ١٥ دقيقة الأسبوع القادم؟") },
        { t: "button", label: T("Book 15 minutes", "احجز ١٥ دقيقة"), url: "https://thepandapaw.com/contact.html" },
        { t: "signature", l1: T("Mohammed · The Panda Paw", "محمد · ذا باندا باو"), l2: T("thepandapaw.com · " + PHONE, "thepandapaw.com · " + PHONE) },
        { t: "footer", text: FOOT_COLD }
      ] },
    { id: "quote", name: "Quote follow-up", group: "Automatic", use: "Three days after you send a quotation", kind: "automation", trigger: "3 days after a quotation",
      subject: T("Any questions about your quote?", "هل لديك أسئلة عن عرض السعر؟"), preheader: T("Happy to adjust anything.", "يسعدنا تعديل أي شيء."),
      blocks: [
        { t: "header" },
        { t: "heading", text: T("Any questions about your quote?", "هل لديك أسئلة عن عرض السعر؟") },
        { t: "text", text: T("Hi [First name], we sent your quotation for [Package] on [date]. Happy to adjust anything: the number of posts, platforms or the start date.", "مرحباً [الاسم]، أرسلنا لك عرض السعر لباقة [الباقة] بتاريخ [التاريخ]. يسعدنا تعديل أي شيء: عدد المنشورات أو المنصات أو تاريخ البدء.") },
        { t: "card", kicker: T("QUOTATION [Q-0000]", "عرض السعر [Q-0000]"), title: T("[Package name]", "[اسم الباقة]"), text: T("Valid until [date]", "صالح حتى [التاريخ]") },
        { t: "button", label: T("Approve the quote", "الموافقة على العرض"), url: "https://thepandapaw.com/contact.html" },
        { t: "signature", l1: T("Or reply with your changes. Mohammed, The Panda Paw", "أو رد بالتعديلات. محمد، ذا باندا باو"), l2: T(PHONE, PHONE) },
        { t: "footer", text: FOOT_CLIENT }
      ] },
    { id: "launch", name: "New package or service", group: "Sell", use: "Launch something new to your list", kind: "campaign",
      subject: T("Introducing [Service name]", "نقدم لكم [اسم الخدمة]"), preheader: T("[One line on what it is.]", "[سطر واحد عن الخدمة.]"),
      blocks: [
        { t: "header" },
        { t: "hero", style: "navy", h: 300, kicker: T("NEW", "جديد"), title: T("Introducing [Service name].", "نقدم لكم [اسم الخدمة].") },
        { t: "text", text: T("[One sentence on what it is and who it is for.] [One sentence on the result the client gets.]", "[جملة عن الخدمة ولمن هي.] [جملة عن النتيجة التي يحصل عليها العميل.]") },
        { t: "list", items: [
          { h: T("What you get", "ماذا تحصل"), p: T("[Main deliverables]", "[أهم ما تتضمنه]") },
          { h: T("How long", "المدة"), p: T("[Timeline]", "[المدة الزمنية]") },
          { h: T("Who it is for", "لمن"), p: T("[Ideal client]", "[العميل المناسب]") }
        ] },
        { t: "button", label: T("Request a quote", "اطلب عرض سعر"), url: "https://thepandapaw.com/contact.html" },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "case", name: "Case study", group: "Inform", use: "Show one finished project", kind: "campaign",
      subject: T("[Client]: from [before] to [after]", "[العميل]: من [قبل] إلى [بعد]"), preheader: T("One project, start to finish.", "مشروع واحد من البداية للنهاية."),
      blocks: [
        { t: "header" },
        { t: "hero", style: "light", h: 300, kicker: T("CASE STUDY", "دراسة حالة"), title: T("[Client]: from [before] to [after].", "[العميل]: من [قبل] إلى [بعد].") },
        { t: "text", text: T("The brief: [what the client needed, one line].", "المطلوب: [ما احتاجه العميل في سطر].") },
        { t: "text", text: T("What we did: [branding / content / reels, one line].", "ماذا فعلنا: [هوية / محتوى / ريلز في سطر].") },
        { t: "card", kicker: T("THE RESULT", "النتيجة"), title: T("[Real result, only if measured]", "[نتيجة حقيقية، فقط إن قيست]"), text: T("[Period and platform]", "[الفترة والمنصة]") },
        { t: "button", label: T("See the full project", "شاهد المشروع كاملاً"), url: "https://thepandapaw.com/work.html" },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "season", name: "Seasonal greeting", group: "Inform", use: "Ramadan, Eid, National Day, New Year", kind: "campaign",
      subject: T("Ramadan Kareem from The Panda Paw", "رمضان كريم من ذا باندا باو"), preheader: T("Our studio hours this month.", "مواعيد الاستوديو هذا الشهر."),
      blocks: [
        { t: "header" },
        { t: "hero", style: "navy", h: 340, kicker: T("RAMADAN KAREEM", "رمضان كريم"), title: T("Ramadan Kareem from all of us at The Panda Paw.", "رمضان كريم من فريق ذا باندا باو.") },
        { t: "text", text: T("Wishing you and your family a blessed month. Our studio hours during Ramadan: [hours].", "نتمنى لك ولعائلتك شهراً مباركاً. مواعيد الاستوديو في رمضان: [المواعيد].") },
        { t: "footer", text: FOOT_SUB }
      ] },
    { id: "thanks", name: "Thank you + review", group: "Automatic", use: "After delivery: thanks and a Google review", kind: "automation", trigger: "7 days after delivery",
      subject: T("Thank you, [First name]", "شكراً لك [الاسم]"), preheader: T("A one-minute favour?", "طلب صغير لدقيقة واحدة؟"),
      blocks: [
        { t: "header" },
        { t: "heading", text: T("Thank you for working with us, [First name].", "شكراً لتعاملك معنا يا [الاسم].") },
        { t: "text", text: T("It was a pleasure creating [project] with you. Your files stay yours, and they are in the shared folder whenever you need them.", "كان من دواعي سرورنا تنفيذ [المشروع] معك. ملفاتك ملكك، وهي في المجلد المشترك متى احتجتها.") },
        { t: "text", text: T("If you were happy, a short Google review helps other businesses find us. It takes one minute.", "إذا كنت راضياً، فإن تقييماً قصيراً على جوجل يساعد غيرك على إيجادنا. يأخذ دقيقة واحدة.") },
        { t: "button", label: T("Leave a Google review", "اكتب تقييماً على جوجل"), url: "[Google review link]" },
        { t: "signature", l1: T("Mohammed and the team", "محمد والفريق"), l2: T("The Panda Paw", "ذا باندا باو") },
        { t: "footer", text: FOOT_CLIENT }
      ] },
    { id: "winback", name: "We miss you", group: "Automatic", use: "Wins back clients quiet for 90 days", kind: "automation", trigger: "90 days without a project",
      subject: T("Ready for your next season?", "جاهز لموسمك القادم؟"), preheader: T("New season, new content?", "موسم جديد، محتوى جديد؟"),
      blocks: [
        { t: "header" },
        { t: "hero", style: "light", h: 250, kicker: T("CHECKING IN", "نطمئن عليك"), title: T("Ready for your next season?", "جاهز لموسمك القادم؟") },
        { t: "text", text: T("Hi [First name], it has been a few months since [last project]. New season, new content?", "مرحباً [الاسم]، مرت بضعة أشهر منذ [آخر مشروع]. موسم جديد، محتوى جديد؟") },
        { t: "text", text: T("Reply with what is coming up and we will send ideas, free.", "أخبرنا بما هو قادم ونرسل لك أفكاراً مجاناً.") },
        { t: "button", label: T("Plan my next month", "خطط لشهري القادم"), url: "https://thepandapaw.com/contact.html" },
        { t: "footer", text: FOOT_CLIENT }
      ] }
  ];

  /* ---------- blocks the editor can add ---------- */
  var BLOCKS = {
    header: { name: "Logo bar", make: function () { return { t: "header" }; } },
    hero: { name: "Hero banner", make: function () { return { t: "hero", style: "navy", h: 300, kicker: T("", ""), title: T("Your heading", "عنوانك") }; } },
    heading: { name: "Heading", make: function () { return { t: "heading", text: T("Your heading", "عنوانك") }; } },
    text: { name: "Text", make: function () { return { t: "text", text: T("Your text.", "نصك.") }; } },
    button: { name: "Button", make: function () { return { t: "button", label: T("Request a quote", "اطلب عرض سعر"), url: "https://thepandapaw.com/contact.html" }; } },
    image: { name: "Picture", make: function () { return { t: "image", src: "", alt: T("", "") }; } },
    card: { name: "Highlight card", make: function () { return { t: "card", kicker: T("", ""), title: T("Title", "عنوان"), text: T("", "") }; } },
    list: { name: "Numbered list", make: function () { return { t: "list", items: [{ h: T("Point one", "النقطة الأولى"), p: T("", "") }, { h: T("Point two", "النقطة الثانية"), p: T("", "") }] }; } },
    quote: { name: "Client quote", make: function () { return { t: "quote", text: T("“[What the client said]”", "«[ما قاله العميل]»"), who: T("[Name, Company]", "[الاسم، الشركة]") }; } },
    divider: { name: "Divider", make: function () { return { t: "divider" }; } },
    social: { name: "Social links", make: function () { return { t: "social" }; } },
    signature: { name: "Signature", make: function () { return { t: "signature", l1: T("Mohammed · The Panda Paw", "محمد · ذا باندا باو"), l2: T(PHONE, PHONE) }; } },
    footer: { name: "Footer", make: function () { return { t: "footer", text: FOOT_SUB }; } }
  };

  /* ---------- HTML builder ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function tx(v, lang) { if (v == null) return ""; if (typeof v === "string") return v; return v[lang] != null && v[lang] !== "" ? v[lang] : (v.en || ""); }
  var MAP = {};   // previews: pictures not uploaded yet
  function abs(src, base) { if (!src) return ""; if (MAP[src]) return MAP[src]; return /^https?:\/\//.test(src) ? src : base + src.replace(/^\//, ""); }
  function safeUrl(u) { u = String(u || "").trim(); return /^(https?:|mailto:|tel:)/i.test(u) ? u : "#"; }
  /* personal fields: typed as [First name] / [Company], sent as Brevo contact fields */
  var MERGE = { "[First name]": "{{ contact.FIRSTNAME }}", "[الاسم]": "{{ contact.FIRSTNAME }}", "[Company]": "{{ contact.COMPANY }}", "[الشركة]": "{{ contact.COMPANY }}" };
  function merge(html) { Object.keys(MERGE).forEach(function (k) { html = html.split(k).join(MERGE[k]); }); return html; }
  function clampH(h) { h = Math.round(+h || 300); return Math.max(250, Math.min(350, h)); }

  function render(c, lang, opt) {
    opt = opt || {}; MAP = opt.map || {};
    var base = opt.base || "https://thepandapaw.com/", ar = lang === "ar", dir = ar ? "rtl" : "ltr", al = ar ? "right" : "left";
    var font = ar ? "Tajawal, Tahoma, Arial, sans-serif" : "Montserrat, 'Segoe UI', Arial, sans-serif";
    var unsub = opt.preview ? "#" : "{{ unsubscribe }}";
    var social = opt.social || {};
    var rows = (c.blocks || []).map(function (b) {
      var pad = "padding:0 32px;";
      switch (b.t) {
        case "header":
          return '<tr><td class="px" style="padding:22px 32px;background:' + (b.plain ? "#FFFFFF" : NAVY) + ';" align="' + al + '"><img src="' + abs(b.plain ? "assets/email/logo-navy.png" : "assets/email/logo-white.png", base) + '" width="150" height="28" alt="The Panda Paw" style="display:block;border:0;width:150px;height:28px;"></td></tr>';
        case "hero":
          var hh = clampH(b.h), navy = b.style !== "light", bg = navy ? NAVY : "#EEF1F7", ink = navy ? "#FFFFFF" : NAVY;
          if (b.src) return '<tr><td><img src="' + esc(abs(b.src, base)) + '" width="600" alt="' + esc(tx(b.title, lang)) + '" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>';
          var img = abs(navy ? "assets/email/hero-navy.png" : "assets/email/hero-light.png", base);
          return '<tr><td class="hero px" height="' + hh + '" valign="bottom" background="' + img + '" bgcolor="' + bg + '" style="height:' + hh + 'px;padding:0 32px 32px;background:' + bg + ' url(' + img + ') right top / cover no-repeat;" align="' + al + '">' +
            (tx(b.kicker, lang) ? '<div style="font-family:' + font + ';font-size:12px;font-weight:700;letter-spacing:.14em;color:' + ORANGE + ';">' + esc(tx(b.kicker, lang)) + '</div>' : "") +
            '<h1 style="margin:6px 0 0;font-family:' + font + ';font-size:30px;line-height:1.2;font-weight:700;color:' + ink + ';max-width:420px;">' + esc(tx(b.title, lang)) + '</h1></td></tr>';
        case "heading":
          return '<tr><td class="px" style="' + pad + 'padding-top:30px;" align="' + al + '"><h1 style="margin:0;font-family:' + font + ';font-size:26px;line-height:1.3;font-weight:700;color:' + INK + ';">' + esc(tx(b.text, lang)) + '</h1></td></tr>';
        case "text":
          return '<tr><td class="px" style="' + pad + 'padding-top:20px;font-family:' + font + ';font-size:16px;line-height:1.6;color:' + INK + ';" align="' + al + '">' + esc(tx(b.text, lang)).replace(/\n/g, "<br>") + '</td></tr>';
        case "button":
          var url = safeUrl(b.url), lab = esc(tx(b.label, lang));
          return '<tr><td class="px" style="' + pad + 'padding-top:26px;" align="' + al + '"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="' + ORANGE + '" style="border-radius:8px;">' +
            '<a href="' + esc(url) + '" style="display:inline-block;height:48px;line-height:48px;padding:0 26px;font-family:' + font + ';font-size:15px;font-weight:700;color:' + INK + ';text-decoration:none;border-radius:8px;">' + lab + '</a></td></tr></table></td></tr>';
        case "image":
          if (!b.src) return "";
          return '<tr><td style="padding-top:24px;"><img src="' + esc(abs(b.src, base)) + '" width="600" alt="' + esc(tx(b.alt, lang)) + '" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>';
        case "card":
          return '<tr><td class="px" style="' + pad + 'padding-top:24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ' + LINE + ';border-radius:12px;background:' + SOFT + ';"><tr><td style="padding:20px 22px;font-family:' + font + ';" align="' + al + '">' +
            (tx(b.kicker, lang) ? '<div style="font-size:12px;font-weight:700;letter-spacing:.12em;color:' + GREY + ';">' + esc(tx(b.kicker, lang)) + '</div>' : "") +
            '<div style="font-size:24px;font-weight:700;color:' + NAVY + ';line-height:1.3;margin-top:4px;">' + esc(tx(b.title, lang)) + '</div>' +
            (tx(b.text, lang) ? '<div style="font-size:15px;color:' + GREY + ';margin-top:4px;line-height:1.5;">' + esc(tx(b.text, lang)) + '</div>' : "") + '</td></tr></table></td></tr>';
        case "list":
          return '<tr><td class="px" style="' + pad + 'padding-top:18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + (b.items || []).map(function (it, i) {
            return '<tr><td width="44" valign="top" style="padding:16px 0;border-top:1px solid ' + LINE + ';"><div style="width:28px;height:28px;line-height:28px;border-radius:14px;background:' + NAVY + ';color:#fff;text-align:center;font-family:' + font + ';font-size:13px;font-weight:700;">' + (i + 1) + '</div></td>' +
              '<td valign="top" style="padding:16px 0;border-top:1px solid ' + LINE + ';font-family:' + font + ';" align="' + al + '"><div style="font-size:17px;font-weight:700;color:' + INK + ';line-height:1.4;">' + esc(tx(it.h, lang)) + '</div>' +
              (tx(it.p, lang) ? '<div style="font-size:15px;color:' + GREY + ';line-height:1.5;">' + esc(tx(it.p, lang)) + '</div>' : "") + '</td></tr>';
          }).join("") + '</table></td></tr>';
        case "quote":
          return '<tr><td class="px" style="' + pad + 'padding-top:24px;font-family:' + font + ';" align="' + al + '"><div style="font-size:20px;line-height:1.5;color:' + NAVY + ';font-weight:600;">' + esc(tx(b.text, lang)) + '</div><div style="font-size:14px;color:' + GREY + ';margin-top:6px;">' + esc(tx(b.who, lang)) + '</div></td></tr>';
        case "divider":
          return '<tr><td class="px" style="' + pad + 'padding-top:26px;"><div style="height:1px;background:' + LINE + ';line-height:1px;font-size:1px;">&nbsp;</div></td></tr>';
        case "social":
          var links = [["Instagram", social.instagram], ["LinkedIn", social.linkedin], ["TikTok", social.tiktok], ["Pinterest", social.pinterest]].filter(function (x) { return x[1]; });
          if (!links.length) return "";
          return '<tr><td class="px" style="' + pad + 'padding-top:24px;font-family:' + font + ';font-size:14px;" align="' + al + '">' + links.map(function (x) { return '<a href="' + esc(safeUrl(x[1])) + '" style="color:' + NAVY + ';font-weight:700;text-decoration:underline;">' + x[0] + '</a>'; }).join(" &nbsp;·&nbsp; ") + '</td></tr>';
        case "signature":
          return '<tr><td class="px" style="' + pad + 'padding-top:24px;font-family:' + font + ';font-size:15px;line-height:1.5;color:' + INK + ';" align="' + al + '">' + esc(tx(b.l1, lang)) + '<br><span style="color:' + GREY + ';">' + esc(tx(b.l2, lang)) + '</span></td></tr>';
        case "footer":
          return '<tr><td class="px" style="padding:30px 32px 0;"><div style="height:1px;background:' + LINE + ';line-height:1px;font-size:1px;">&nbsp;</div></td></tr>' +
            '<tr><td class="px" style="padding:18px 32px 26px;font-family:' + font + ';font-size:12px;line-height:1.6;color:' + GREY + ';" align="' + al + '">' + esc(tx(b.text, lang)) +
            ' <a href="' + unsub + '" style="color:' + GREY + ';text-decoration:underline;">' + (ar ? "إلغاء الاشتراك" : "Unsubscribe") + '</a></td></tr>';
      }
      return "";
    }).join("\n");
    var pre = esc(tx(c.preheader, lang));
    var html = '<!DOCTYPE html>\n<html lang="' + (ar ? "ar" : "en") + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta name="color-scheme" content="light"><title>' + esc(tx(c.subject, lang)) + '</title>' +
      '<style>body{margin:0;padding:0;background:#EEF1F5;-webkit-text-size-adjust:100%;}img{border:0;}a{color:' + NAVY + ';}' +
      '@media (max-width:620px){.wrap{width:100%!important;}.px{padding-left:20px!important;padding-right:20px!important;}.hero h1{font-size:24px!important;}}</style></head>' +
      '<body style="margin:0;padding:0;background:#EEF1F5;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">' + pre + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EEF1F5"><tr><td align="center" style="padding:24px 0;">' +
      '<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" dir="' + dir + '" style="width:600px;max-width:600px;background:#FFFFFF;">\n' + rows +
      '\n</table></td></tr></table></body></html>';
    return opt.preview ? html : merge(html);
  }

  /* ---------- checks shown before sending ---------- */
  function checks(c, langs) {
    var out = [], bl = c.blocks || [];
    function add(ok, title, note) { out.push({ ok: ok, title: title, note: note || "" }); }
    langs = langs || ["en", "ar"];
    var hasFoot = bl.some(function (b) { return b.t === "footer"; });
    add(hasFoot, "Unsubscribe link", hasFoot ? "in the footer, in every language." : "Add the Footer block: the law and Brevo need it.");
    add(bl.some(function (b) { return b.t === "header"; }), "Logo bar", "150 px logo at the top.");
    var heroes = bl.filter(function (b) { return b.t === "hero" && !b.src; });
    add(heroes.every(function (b) { var h = +b.h || 300; return h >= 250 && h <= 350; }), "Hero size", "600 × 250–350 px.");
    var btns = bl.filter(function (b) { return b.t === "button"; });
    add(btns.every(function (b) { return /^https?:|^mailto:|^tel:/i.test(String(b.url || "")); }), "Button links", btns.length ? "Every button opens a real link." : "No button.");
    var imgs = bl.filter(function (b) { return (b.t === "image" || b.t === "hero") && b.src; });
    add(imgs.every(function (b) { return b.t === "hero" ? tx(b.title, "en") : tx(b.alt, "en"); }), "Picture descriptions", "For people with images off.");
    langs.forEach(function (l) {
      var s = tx(c.subject, l), name = l === "ar" ? "Arabic" : "English";
      add(!!s && s.length <= 60, name + " subject", s ? s.length + " of 60 characters." : "Missing.");
    });
    var all = JSON.stringify(bl) + JSON.stringify(c.subject || "");
    var ph = (all.match(/\[[^\]"]{2,40}\]/g) || []).filter(function (x) { return !MERGE[x]; }); if (!ph.length) ph = null;
    add(!ph, "No placeholders left", ph ? "Still has " + ph.slice(0, 3).join(", ") + (ph.length > 3 ? "…" : "") : "");
    return out;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var api = { merge: merge, TEMPLATES: TEMPLATES, BLOCKS: BLOCKS, render: render, checks: checks, tx: tx, clone: clone };
  if (typeof module === "object" && module.exports) module.exports = api; else root.PP_EMAIL = api;
})(typeof window !== "undefined" ? window : this);
