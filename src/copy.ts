import type { PlacementPreset } from "./types";

export type Language = "en" | "hi";

export interface AppCopy {
  roomPreview: string;
  aiLive: string;
  demoMode: string;
  sellEyebrow: string;
  heroTitle: string;
  heroBody: string;
  readyToCreate: string;
  previewDetails: string;
  required: string;
  optional: string;
  chooseOne: string;
  roomTitle: string;
  roomDescription: string;
  roomChecks: string[];
  materialTitle: string;
  materialDescription: string;
  materialChecks: string[];
  targetTitle: string;
  targetDescription: string;
  placementLabels: Record<PlacementPreset, string>;
  or: string;
  promptLabel: string;
  promptPlaceholder: string;
  promptHint: string;
  targetError: string;
  inspirationTitle: string;
  inspirationDescription: string;
  inspirationChecks: string[];
  privacyTitle: string;
  privacyBody: string;
  noAiCost: string;
  anotherOption: string;
  onePreview: string;
  create: string;
  creating: string;
  tryAgain: string;
  missingDetails: string;
  accessEyebrow: string;
  accessTitle: string;
  accessBody: string;
  pinLabel: string;
  pinError: string;
  checking: string;
  openDesigner: string;
  preparingPhoto: string;
  addPhoto: string;
  dropHint: string;
  formats: string;
  camera: string;
  gallery: string;
  photoAdded: string;
  photoRequired: string;
  removePhoto: string;
  creatingEyebrow: string;
  keepOpen: string;
  loadingLines: string[];
  readyEyebrow: string;
  resultTitle: string;
  aiPreview: string;
  demoOverlay: string;
  demoNotice: string;
  shareWhatsApp: string;
  download: string;
  startAgain: string;
  resultAlt: string;
  shareMessage: string;
  shareFallback: string;
  shareUnavailable: string;
  generationError: string;
  invalidImage: string;
  imageTooLarge: string;
  imageTooSmall: string;
  imageProcessingError: string;
  switchToHindi: string;
  switchToEnglish: string;
  useDarkMode: string;
  useLightMode: string;
  enableEasyRead: string;
  disableEasyRead: string;
}

