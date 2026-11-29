export type DreamLanguage = "hi" | "en" | "ta" | "te" | "bn";

export const DREAM_LANGUAGES: { code: DreamLanguage; label: string; nativeLabel: string }[] = [
  { code: "hi", label: "Hindi", nativeLabel: "🇮🇳 हिंदी" },
  { code: "en", label: "English", nativeLabel: "🌐 English" },
  { code: "ta", label: "Tamil", nativeLabel: "✨ தமிழ்" },
  { code: "te", label: "Telugu", nativeLabel: "✨ తెలుగు" },
  { code: "bn", label: "Bengali", nativeLabel: "✨ বাংলা" },
];

export interface LocalizedOption {
  value: string; // Canonical value stored in DB for consistent admin filtering/stats
  label: string; // Display label in the selected language (with engaging emojis)
}

export interface DreamFormTranslation {
  academyName: string;
  pageTitle: string;
  pageDescription: string;
  languageLabel: string;
  progressLabel: string;
  requiredNote: string;
  requiredErrorBanner: string;
  submitButton: string;
  submittingButton: string;
  submitError: string;
  successTitle: string;
  successDescription: string;
  fillAnotherButton: string;
  telegramTitle: string;
  telegramDescription: string;
  telegramButton: string;
  dreamCardTitle: string;
  dreamCardSubtitle: string;
  downloadCardButton: string;
  shareCardButton: string;
  optionalTag: string;
  photoUploadLabel: string;
  photoUploadHint: string;
  photoRemoveButton: string;
  questions: {
    fullName: { label: string; placeholder: string; error: string };
    email: { label: string; placeholder: string; error: string };
    contactNumber: { label: string; placeholder: string; error: string };
    age: { label: string; placeholder: string; error: string };
    occupation: { label: string; error: string; options: LocalizedOption[] };
    biggestDream: { label: string; placeholder: string; error: string };
    targetWealth: { label: string; error: string; options: LocalizedOption[] };
    monthlyIncomeGoal: { label: string; error: string; options: LocalizedOption[] };
    financialFreedomYears: { label: string; placeholder: string; error: string };
    retirementAge: { label: string; placeholder: string; error: string };
    biggestFear: { label: string; error: string; options: LocalizedOption[] };
    followRiskManagement: { label: string; error: string; options: LocalizedOption[] };
    dailyPracticeTime: { label: string; error: string; options: LocalizedOption[] };
    selfPromise: { label: string; placeholder: string; error: string; options: LocalizedOption[] };
    dreamCar: { label: string; placeholder: string };
    dreamHouse: { label: string; placeholder: string };
    placesToVisit: { label: string; placeholder: string };
    lifeAfterFreedom: { label: string; placeholder: string };
  };
}