export const copyByLanguage: Record<Language, AppCopy> = {
  en: {
    roomPreview: "Room preview",
    aiLive: "AI live",
    demoMode: "Demo mode",
    sellEyebrow: "Sell with confidence",
    heroTitle: "Show the finish before it is fitted.",
    heroBody:
      "Add one room photo, one material photo, and tell Designer where it should go.",
    readyToCreate: "Ready to create",
    previewDetails: "Preview details",
    required: "Required",
    optional: "Optional",
    chooseOne: "Choose one",
    roomTitle: "Room photo",
    roomDescription: "Keep the full target wall visible in clear, even light.",
    roomChecks: ["Full wall visible", "Straight camera angle", "Good daylight"],
    materialTitle: "Material photo",
    materialDescription: "Photograph the material flat, close, and without glare.",
    materialChecks: ["Pattern fills frame", "Even lighting", "Sharp focus"],
    targetTitle: "Where should it go?",
    targetDescription: "Choose a preset or write your own placement instruction.",
    placementLabels: {
      "Main wall": "Main wall",
      "TV wall": "TV wall",
      "Bed back wall": "Bed back wall",
      "Sofa back wall": "Sofa back wall",
      "Wardrobe / cabinet": "Wardrobe / cabinet",
      Ceiling: "Ceiling",
    },
    or: "OR",
    promptLabel: "Custom prompt",
    promptPlaceholder: "Example: Apply it only to the wall on the right of the window.",
    promptHint: "Use either a preset or a custom prompt. Selecting one clears the other.",
    targetError: "Choose a placement or add a custom prompt.",
    inspirationTitle: "Inspiration",
    inspirationDescription: "Optional. Used only for the overall mood—not as the material.",
    inspirationChecks: ["One image only", "Mood reference", "Material stays exact"],
    privacyTitle: "Session only",
    privacyBody: "Your selected photos are not added to a gallery or customer database.",
    noAiCost: "No AI cost in demo mode",
    anotherOption: "Create another option",
    onePreview: "One preview at a time",
    create: "Create preview",
    creating: "Creating",
    tryAgain: "Try again",
    missingDetails: "Add the missing details to continue.",
    accessEyebrow: "Designer access",
    accessTitle: "Enter your shop PIN",
    accessBody: "Preview generation is protected to prevent unauthorised API usage.",
    pinLabel: "Shop PIN",
    pinError: "Enter the correct shop PIN.",
    checking: "Checking",
    openDesigner: "Open Designer",
    preparingPhoto: "Preparing photo…",
    addPhoto: "Add photo",
    dropHint: "Drag and drop here, or use Camera / Gallery",
    formats: "JPG, PNG or WebP · up to 10 MB",
    camera: "Camera",
    gallery: "Gallery",
    photoAdded: "Photo added",
    photoRequired: "This photo is required.",
    removePhoto: "Remove photo",
    creatingEyebrow: "Creating preview",
    keepOpen: "Please keep this page open until the result is ready.",
    loadingLines: [
      "Reading the room",
      "Understanding the placement",
      "Matching the material",
      "Preserving the room",
      "Balancing light and scale",
      "Finishing your preview",
    ],
    readyEyebrow: "Ready to show",
    resultTitle: "Your room preview",
    aiPreview: "AI preview",
    demoOverlay: "Demo overlay",
    demoNotice: "This is a local demonstration. Add the API settings to enable photorealistic AI output.",
    shareWhatsApp: "Share on WhatsApp",
    download: "Download",
    startAgain: "Start again",
    resultAlt: "Room with the selected material applied",
    shareMessage: "Here is your room preview created with Designer. Please check and tell us your preferred option.",
    shareFallback: "Preview downloaded. WhatsApp is ready with the message.",
    shareUnavailable: "Sharing was unavailable. Download the preview instead.",
    generationError: "The preview could not be created. Please try again.",
    invalidImage: "Use a JPG, PNG, or WebP image.",
    imageTooLarge: "The image is above 10 MB. Choose a smaller photo.",
    imageTooSmall: "This photo is too small. Use a clearer image.",
    imageProcessingError: "This photo could not be prepared. Try another image.",
    switchToHindi: "Switch to Hindi",
    switchToEnglish: "Switch to English",
    useDarkMode: "Use dark mode",
    useLightMode: "Use light mode",
    enableEasyRead: "Use larger, bolder text",
    disableEasyRead: "Use normal text size",
  },
  hi: {
    roomPreview: "रूम प्रीव्यू",
    aiLive: "AI चालू",
    demoMode: "डेमो मोड",
    sellEyebrow: "भरोसे के साथ बेचें",
    heroTitle: "लगाने से पहले फिनिश दिखाएँ।",
    heroBody: "एक रूम फोटो, एक मटेरियल फोटो जोड़ें और बताएँ कि इसे कहाँ लगाना है।",
    readyToCreate: "प्रीव्यू के लिए तैयार",
    previewDetails: "प्रीव्यू की जानकारी",
    required: "ज़रूरी",
    optional: "वैकल्पिक",
    chooseOne: "एक चुनें",
    roomTitle: "रूम फोटो",
    roomDescription: "जिस दीवार पर लगाना है, उसे साफ और पूरी तरह फोटो में रखें।",
    roomChecks: ["पूरी दीवार दिखे", "कैमरा सीधा रखें", "अच्छी रोशनी"],
    materialTitle: "मटेरियल फोटो",
    materialDescription: "मटेरियल को सपाट रखकर, पास से और बिना चमक के फोटो लें।",
    materialChecks: ["पैटर्न पूरा दिखे", "बराबर रोशनी", "फोटो साफ हो"],
    targetTitle: "कहाँ लगाना है?",
    targetDescription: "नीचे से एक जगह चुनें या अपनी instruction लिखें।",
    placementLabels: {
      "Main wall": "मुख्य दीवार",
      "TV wall": "TV वाली दीवार",
      "Bed back wall": "Bed के पीछे की दीवार",
      "Sofa back wall": "Sofa के पीछे की दीवार",
      "Wardrobe / cabinet": "Wardrobe / cabinet",
      Ceiling: "छत",
    },
    or: "या",
    promptLabel: "अपनी instruction",
    promptPlaceholder: "जैसे: सिर्फ खिड़की के दाईं तरफ वाली दीवार पर लगाएँ।",
    promptHint: "Preset या अपनी instruction में से एक इस्तेमाल करें। एक चुनने पर दूसरा हट जाएगा।",
    targetError: "एक जगह चुनें या अपनी instruction लिखें।",
    inspirationTitle: "Inspiration फोटो",
    inspirationDescription: "वैकल्पिक। यह सिर्फ overall look के लिए है, मटेरियल के लिए नहीं।",
    inspirationChecks: ["सिर्फ एक फोटो", "Look reference", "मटेरियल वही रहेगा"],
    privacyTitle: "सिर्फ इस session के लिए",
    privacyBody: "आपकी फोटो gallery या customer database में सेव नहीं की जाती।",
    noAiCost: "डेमो मोड में AI खर्च नहीं",
    anotherOption: "दूसरा option बनाएँ",
    onePreview: "एक समय में एक प्रीव्यू",
    create: "प्रीव्यू बनाएँ",
    creating: "बन रहा है",
    tryAgain: "फिर कोशिश करें",
    missingDetails: "आगे बढ़ने के लिए बाकी जानकारी जोड़ें।",
    accessEyebrow: "Designer access",
    accessTitle: "Shop PIN डालें",
    accessBody: "बिना अनुमति AI खर्च रोकने के लिए प्रीव्यू सुरक्षित है।",
    pinLabel: "Shop PIN",
    pinError: "सही Shop PIN डालें।",
    checking: "जाँच हो रही है",
    openDesigner: "Designer खोलें",
    preparingPhoto: "फोटो तैयार हो रही है…",
    addPhoto: "फोटो जोड़ें",
    dropHint: "फोटो यहाँ drop करें या Camera / Gallery चुनें",
    formats: "JPG, PNG या WebP · 10 MB तक",
    camera: "Camera",
    gallery: "Gallery",
    photoAdded: "फोटो जुड़ गई",
    photoRequired: "यह फोटो ज़रूरी है।",
    removePhoto: "फोटो हटाएँ",
    creatingEyebrow: "प्रीव्यू बन रहा है",
    keepOpen: "Result आने तक यह page खुला रखें।",
    loadingLines: [
      "रूम समझा जा रहा है",
      "जगह समझी जा रही है",
      "मटेरियल match हो रहा है",
      "रूम वैसा ही रखा जा रहा है",
      "रोशनी और scale ठीक हो रहे हैं",
      "प्रीव्यू पूरा हो रहा है",
    ],
    readyEyebrow: "दिखाने के लिए तैयार",
    resultTitle: "आपका रूम प्रीव्यू",
    aiPreview: "AI प्रीव्यू",
    demoOverlay: "डेमो प्रीव्यू",
    demoNotice: "यह local demo है। Photorealistic AI output के लिए API settings जोड़नी होंगी।",
    shareWhatsApp: "WhatsApp पर भेजें",
    download: "डाउनलोड",
    startAgain: "फिर से शुरू करें",
    resultAlt: "चुना हुआ मटेरियल लगा हुआ रूम",
    shareMessage: "Designer से बनाया गया आपका रूम प्रीव्यू। कृपया देखकर अपना पसंदीदा option बताएँ।",
    shareFallback: "प्रीव्यू डाउनलोड हो गया। WhatsApp message तैयार है।",
    shareUnavailable: "अभी share नहीं हो पाया। प्रीव्यू डाउनलोड करें।",
    generationError: "प्रीव्यू नहीं बन पाया। कृपया फिर कोशिश करें।",
    invalidImage: "JPG, PNG या WebP फोटो इस्तेमाल करें।",
    imageTooLarge: "फोटो 10 MB से बड़ी है। छोटी फोटो चुनें।",
    imageTooSmall: "फोटो बहुत छोटी है। साफ फोटो चुनें।",
    imageProcessingError: "फोटो तैयार नहीं हो पाई। दूसरी फोटो चुनें।",
    switchToHindi: "हिंदी में देखें",
    switchToEnglish: "English में देखें",
    useDarkMode: "Dark mode चालू करें",
    useLightMode: "Light mode चालू करें",
    enableEasyRead: "थोड़ा बड़ा और गहरा text करें",
    disableEasyRead: "Normal text size करें",
  },
};