export const DREAM_FORM_TRANSLATIONS: Record<DreamLanguage, DreamFormTranslation> = {
  hi: {
    academyName: "🚀 Rahul Trade Warrior Academy",
    pageTitle: "✨ My Dream – My Financial Freedom 💰",
    pageDescription:
      "💭 आपका सपना क्या है? आप भविष्य में कैसी जिंदगी जीना चाहते हैं? इस छोटे से फॉर्म के जरिए हम आपके सपनों और ट्रेडिंग सीखने के उद्देश्य को समझेंगे। 🎯",
    languageLabel: "🌐 अपनी भाषा चुनें",
    progressLabel: "प्रगति",
    requiredNote: "सभी प्रश्न अनिवार्य हैं",
    requiredErrorBanner: "⚠️ कृपया सभी अनिवार्य प्रश्न भरें।",
    submitButton: "🚀 फॉर्म सबमिट करें",
    submittingButton: "⏳ सबमिट हो रहा है...",
    submitError: "❌ सबमिट करने में समस्या हुई। कृपया पुनः प्रयास करें।",
    successTitle: "🎉 धन्यवाद! आपका फॉर्म सफलतापूर्वक सबमिट हो गया है।",
    successDescription:
      "🏆 Rahul Trade Warrior Academy में आपके सपनों और Financial Freedom की जानकारी दर्ज कर ली गई है।",
    fillAnotherButton: "🔄 नया फॉर्म भरें",
    telegramTitle: "📢 Free Trading Signals के लिए Telegram Community से जुड़ें!",
    telegramDescription:
      "रोज़ाना मार्केट अपडेट, लाइव ट्रेड सेटअप और फ्री ट्रेडिंग सिग्नल पाने के लिए अभी हमारा ऑफिशियल टेलीग्राम चैनल जॉइन करें।",
    telegramButton: "✈️ Join Telegram Community (t.me/rahultradewarrior)",
    dreamCardTitle: "🏆 आपका पर्सनलाइज़्ड Dream Card तैयार है!",
    dreamCardSubtitle: "इसे डाउनलोड करें या अपने दोस्तों/WhatsApp स्टेटस पर शेयर करें।",
    downloadCardButton: "⬇️ Dream Card डाउनलोड करें (PNG)",
    shareCardButton: "📤 Dream Card शेयर करें",
    optionalTag: "(वैकल्पिक)",
    photoUploadLabel: "📸 Dream Card के लिए अपनी फोटो अपलोड करें",
    photoUploadHint: "फोटो अपलोड करने पर यह आपके Dream Card के 'YOUR PHOTO HERE' फ्रेम में दिखेगी।",
    photoRemoveButton: "फोटो हटाएं",
    questions: {
      fullName: {
        label: "👤 आपका पूरा नाम?",
        placeholder: "✍️ अपना पूरा नाम लिखें",
        error: "कृपया अपना पूरा नाम दर्ज करें।",
      },
      email: {
        label: "📧 आपकी Email ID?",
        placeholder: "उदा. rahul@example.com",
        error: "कृपया सही Email ID दर्ज करें।",
      },
      contactNumber: {
        label: "📱 आपका Contact / WhatsApp नंबर?",
        placeholder: "उदा. +91 9876543210",
        error: "कृपया सही Contact Number दर्ज करें।",
      },
      age: {
        label: "🎂 आपकी उम्र?",
        placeholder: "उदा. 25",
        error: "कृपया अपनी उम्र दर्ज करें।",
      },
      occupation: {
        label: "💼 आप अभी क्या करते हैं?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "नौकरी", label: "👔 नौकरी" },
          { value: "बिजनेस", label: "🏢 बिजनेस" },
          { value: "स्टूडेंट", label: "🎓 स्टूडेंट" },
          { value: "ट्रेडिंग", label: "📈 ट्रेडिंग" },
          { value: "अन्य", label: "✨ अन्य" },
        ],
      },
      biggestDream: {
        label: "🌟 आपका सबसे बड़ा सपना क्या है?",
        placeholder: "💭 अपना सबसे बड़ा सपना लिखें",
        error: "कृपया अपना सबसे बड़ा सपना लिखें।",
      },
      targetWealth: {
        label: "💎 आप कितनी संपत्ति बनाना चाहते हैं?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "₹10 लाख", label: "💰 ₹10 लाख" },
          { value: "₹25 लाख", label: "💵 ₹25 लाख" },
          { value: "₹50 लाख", label: "💸 ₹50 लाख" },
          { value: "₹1 करोड़", label: "🏆 ₹1 करोड़" },
          { value: "₹5 करोड़", label: "👑 ₹5 करोड़" },
          { value: "₹10 करोड़+", label: "🚀 ₹10 करोड़+" },
        ],
      },
      monthlyIncomeGoal: {
        label: "📊 आप हर महीने कितनी कमाई का लक्ष्य रखते हैं?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "₹30,000", label: "💵 ₹30,000" },
          { value: "₹50,000", label: "💰 ₹50,000" },
          { value: "₹1 लाख", label: "💎 ₹1 लाख" },
          { value: "₹2 लाख", label: "🔥 ₹2 लाख" },
          { value: "₹5 लाख+", label: "🚀 ₹5 लाख+" },
        ],
      },
      financialFreedomYears: {
        label: "⏳ कितने साल में Financial Free",
        placeholder: "उदा. 5 साल",
        error: "कृपया अपना उत्तर दर्ज करें।",
      },
      retirementAge: {
        label: "🏖️ आप किस उम्र में काम से रिटायर होना चाहते हैं?",
        placeholder: "उदा. 40 साल",
        error: "कृपया अपनी रिटायरमेंट उम्र दर्ज करें।",
      },
      biggestFear: {
        label: "⚡ ट्रेडिंग में आपका सबसे बड़ा डर क्या है?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "Loss होने का डर", label: "📉 Loss होने का डर" },
          { value: "Capital खत्म होने का डर", label: "🛡️ Capital खत्म होने का डर" },
          { value: "गलत Entry का डर", label: "🎯 गलत Entry का डर" },
          { value: "Psychology Control नहीं होना", label: "🧠 Psychology Control नहीं होना" },
        ],
      },
      followRiskManagement: {
        label: "🛡️ क्या आप Stop Loss और Risk Management के नियमों का पालन करेंगे?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "हाँ", label: "✅ हाँ" },
          { value: "नहीं", label: "❌ नहीं" },
          { value: "सीखना चाहता हूँ", label: "📚 सीखना चाहता हूँ" },
        ],
      },
      dailyPracticeTime: {
        label: "⏰ क्या आप रोजाना सीखने और अभ्यास करने के लिए समय देंगे?",
        error: "कृपया एक विकल्प चुनें।",
        options: [
          { value: "30 मिनट", label: "⏱️ 30 मिनट" },
          { value: "1 घंटा", label: "🕐 1 घंटा" },
          { value: "2 घंटे", label: "🔥 2 घंटे" },
          { value: "3 घंटे+", label: "💪 3 घंटे+" },
        ],
      },
      selfPromise: {
        label: "🤝 अपने सपने पूरे करने के लिए आप खुद से क्या वादा करते हैं?",
        placeholder: "-- अपना वादा चुनें --",
        error: "कृपया एक वादा चुनें।",
        options: [
          {
            value: "मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
            label: "🔥 मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
          },
          {
            value: "मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
            label: "🛡️ मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
          },
          {
            value: "मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
            label: "💰 मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
          },
          {
            value: "मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
            label: "🧠 मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
          },
          {
            value: "मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
            label: "💪 मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
          },
          {
            value: "मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
            label: "🏆 मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
          },
        ],
      },
      dreamCar: {
        label: "🚗 आपकी Dream Car कौन-सी है?",
        placeholder: "उदा. Tata Harrier, BMW, Fortuner",
      },
      dreamHouse: {
        label: "🏡 आपका Dream House कैसा होगा?",
        placeholder: "उदा. 4 BHK Villa, Modern Home",
      },
      placesToVisit: {
        label: "🌴 आप किन जगहों पर घूमना चाहते हैं?",
        placeholder: "उदा. Dubai, Switzerland, Kedarnath",
      },
      lifeAfterFreedom: {
        label: "🚩 Financial Freedom के बाद आपकी जिंदगी कैसी होगी?",
        placeholder: "उदा. परिवार के साथ समय, Stress-Free Life",
      },
    },
  },

  en: {
    academyName: "🚀 Rahul Trade Warrior Academy",
    pageTitle: "✨ My Dream – My Financial Freedom 💰",
    pageDescription:
      "💭 What is your dream? What kind of life do you want to live in the future? Through this short form, we will understand your dreams and your purpose for learning trading. 🎯",
    languageLabel: "🌐 Select Your Language",
    progressLabel: "Progress",
    requiredNote: "All questions are required",
    requiredErrorBanner: "⚠️ Please answer all required questions.",
    submitButton: "🚀 Submit Form",
    submittingButton: "⏳ Submitting...",
    submitError: "❌ Something went wrong while submitting. Please try again.",
    successTitle: "🎉 Thank you! Your form has been submitted successfully.",
    successDescription:
      "🏆 Your dreams and Financial Freedom goals have been recorded at Rahul Trade Warrior Academy.",
    fillAnotherButton: "🔄 Fill Another Response",
    telegramTitle: "📢 Join Telegram Community for Free Trading Signals!",
    telegramDescription:
      "Join our official Telegram channel now to get daily market updates, live trade setups, and free trading signals.",
    telegramButton: "✈️ Join Telegram Community (t.me/rahultradewarrior)",
    dreamCardTitle: "🏆 Your Personalized Dream Card is Ready!",
    dreamCardSubtitle: "Download it or share it on WhatsApp & social media.",
    downloadCardButton: "⬇️ Download Dream Card (PNG)",
    shareCardButton: "📤 Share Dream Card",
    optionalTag: "(Optional)",
    photoUploadLabel: "📸 Upload Your Photo for Dream Card",
    photoUploadHint: "Your photo will appear inside the 'YOUR PHOTO HERE' frame on your Dream Card.",
    photoRemoveButton: "Remove Photo",
    questions: {
      fullName: {
        label: "👤 What is your full name?",
        placeholder: "✍️ Enter your full name",
        error: "Please enter your full name.",
      },
      email: {
        label: "📧 What is your Email ID?",
        placeholder: "e.g. rahul@example.com",
        error: "Please enter a valid Email ID.",
      },
      contactNumber: {
        label: "📱 What is your Contact / WhatsApp number?",
        placeholder: "e.g. +91 9876543210",
        error: "Please enter a valid Contact Number.",
      },
      age: {
        label: "🎂 What is your age?",
        placeholder: "e.g. 25",
        error: "Please enter your age.",
      },
      occupation: {
        label: "💼 What do you currently do?",
        error: "Please select an option.",
        options: [
          { value: "नौकरी", label: "👔 Job" },
          { value: "बिजनेस", label: "🏢 Business" },
          { value: "स्टूडेंट", label: "🎓 Student" },
          { value: "ट्रेडिंग", label: "📈 Trading" },
          { value: "अन्य", label: "✨ Other" },
        ],
      },
      biggestDream: {
        label: "🌟 What is your biggest dream?",
        placeholder: "💭 Write your biggest dream",
        error: "Please write your biggest dream.",
      },
      targetWealth: {
        label: "💎 How much wealth do you want to build?",
        error: "Please select an option.",
        options: [
          { value: "₹10 लाख", label: "💰 ₹10 Lakh" },
          { value: "₹25 लाख", label: "💵 ₹25 Lakh" },
          { value: "₹50 लाख", label: "💸 ₹50 Lakh" },
          { value: "₹1 करोड़", label: "🏆 ₹1 Crore" },
          { value: "₹5 करोड़", label: "👑 ₹5 Crore" },
          { value: "₹10 करोड़+", label: "🚀 ₹10 Crore+" },
        ],
      },
      monthlyIncomeGoal: {
        label: "📊 What is your monthly income target?",
        error: "Please select an option.",
        options: [
          { value: "₹30,000", label: "💵 ₹30,000" },
          { value: "₹50,000", label: "💰 ₹50,000" },
          { value: "₹1 लाख", label: "💎 ₹1 Lakh" },
          { value: "₹2 लाख", label: "🔥 ₹2 Lakh" },
          { value: "₹5 लाख+", label: "🚀 ₹5 Lakh+" },
        ],
      },
      financialFreedomYears: {
        label: "⏳ In how many years do you want to become Financially Free?",
        placeholder: "e.g. 5 years",
        error: "Please enter your answer.",
      },
      retirementAge: {
        label: "🏖️ At what age do you want to retire from work?",
        placeholder: "e.g. 40 years",
        error: "Please enter your target retirement age.",
      },
      biggestFear: {
        label: "⚡ What is your biggest fear in trading?",
        error: "Please select an option.",
        options: [
          { value: "Loss होने का डर", label: "📉 Fear of Loss" },
          { value: "Capital खत्म होने का डर", label: "🛡️ Fear of losing Capital" },
          { value: "गलत Entry का डर", label: "🎯 Fear of wrong Entry" },
          { value: "Psychology Control नहीं होना", label: "🧠 Lack of Psychology Control" },
        ],
      },
      followRiskManagement: {
        label: "🛡️ Will you follow Stop Loss and Risk Management rules?",
        error: "Please select an option.",
        options: [
          { value: "हाँ", label: "✅ Yes" },
          { value: "नहीं", label: "❌ No" },
          { value: "सीखना चाहता हूँ", label: "📚 I want to learn" },
        ],
      },
      dailyPracticeTime: {
        label: "⏰ Will you dedicate time daily to learn and practice?",
        error: "Please select an option.",
        options: [
          { value: "30 मिनट", label: "⏱️ 30 Minutes" },
          { value: "1 घंटा", label: "🕐 1 Hour" },
          { value: "2 घंटे", label: "🔥 2 Hours" },
          { value: "3 घंटे+", label: "💪 3 Hours+" },
        ],
      },
      selfPromise: {
        label: "🤝 What promise do you make to yourself to achieve your dreams?",
        placeholder: "-- Select your promise --",
        error: "Please select a promise.",
        options: [
          {
            value: "मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
            label: "🔥 I will learn with discipline daily, follow Stop Loss, and achieve my dreams.",
          },
          {
            value: "मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
            label: "🛡️ I will never take a trade without learning and proper Risk Management.",
          },
          {
            value: "मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
            label: "💰 I will protect my capital first and strictly avoid overtrading.",
          },
          {
            value: "मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
            label: "🧠 I will control greed & fear and execute every trade according to my plan.",
          },
          {
            value: "मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
            label: "💪 I will practice daily, learn from my mistakes, and never give up.",
          },
          {
            value: "मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
            label: "🏆 I will follow Rahul Trade Warrior Academy rules with 100% focus.",
          },
        ],
      },
      dreamCar: {
        label: "🚗 What is your Dream Car?",
        placeholder: "e.g. Tata Harrier, BMW, Fortuner",
      },
      dreamHouse: {
        label: "🏡 What is your Dream House?",
        placeholder: "e.g. 4 BHK Villa, Modern Home",
      },
      placesToVisit: {
        label: "🌴 Which places do you want to visit?",
        placeholder: "e.g. Dubai, Switzerland, Goa",
      },
      lifeAfterFreedom: {
        label: "🚩 What will your life look like after Financial Freedom?",
        placeholder: "e.g. Time with family, Stress-free life",
      },
    },
  },

  ta: {
    academyName: "🚀 Rahul Trade Warrior Academy",
    pageTitle: "✨ My Dream – My Financial Freedom 💰",
    pageDescription:
      "💭 உங்கள் கனவு என்ன? எதிர்காலத்தில் எப்படிப்பட்ட வாழ்க்கை வாழ விரும்புகிறீர்கள்? இந்த சிறிய படிவத்தின் மூலம் உங்கள் கனவுகளையும் டிரேடிங் கற்றுக்கொள்வதற்கான நோக்கத்தையும் புரிந்துகொள்வோம். 🎯",
    languageLabel: "🌐 மொழியைத் தேர்ந்தெடுக்கவும்",
    progressLabel: "முன்னேற்றம்",
    requiredNote: "அனைத்து கேள்விகளும் கட்டாயமானவை",
    requiredErrorBanner: "⚠️ தயவுசெய்து அனைத்து கட்டாய கேள்விகளையும் நிரப்பவும்.",
    submitButton: "🚀 படிவத்தைச் சமர்ப்பிக்கவும்",
    submittingButton: "⏳ சமர்ப்பிக்கப்படுகிறது...",
    submitError: "❌ சமர்ப்பிப்பதில் சிக்கல் ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
    successTitle: "🎉 நன்றி! உங்கள் படிவம் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.",
    successDescription:
      "🏆 Rahul Trade Warrior Academy-யில் உங்கள் கனவுகள் மற்றும் நிதி சுதந்திர இலக்குகள் பதிவு செய்யப்பட்டுள்ளன.",
    fillAnotherButton: "🔄 புதிய படிவம் நிரப்பவும்",
    telegramTitle: "📢 இலவச டிரேடிங் சிக்னல்களுக்கு Telegram Community-யில் இணையுங்கள்!",
    telegramDescription:
      "தினசரி சந்தை தகவல்கள், நேரலை டிரேட் அமைப்புகள் மற்றும் இலவச டிரேடிங் சிக்னல்களைப் பெற எங்கள் அதிகாரப்பூர்வ டெலிகிராம் சேனலில் இணையுங்கள்.",
    telegramButton: "✈️ Join Telegram Community (t.me/rahultradewarrior)",
    dreamCardTitle: "🏆 Your Personalized Dream Card is Ready!",
    dreamCardSubtitle: "Download it or share it on WhatsApp & social media.",
    downloadCardButton: "⬇️ Download Dream Card (PNG)",
    shareCardButton: "📤 Share Dream Card",
    optionalTag: "(Optional)",
    photoUploadLabel: "📸 Upload Your Photo for Dream Card",
    photoUploadHint: "Your photo will appear inside the 'YOUR PHOTO HERE' frame on your Dream Card.",
    photoRemoveButton: "Remove Photo",
    questions: {
      fullName: {
        label: "👤 உங்கள் முழுப் பெயர் என்ன?",
        placeholder: "✍️ உங்கள் முழுப் பெயரை உள்ளிடவும்",
        error: "உங்கள் முழுப் பெயரை உள்ளிடவும்.",
      },
      email: {
        label: "📧 உங்கள் Email ID என்ன?",
        placeholder: "உதா. rahul@example.com",
        error: "சரியான Email ID-ஐ உள்ளிடவும்.",
      },
      contactNumber: {
        label: "📱 உங்கள் Contact / WhatsApp எண் என்ன?",
        placeholder: "உதா. +91 9876543210",
        error: "சரியான Contact Number-ஐ உள்ளிடவும்.",
      },
      age: {
        label: "🎂 உங்கள் வயது என்ன?",
        placeholder: "உதா. 25",
        error: "உங்கள் வயதை உள்ளிடவும்.",
      },
      occupation: {
        label: "💼 நீங்கள் இப்போது என்ன செய்கிறீர்கள்?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "नौकरी", label: "👔 வேலை" },
          { value: "बिजनेस", label: "🏢 வணிகம்" },
          { value: "स्टूडेंट", label: "🎓 மாணவர்" },
          { value: "ट्रेडिंग", label: "📈 டிரேடிங்" },
          { value: "अन्य", label: "✨ மற்றவை" },
        ],
      },
      biggestDream: {
        label: "🌟 உங்கள் மிகப்பெரிய கனவு என்ன?",
        placeholder: "💭 உங்கள் மிகப்பெரிய கனவை எழுதவும்",
        error: "உங்கள் மிகப்பெரிய கனவை எழுதவும்.",
      },
      targetWealth: {
        label: "💎 நீங்கள் எவ்வளவு சொத்து உருவாக்க விரும்புகிறீர்கள்?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "₹10 लाख", label: "💰 ₹10 லட்சம்" },
          { value: "₹25 लाख", label: "💵 ₹25 லட்சம்" },
          { value: "₹50 लाख", label: "💸 ₹50 லட்சம்" },
          { value: "₹1 करोड़", label: "🏆 ₹1 கோடி" },
          { value: "₹5 करोड़", label: "👑 ₹5 கோடி" },
          { value: "₹10 करोड़+", label: "🚀 ₹10 கோடி+" },
        ],
      },
      monthlyIncomeGoal: {
        label: "📊 மாதந்தோறும் எவ்வளவு வருமானம் ஈட்ட இலக்கு வைத்துள்ளீர்கள்?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "₹30,000", label: "💵 ₹30,000" },
          { value: "₹50,000", label: "💰 ₹50,000" },
          { value: "₹1 लाख", label: "💎 ₹1 லட்சம்" },
          { value: "₹2 लाख", label: "🔥 ₹2 லட்சம்" },
          { value: "₹5 लाख+", label: "🚀 ₹5 லட்சம்+" },
        ],
      },
      financialFreedomYears: {
        label: "⏳ எத்தனை ஆண்டுகளில் Financial Free ஆக விரும்புகிறீர்கள்?",
        placeholder: "உதா. 5 ஆண்டுகள்",
        error: "உங்கள் பதிலை உள்ளிடவும்.",
      },
      retirementAge: {
        label: "🏖️ எந்த வயதில் வேலையிலிருந்து ஓய்வு பெற விரும்புகிறீர்கள்?",
        placeholder: "உதா. 40 வயது",
        error: "உங்கள் ஓய்வு வயதை உள்ளிடவும்.",
      },
      biggestFear: {
        label: "⚡ டிரேடிங்கில் உங்கள் மிகப்பெரிய பயம் என்ன?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "Loss होने का डर", label: "📉 நஷ்டம் (Loss) ஏற்படும் பயம்" },
          { value: "Capital खत्म होने का डर", label: "🛡️ மூலதனம் (Capital) முடியும் பயம்" },
          { value: "गलत Entry का डर", label: "🎯 தவறான Entry எடுக்கும் பயம்" },
          { value: "Psychology Control नहीं होना", label: "🧠 மனநிலையை (Psychology) கட்டுப்படுத்த முடியாமை" },
        ],
      },
      followRiskManagement: {
        label: "🛡️ Stop Loss மற்றும் Risk Management விதிகளைப் பின்பற்றுவீர்களா?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "हाँ", label: "✅ ஆம்" },
          { value: "नहीं", label: "❌ இல்லை" },
          { value: "सीखना चाहता हूँ", label: "📚 கற்றுக்கொள்ள விரும்புகிறேன்" },
        ],
      },
      dailyPracticeTime: {
        label: "⏰ தினமும் கற்றுக்கொள்ளவும் பயிற்சி செய்யவும் நேரம் ஒதுக்குவீர்களா?",
        error: "ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
        options: [
          { value: "30 मिनट", label: "⏱️ 30 நிமிடங்கள்" },
          { value: "1 घंटा", label: "🕐 1 மணி நேரம்" },
          { value: "2 घंटे", label: "🔥 2 மணி நேரம்" },
          { value: "3 घंटे+", label: "💪 3 மணி நேரம்+" },
        ],
      },
      selfPromise: {
        label: "🤝 உங்கள் கனவுகளை நனவாக்க உங்களுக்கு நீங்களே செய்து கொள்ளும் சத்தியம் என்ன?",
        placeholder: "-- உங்கள் வாக்குறுதியைத் தேர்ந்தெடுக்கவும் --",
        error: "தயவுசெய்து ஒரு வாக்குறுதியைத் தேர்ந்தெடுக்கவும்.",
        options: [
          {
            value: "मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
            label: "🔥 தினமும் ஒழுக்கத்துடன் கற்று, Stop Loss-ஐப் பின்பற்றி என் கனவுகளை நனவாக்குவேன்.",
          },
          {
            value: "मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
            label: "🛡️ கற்றுக்கொள்ளாமலும் Risk Management இல்லாமலும் எப்போதும் டிரேட் செய்ய மாட்டேன்.",
          },
          {
            value: "मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
            label: "💰 என் முதலீட்டை (Capital) முதலில் பாதுகாப்பேன், Overtrading-ஐத் தவிர்ப்பேன்.",
          },
          {
            value: "मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
            label: "🧠 பேராசை மற்றும் பயத்தைக் கட்டுப்படுத்தி திட்டப்படி டிரேட் செய்வேன்.",
          },
          {
            value: "मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
            label: "💪 தினமும் பயிற்சி செய்து, தவறுகளிலிருந்து கற்று, ஒருபோதும் விட்டுக்கொடுக்க மாட்டேன்.",
          },
          {
            value: "मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
            label: "🏆 100% கவனத்துடன் Rahul Trade Warrior Academy விதிகளைப் பின்பற்றுவேன்.",
          },
        ],
      },
      dreamCar: {
        label: "🚗 உங்கள் Dream Car எது?",
        placeholder: "உதா. Tata Harrier, BMW, Fortuner",
      },
      dreamHouse: {
        label: "🏡 உங்கள் Dream House எப்படி இருக்கும்?",
        placeholder: "உதா. 4 BHK Villa, Modern Home",
      },
      placesToVisit: {
        label: "🌴 நீங்கள் பார்க்க விரும்பும் இடங்கள் எவை?",
        placeholder: "உதா. Dubai, Switzerland, Goa",
      },
      lifeAfterFreedom: {
        label: "🚩 Financial Freedom-க்குப் பிறகு உங்கள் வாழ்க்கை எப்படி இருக்கும்?",
        placeholder: "உதா. குடும்பத்துடன் நேரம், நிம்மதியான வாழ்க்கை",
      },
    },
  },

  te: {
    academyName: "🚀 Rahul Trade Warrior Academy",
    pageTitle: "✨ My Dream – My Financial Freedom 💰",
    pageDescription:
      "💭 మీ కల ఏమిటి? భవిష్యత్తులో మీరు ఎలాంటి జీవితాన్ని గడపాలనుకుంటున్నారు? ఈ చిన్న ఫారమ్ ద్వారా మీ కలలను మరియు ట్రేడింగ్ నేర్చుకోవాలనే ఉద్దేశ్యాన్ని మేము అర్థం చేసుకుంటాము. 🎯",
    languageLabel: "🌐 భాషను ఎంచుకోండి",
    progressLabel: "పురోగతి",
    requiredNote: "అన్ని ప్రశ్నలు తప్పనిసరి",
    requiredErrorBanner: "⚠️ దయచేసి అన్ని తప్పనిసరి ప్రశ్నలను పూరించండి.",
    submitButton: "🚀 ఫారమ్ సమర్పించండి",
    submittingButton: "⏳ సమర్పించబడుతోంది...",
    submitError: "❌ సమర్పించడంలో సమస్య ఏర్పడింది. దయచేసి మళ్లీ ప్రయత్నించండి.",
    successTitle: "🎉 ధన్యవాదాలు! మీ ఫారమ్ విజయవంతంగా సమర్పించబడింది.",
    successDescription:
      "🏆 Rahul Trade Warrior Academyలో మీ కలలు మరియు ఆర్థిక స్వేచ్ఛ లక్ష్యాలు నమోదు చేయబడ్డాయి.",
    fillAnotherButton: "🔄 మరో ఫారమ్ నింపండి",
    telegramTitle: "📢 ఉచిత ట్రేడింగ్ సిగ్నల్స్ కోసం Telegram Communityలో చేరండి!",
    telegramDescription:
      "రోజువారీ మార్కెట్ అప్‌డేట్‌లు, లైవ్ ట్రేడ్ సెటప్‌లు మరియు ఉచిత ట్రేడింగ్ సిగ్నల్స్ పొందడానికి మా అధికారిక టెలిగ్రామ్ ఛానల్‌లో చేరండి.",
    telegramButton: "✈️ Join Telegram Community (t.me/rahultradewarrior)",
    dreamCardTitle: "🏆 Your Personalized Dream Card is Ready!",
    dreamCardSubtitle: "Download it or share it on WhatsApp & social media.",
    downloadCardButton: "⬇️ Download Dream Card (PNG)",
    shareCardButton: "📤 Share Dream Card",
    optionalTag: "(Optional)",
    photoUploadLabel: "📸 Upload Your Photo for Dream Card",
    photoUploadHint: "Your photo will appear inside the 'YOUR PHOTO HERE' frame on your Dream Card.",
    photoRemoveButton: "Remove Photo",
    questions: {
      fullName: {
        label: "👤 మీ పూర్తి పేరు?",
        placeholder: "✍️ మీ పూర్తి పేరు రాయండి",
        error: "దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.",
      },
      email: {
        label: "📧 మీ Email ID?",
        placeholder: "ఉదా. rahul@example.com",
        error: "దయచేసి సరైన Email ID నమోదు చేయండి.",
      },
      contactNumber: {
        label: "📱 మీ Contact / WhatsApp నంబర్?",
        placeholder: "ఉదా. +91 9876543210",
        error: "దయచేసి సరైన Contact Number నమోదు చేయండి.",
      },
      age: {
        label: "🎂 మీ వయస్సు?",
        placeholder: "ఉదా. 25",
        error: "దయచేసి మీ వయస్సు నమోదు చేయండి.",
      },
      occupation: {
        label: "💼 మీరు ప్రస్తుతం ఏమి చేస్తున్నారు?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "नौकरी", label: "👔 ఉద్యోగం" },
          { value: "बिजनेस", label: "🏢 వ్యాపారం" },
          { value: "स्टूडेंट", label: "🎓 విద్యార్థి" },
          { value: "ट्रेडिंग", label: "📈 ట్రేడింగ్" },
          { value: "अन्य", label: "✨ ఇతర" },
        ],
      },
      biggestDream: {
        label: "🌟 మీ అతిపెద్ద కల ఏమిటి?",
        placeholder: "💭 మీ అతిపెద్ద కలను రాయండి",
        error: "దయచేసి మీ అతిపెద్ద కలను రాయండి.",
      },
      targetWealth: {
        label: "💎 మీరు ఎంత సంపదను నిర్మించాలనుకుంటున్నారు?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "₹10 लाख", label: "💰 ₹10 లక్షలు" },
          { value: "₹25 लाख", label: "💵 ₹25 లక్షలు" },
          { value: "₹50 लाख", label: "💸 ₹50 లక్షలు" },
          { value: "₹1 करोड़", label: "🏆 ₹1 కోటి" },
          { value: "₹5 करोड़", label: "👑 ₹5 కోట్లు" },
          { value: "₹10 करोड़+", label: "🚀 ₹10 కోట్లు+" },
        ],
      },
      monthlyIncomeGoal: {
        label: "📊 ప్రతి నెల ఎంత ఆదాయం సంపాదించాలని లక్ష్యంగా పెట్టుకున్నారు?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "₹30,000", label: "💵 ₹30,000" },
          { value: "₹50,000", label: "💰 ₹50,000" },
          { value: "₹1 लाख", label: "💎 ₹1 లక్ష" },
          { value: "₹2 लाख", label: "🔥 ₹2 లక్షలు" },
          { value: "₹5 लाख+", label: "🚀 ₹5 లక్షలు+" },
        ],
      },
      financialFreedomYears: {
        label: "⏳ ఎన్ని సంవత్సరాలలో Financial Free కావాలనుకుంటున్నారు?",
        placeholder: "ఉదా. 5 సంవత్సరాలు",
        error: "దయచేసి మీ సమాధానం నమోదు చేయండి.",
      },
      retirementAge: {
        label: "🏖️ మీరు ఏ వయస్సులో పని నుండి రిటైర్ కావాలనుకుంటున్నారు?",
        placeholder: "ఉదా. 40 ఏళ్లు",
        error: "దయచేసి మీ రిటైర్మెంట్ వయస్సు నమోదు చేయండి.",
      },
      biggestFear: {
        label: "⚡ ట్రేడింగ్‌లో మీకు ఉన్న అతిపెద్ద భయం ఏమిటి?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "Loss होने का डर", label: "📉 నష్టం (Loss) వస్తుందనే భయం" },
          { value: "Capital खत्म होने का डर", label: "🛡️ మూలధనం (Capital) అయిపోతుందనే భయం" },
          { value: "गलत Entry का डर", label: "🎯 తప్పు Entry తీసుకుంటామనే భయం" },
          { value: "Psychology Control नहीं होना", label: "🧠 Psychology నియంత్రణ లేకపోవడం" },
        ],
      },
      followRiskManagement: {
        label: "🛡️ మీరు Stop Loss మరియు Risk Management నియమాలను పాటిస్తారా?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "हाँ", label: "✅ అవును" },
          { value: "नहीं", label: "❌ కాదు" },
          { value: "सीखना चाहता हूँ", label: "📚 నేర్చుకోవాలనుకుంటున్నాను" },
        ],
      },
      dailyPracticeTime: {
        label: "⏰ మీరు ప్రతిరోజూ నేర్చుకోవడానికి మరియు అభ్యాసం చేయడానికి సమయం కేటాయిస్తారా?",
        error: "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
        options: [
          { value: "30 मिनट", label: "⏱️ 30 నిమిషాలు" },
          { value: "1 घंटा", label: "🕐 1 గంట" },
          { value: "2 घंटे", label: "🔥 2 గంటలు" },
          { value: "3 घंटे+", label: "💪 3 గంటలు+" },
        ],
      },
      selfPromise: {
        label: "🤝 మీ కలలను నెరవేర్చుకోవడానికి మీకు మీరే చేసుకునే వాగ్దానం ఏమిటి?",
        placeholder: "-- మీ వాగ్దానాన్ని ఎంచుకోండి --",
        error: "దయచేసి ఒక వాగ్దానాన్ని ఎంచుకోండి.",
        options: [
          {
            value: "मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
            label: "🔥 నేను ప్రతిరోజూ క్రమశిక్షణతో నేర్చుకుని, Stop Loss పాటిస్తూ నా కలలను నెరవేర్చుకుంటాను.",
          },
          {
            value: "मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
            label: "🛡️ నేర్చుకోకుండా మరియు Risk Management లేకుండా ఎప్పుడూ ట్రేడ్ చేయను.",
          },
          {
            value: "मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
            label: "💰 నా Capital రక్షణకు మొదటి ప్రాధాన్యత ఇస్తాను మరియు Overtrading చేయను.",
          },
          {
            value: "मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
            label: "🧠 అత్యాశ మరియు భయాన్ని నియంత్రించి నా ప్లాన్ ప్రకారం మాత్రమే ట్రేడ్ చేస్తాను.",
          },
          {
            value: "मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
            label: "💪 ప్రతిరోజూ అభ్యాసం చేస్తూ, నా తప్పుల నుండి నేర్చుకుని, ఎప్పటికీ వదులుకోను.",
          },
          {
            value: "मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
            label: "🏆 100% ఫోకస్‌తో Rahul Trade Warrior Academy నియమాలను పాటిస్తాను.",
          },
        ],
      },
      dreamCar: {
        label: "🚗 మీ Dream Car ఏది?",
        placeholder: "ఉదా. Tata Harrier, BMW, Fortuner",
      },
      dreamHouse: {
        label: "🏡 మీ Dream House ఎలా ఉంటుంది?",
        placeholder: "ఉదా. 4 BHK Villa, Modern Home",
      },
      placesToVisit: {
        label: "🌴 మీరు సందర్శించాలనుకునే ప్రదేశాలు ఏవి?",
        placeholder: "ఉదా. Dubai, Switzerland, Goa",
      },
      lifeAfterFreedom: {
        label: "🚩 Financial Freedom తర్వాత మీ జీవితం ఎలా ఉంటుంది?",
        placeholder: "ఉదా. కుటుంబంతో సమయం, ఒత్తిడి లేని జీవితం",
      },
    },
  },

  bn: {
    academyName: "🚀 Rahul Trade Warrior Academy",
    pageTitle: "✨ My Dream – My Financial Freedom 💰",
    pageDescription:
      "💭 আপনার স্বপ্ন কী? আপনি ভবিষ্যতে কেমন জীবনযাপন করতে চান? এই ছোট ফর্মটির মাধ্যমে আমরা আপনার স্বপ্ন এবং ট্রেডিং শেখার উদ্দেশ্য বুঝতে পারব। 🎯",
    languageLabel: "🌐 ভাষা নির্বাচন করুন",
    progressLabel: "অগ্রগতি",
    requiredNote: "সকল প্রশ্ন বাধ্যতামূলক",
    requiredErrorBanner: "⚠️ অনুগ্রহ করে সকল বাধ্যতামূলক প্রশ্নের উত্তর দিন।",
    submitButton: "🚀 ফর্ম জমা দিন",
    submittingButton: "⏳ জমা হচ্ছে...",
    submitError: "❌ জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    successTitle: "🎉 ধন্যবাদ! আপনার ফর্মটি সফলভাবে জমা হয়েছে।",
    successDescription:
      "🏆 Rahul Trade Warrior Academy-তে আপনার স্বপ্ন এবং আর্থিক স্বাধীনতার লক্ষ্য নথিভুক্ত করা হয়েছে।",
    fillAnotherButton: "🔄 নতুন ফর্ম পূরণ করুন",
    telegramTitle: "📢 ফ্রি ট্রেডিং সিগন্যালের জন্য Telegram Community-তে যোগ দিন!",
    telegramDescription:
      "প্রতিদিনের মার্কেট আপডেট, লাইভ ট্রেড সেটআপ এবং ফ্রি ট্রেডিং সিগন্যাল পেতে এখনই আমাদের অফিসিয়াল টেলিগ্রাম চ্যানেলে যোগ দিন।",
    telegramButton: "✈️ Join Telegram Community (t.me/rahultradewarrior)",
    dreamCardTitle: "🏆 Your Personalized Dream Card is Ready!",
    dreamCardSubtitle: "Download it or share it on WhatsApp & social media.",
    downloadCardButton: "⬇️ Download Dream Card (PNG)",
    shareCardButton: "📤 Share Dream Card",
    optionalTag: "(Optional)",
    photoUploadLabel: "📸 Upload Your Photo for Dream Card",
    photoUploadHint: "Your photo will appear inside the 'YOUR PHOTO HERE' frame on your Dream Card.",
    photoRemoveButton: "Remove Photo",
    questions: {
      fullName: {
        label: "👤 আপনার পুরো নাম কী?",
        placeholder: "✍️ আপনার পুরো নাম লিখুন",
        error: "অনুগ্রহ করে আপনার পুরো নাম লিখুন।",
      },
      email: {
        label: "📧 আপনার Email ID কী?",
        placeholder: "যেমন rahul@example.com",
        error: "অনুগ্রহ করে সঠিক Email ID লিখুন।",
      },
      contactNumber: {
        label: "📱 আপনার Contact / WhatsApp নম্বর কী?",
        placeholder: "যেমন +91 9876543210",
        error: "অনুগ্রহ করে সঠিক Contact Number লিখুন।",
      },
      age: {
        label: "🎂 আপনার বয়স কত?",
        placeholder: "যেমন ২৫",
        error: "অনুগ্রহ করে আপনার বয়স লিখুন।",
      },
      occupation: {
        label: "💼 আপনি বর্তমানে কী করেন?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "नौकरी", label: "👔 চাকরি" },
          { value: "बिजनेस", label: "🏢 ব্যবসা" },
          { value: "स्टूडेंट", label: "🎓 ছাত্র/ছাত্রী" },
          { value: "ट्रेडिंग", label: "📈 ট্রেডিং" },
          { value: "अन्य", label: "✨ অন্যান্য" },
        ],
      },
      biggestDream: {
        label: "🌟 আপনার সবচেয়ে বড় স্বপ্ন কী?",
        placeholder: "💭 আপনার সবচেয়ে বড় স্বপ্ন লিখুন",
        error: "অনুগ্রহ করে আপনার সবচেয়ে বড় স্বপ্ন লিখুন।",
      },
      targetWealth: {
        label: "💎 আপনি কত সম্পদ তৈরি করতে চান?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "₹10 लाख", label: "💰 ₹১০ লক্ষ" },
          { value: "₹25 लाख", label: "💵 ₹২৫ লক্ষ" },
          { value: "₹50 लाख", label: "💸 ₹৫০ লক্ষ" },
          { value: "₹1 करोड़", label: "🏆 ₹১ কোটি" },
          { value: "₹5 करोड़", label: "👑 ₹৫ কোটি" },
          { value: "₹10 करोड़+", label: "🚀 ₹১০ কোটি+" },
        ],
      },
      monthlyIncomeGoal: {
        label: "📊 আপনি প্রতি মাসে কত আয়ের লক্ষ্য রাখেন?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "₹30,000", label: "💵 ₹৩০,০০০" },
          { value: "₹50,000", label: "💰 ₹৫০,০০০" },
          { value: "₹1 लाख", label: "💎 ₹১ লক্ষ" },
          { value: "₹2 लाख", label: "🔥 ₹২ লক্ষ" },
          { value: "₹5 लाख+", label: "🚀 ₹৫ লক্ষ+" },
        ],
      },
      financialFreedomYears: {
        label: "⏳ কত বছরে আপনি Financial Free হতে চান?",
        placeholder: "যেমন ৫ বছর",
        error: "অনুগ্রহ করে আপনার উত্তর লিখুন।",
      },
      retirementAge: {
        label: "🏖️ আপনি কোন বয়সে কাজ থেকে অবসর নিতে চান?",
        placeholder: "যেমন ৪০ বছর",
        error: "অনুগ্রহ করে আপনার অবসরের বয়স লিখুন।",
      },
      biggestFear: {
        label: "⚡ ট্রেডিংয়ে আপনার সবচেয়ে বড় ভয় কী?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "Loss होने का डर", label: "📉 লস (Loss) হওয়ার ভয়" },
          { value: "Capital खत्म होने का डर", label: "🛡️ মূলধন (Capital) শেষ হওয়ার ভয়" },
          { value: "गलत Entry का डर", label: "🎯 ভুল Entry নেওয়ার ভয়" },
          { value: "Psychology Control नहीं होना", label: "🧠 সাইকোলজি নিয়ন্ত্রণ না থাকা" },
        ],
      },
      followRiskManagement: {
        label: "🛡️ আপনি কি Stop Loss এবং Risk Management-এর নিয়ম মেনে চলবেন?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "हाँ", label: "✅ হ্যাঁ" },
          { value: "नहीं", label: "❌ না" },
          { value: "सीखना चाहता हूँ", label: "📚 শিখতে চাই" },
        ],
      },
      dailyPracticeTime: {
        label: "⏰ আপনি কি প্রতিদিন শেখা এবং অনুশীলনের জন্য সময় দেবেন?",
        error: "অনুগ্রহ করে একটি বিকল্প নির্বাচন করুন।",
        options: [
          { value: "30 मिनट", label: "⏱️ ৩০ মিনিট" },
          { value: "1 घंटा", label: "🕐 ১ ঘণ্টা" },
          { value: "2 घंटे", label: "🔥 ২ ঘণ্টা" },
          { value: "3 घंटे+", label: "💪 ৩ ঘণ্টা+" },
        ],
      },
      selfPromise: {
        label: "🤝 আপনার স্বপ্ন পূরণ করতে নিজের কাছে আপনি কী প্রতিজ্ঞা করছেন?",
        placeholder: "-- আপনার প্রতিজ্ঞা নির্বাচন করুন --",
        error: "অনুগ্রহ করে একটি প্রতিজ্ঞা নির্বাচন করুন।",
        options: [
          {
            value: "मैं रोजाना अनुशासन से सीखूंगा, Stop Loss का पालन करूंगा और अपने सपने पूरे करूंगा।",
            label: "🔥 আমি প্রতিদিন শৃঙ্খলার সাথে শিখব, Stop Loss মানব এবং আমার স্বপ্ন পূরণ করব।",
          },
          {
            value: "मैं बिना सीखे और बिना Risk Management के कभी कोई ट्रेड नहीं लूंगा।",
            label: "🛡️ না শিখে এবং Risk Management ছাড়া আমি কখনো কোনো ট্রেড করব না।",
          },
          {
            value: "मैं अपनी Capital की सुरक्षा को सबसे पहले रखूंगा और Overtrading से बचूंगा।",
            label: "💰 আমি আমার Capital সুরক্ষাকে সবার আগে রাখব এবং Overtrading এড়িয়ে চলব।",
          },
          {
            value: "मैं लालच और डर पर नियंत्रण रखूंगा और हर ट्रेड को अपने प्लान के अनुसार करूंगा।",
            label: "🧠 আমি লোভ ও ভয় নিয়ন্ত্রণ করব এবং প্রতিটি ট্রেড আমার প্ল্যান অনুযায়ী করব।",
          },
          {
            value: "मैं रोजाना अभ्यास करूंगा, अपनी गलतियों से सीखूंगा और हार नहीं मानूंगा।",
            label: "💪 আমি প্রতিদিন অনুশীলন করব, নিজের ভুল থেকে শিখব এবং কখনো হার মানব না।",
          },
          {
            value: "मैं 100% फोकस के साथ Rahul Trade Warrior Academy के नियमों का पालन करूंगा।",
            label: "🏆 আমি ১০০% ফোকাস নিয়ে Rahul Trade Warrior Academy-এর নিয়ম মেনে চলব।",
          },
        ],
      },
      dreamCar: {
        label: "🚗 আপনার Dream Car কোনটি?",
        placeholder: "যেমন Tata Harrier, BMW, Fortuner",
      },
      dreamHouse: {
        label: "🏡 আপনার Dream House কেমন হবে?",
        placeholder: "যেমন 4 BHK Villa, Modern Home",
      },
      placesToVisit: {
        label: "🌴 আপনি কোন কোন জায়গায় ঘুরতে যেতে চান?",
        placeholder: "যেমন Dubai, Switzerland, Darjeeling",
      },
      lifeAfterFreedom: {
        label: "🚩 Financial Freedom-এর পর আপনার জীবন কেমন হবে?",
        placeholder: "যেমন পরিবারের সাথে সময়, চিন্তামুক্ত জীবন",
      },
    },
  },
};
