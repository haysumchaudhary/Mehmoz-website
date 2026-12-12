import type { Language, OrderStatus } from './types';

export interface Dictionary {
  navHome: string;
  navMenu: string;
  navAbout: string;
  navReviews: string;
  navLocation: string;
  navAdmin: string;
  cartButton: string;
  orderOnlineCta: string;
  installApp: string;
  heroBadge: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  deliveryPromiseTitle: string;
  deliveryPromiseDesc: string;
  orderNow: string;
  exploreMenu: string;
  orderWhatsapp: string;
  browseWhatsappCatalogue: string;
  getDirections: string;
  callNow: string;
  menuHeading: string;
  menuSubheading: string;
  searchPlaceholder: string;
  allCategories: string;
  addToCart: string;
  addedToCart: string;
  unavailable: string;
  preOrderBadge: string;
  emptyCatalogueTitle: string;
  emptyCatalogueBody: string;
  emptyCatalogueOwnerHint: string;
  openAdminUpload: string;
  noSearchMatches: string;
  clearFilters: string;
  standardEyebrow: string;
  standardItalic: string;
  standardHeading: string;
  standardSubheading: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  pillar4Title: string;
  pillar4Desc: string;
  reviewsEyebrow: string;
  reviewsHeading: string;
  reviewsSubheading: string;
  googleMapsRatingLabel: string;
  googleReviewsCountLabel: string;
  rateOnGoogleMaps: string;
  leaveReviewTitle: string;
  reviewNamePlaceholder: string;
  reviewDishPlaceholder: string;
  reviewCommentPlaceholder: string;
  submitReviewBtn: string;
  reviewThanks: string;
  noReviewsYet: string;
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyDesc: string;
  subtotal: string;
  deliveryFee: string;
  deliveryFeePending: string;
  deliveryFeeFree: string;
  estimatedTime: string;
  minutes30: string;
  proceedToCheckout: string;
  removeItem: string;
  checkoutTitle: string;
  fulfilmentLabel: string;
  deliveryOption: string;
  pickupOption: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  deliveryAreaLabel: string;
  selectAreaPlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  preferredTimeLabel: string;
  preferredTimePlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  pendingDisclaimer: string;
  placeOrder: string;
  placingOrder: string;
  locationTitle: string;
  locationAreaNote: string;
  contactTitle: string;
  hoursTitle: string;
  hoursPending: string;
  deliveryAreasTitle: string;
  deliveryAreasPending: string;
  minimumOrderLabel: string;
  footerRights: string;
  orderRefLabel: string;
  orderReceivedTitle: string;
  orderPendingBanner: string;
  sendViaWhatsapp: string;
  backToMenu: string;
  refreshStatus: string;
  statusSteps: Record<OrderStatus, string>;
}

const EN: Dictionary = {
  navHome: 'Home',
  navMenu: 'Menu',
  navAbout: 'Standard',
  navReviews: 'Reviews',
  navLocation: 'Contact',
  navAdmin: 'Admin',
  cartButton: 'Cart',
  orderOnlineCta: 'Order Online',
  installApp: 'Install App',
  heroBadge: 'HOME-STYLE FOOD • LAHORE',
  heroHeadingLine1: 'MAKE EVERYONE',
  heroHeadingLine2: 'HUNGRY.',
  deliveryPromiseTitle: '30-Minute Delivery & Fresh Prep',
  deliveryPromiseDesc:
    'Comforting, homemade-style food prepared to make every meal feel special. Delivered in ~30 minutes or picked up fresh in Lahore.',
  orderNow: 'Order Now',
  exploreMenu: 'Explore Menu',
  orderWhatsapp: 'WhatsApp Order',
  browseWhatsappCatalogue: 'View WhatsApp Catalogue',
  getDirections: 'Get Directions',
  callNow: 'Call',
  menuHeading: 'Fresh Homemade Menu',
  menuSubheading:
    'Browse owner-verified dishes, pick portion options, and order in 30 minutes or less.',
  searchPlaceholder: 'Search dishes, categories, or tags...',
  allCategories: 'All',
  addToCart: 'Order Now',
  addedToCart: 'Added',
  unavailable: 'Unavailable',
  preOrderBadge: 'Pre-Order',
  emptyCatalogueTitle: 'Menu Catalogue Awaiting Owner Upload',
  emptyCatalogueBody:
    'MEHMOZ keeps all menu items and prices 100% owner-verified. While our live web catalogue is being uploaded, browse our official WhatsApp Catalogue or message us directly to place an order.',
  emptyCatalogueOwnerHint: 'Are you the MEHMOZ owner? Upload your CSV menu or add dishes in Admin.',
  openAdminUpload: 'Open Admin Catalogue Upload',
  noSearchMatches: 'No dishes match your search or category filter.',
  clearFilters: 'Clear Filters',
  standardEyebrow: 'WHY GUESTS CHOOSE US',
  standardItalic: 'Clean, Honest, Delicious',
  standardHeading: 'THE MEHMOZ STANDARD',
  standardSubheading:
    'No commercial fillers, no recycled oils, and no exaggerated claims. Just honest home-style taste from our family kitchen.',
  pillar1Title: 'HOME-STYLE FLAVOR',
  pillar1Desc:
    'Recipes curated to feel like they were made in a family kitchen, balancing authentic Lahore taste without heavy grease.',
  pillar2Title: 'CLEAN HYGIENE',
  pillar2Desc:
    'Clean food handling, food-grade sealed packaging, and fresh ingredients sourced daily.',
  pillar3Title: '30-MIN DELIVERY & PICKUP',
  pillar3Desc:
    'Order online or via WhatsApp. Fresh preparation targeting a 30-minute delivery or pickup turnaround.',
  pillar4Title: 'NEIGHBORLY CARE',
  pillar4Desc:
    'Proudly serving neighbors at 130-F1, LDA Avenue One and surrounding Lahore communities with reliable consistency.',
  reviewsEyebrow: 'ONLINE MAP RATING & REVIEWS',
  reviewsHeading: 'LOVED BY LAHORE NEIGHBORS',
  reviewsSubheading:
    'Check our live Google Maps rating at 130-F1 LDA Avenue One and read verified customer feedback.',
  googleMapsRatingLabel: 'Google Maps Rating',
  googleReviewsCountLabel: 'Google Reviews',
  rateOnGoogleMaps: 'Rate Us on Google Maps',
  leaveReviewTitle: 'Share Your MEHMOZ Experience',
  reviewNamePlaceholder: 'Your name',
  reviewDishPlaceholder: 'Favorite dish (optional)',
  reviewCommentPlaceholder: 'How was the taste, hygiene, and 30-min delivery?',
  submitReviewBtn: 'Post Review',
  reviewThanks: 'Thank you! Your review is now live.',
  noReviewsYet:
    'Be the first website customer to leave a review below, or view our Google Maps reviews directly.',
  cartTitle: 'Your Order Cart',
  cartEmptyTitle: 'Your cart is empty',
  cartEmptyDesc: 'Add homemade dishes from the menu to start your takeaway or 30-min delivery order.',
  subtotal: 'Subtotal',
  deliveryFee: 'Delivery Fee',
  deliveryFeePending: 'Confirmed with order',
  deliveryFeeFree: 'Free',
  estimatedTime: 'Estimated Delivery / Prep',
  minutes30: '30 minutes',
  proceedToCheckout: 'Proceed to Checkout',
  removeItem: 'Remove',
  checkoutTitle: 'Complete Your Order',
  fulfilmentLabel: 'Order Type',
  deliveryOption: 'Delivery (~30 min)',
  pickupOption: 'Takeaway / Pickup',
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'e.g. Ayesha Khan',
  phoneLabel: 'Phone / WhatsApp Number',
  phonePlaceholder: 'e.g. 0300 1234567',
  deliveryAreaLabel: 'Delivery Area',
  selectAreaPlaceholder: 'Select area',
  addressLabel: 'Delivery Address',
  addressPlaceholder: 'House / Street / Block / Nearby landmark in Lahore',
  preferredTimeLabel: 'Preferred Time (Optional)',
  preferredTimePlaceholder: 'ASAP (within 30 mins) or specific time',
  notesLabel: 'Order Notes (Optional)',
  notesPlaceholder: 'Spice level, packaging request, gate instructions...',
  pendingDisclaimer:
    'Orders are created as pending until MEHMOZ confirms availability, final total, and preparation time. Please confirm before payment.',
  placeOrder: 'Submit Order Request',
  placingOrder: 'Submitting Order...',
  locationTitle: 'Location & Service Area',
  locationAreaNote:
    'Visit or order directly from 130-F1, LDA Avenue One, Lahore. Tap Get Directions for Google Maps.',
  contactTitle: 'Direct Contact & Ordering Channels',
  hoursTitle: 'Opening Hours',
  hoursPending:
    'Opening hours are awaiting confirmation — contact us on WhatsApp (0301 6128725) for today’s kitchen schedule.',
  deliveryAreasTitle: 'Delivery Coverage & Policies',
  deliveryAreasPending:
    'Serving 130-F1 LDA Avenue One & surrounding Lahore areas. Delivery areas, fees, and minimum order rules can be confirmed via WhatsApp or set in Admin.',
  minimumOrderLabel: 'Minimum Order',
  footerRights: 'MEHMOZ Homemade Food & Takeaway • 130-F1, LDA Avenue One, Lahore.',
  orderRefLabel: 'Order Reference',
  orderReceivedTitle: 'Order Request Received',
  orderPendingBanner:
    'Pending MEHMOZ Confirmation — Your order is NOT accepted yet until our team confirms availability, final price, and dispatch.',
  sendViaWhatsapp: 'Confirm & Send on WhatsApp',
  backToMenu: 'Back to Menu',
  refreshStatus: 'Refresh Status',
  statusSteps: {
    pending: 'Pending Confirmation',
    confirmed: 'Confirmed',
    preparing: 'Preparing Fresh',
    ready: 'Ready',
    out_for_delivery: 'Out for Delivery',
    completed: 'Completed',
    cancelled: 'Cancelled',
  },
};

const UR: Dictionary = {
  navHome: 'ہوم',
  navMenu: 'مینو',
  navAbout: 'معیار',
  navReviews: 'ریویوز',
  navLocation: 'رابطہ',
  navAdmin: 'ایڈمن',
  cartButton: 'کارٹ',
  orderOnlineCta: 'آن لائن آرڈر',
  installApp: 'ایپ انسٹال کریں',
  heroBadge: 'گھر کا بنا تازہ کھانا • لاہور',
  heroHeadingLine1: 'سب کو بھوکا',
  heroHeadingLine2: 'بنا دیں۔',
  deliveryPromiseTitle: '30 منٹ میں ڈیلیوری اور تازہ تیاری',
  deliveryPromiseDesc:
    'گھر کے ذائقے والا صاف ستھرا کھانا جو ہر کھانے کو خاص بنائے۔ لاہور میں ~30 منٹ میں ڈیلیوری یا فوری ٹیک اوے۔',
  orderNow: 'ابھی آرڈر کریں',
  exploreMenu: 'مینو دیکھیں',
  orderWhatsapp: 'واٹس ایپ پر آرڈر',
  browseWhatsappCatalogue: 'واٹس ایپ کیٹلاگ دیکھیں',
  getDirections: 'راستہ دیکھیں',
  callNow: 'کال کریں',
  menuHeading: 'تازہ گھریلو مینو',
  menuSubheading: 'دستیاب کھانے دیکھیں، مقدار منتخب کریں اور 30 منٹ میں آرڈر حاصل کریں۔',
  searchPlaceholder: 'ڈش، کیٹیگری یا ٹیگ تلاش کریں...',
  allCategories: 'تمام',
  addToCart: 'آرڈر کریں',
  addedToCart: 'شامل ہو گیا',
  unavailable: 'دستیاب نہیں',
  preOrderBadge: 'پری آرڈر',
  emptyCatalogueTitle: 'مینو کیٹلاگ اپ لوڈ ہونے کا منتظر ہے',
  emptyCatalogueBody:
    'MEHMOZ میں تمام کھانوں کے نام اور قیمتیں مالک کی تصدیق کے بعد شامل کی جاتی ہیں۔ فی الحال آپ واٹس ایپ کیٹلاگ دیکھ سکتے ہیں یا براہِ راست واٹس ایپ پر آرڈر دے سکتے ہیں۔',
  emptyCatalogueOwnerHint: 'کیا آپ MEHMOZ کے مالک ہیں؟ ایڈمن ڈیش بورڈ میں CSV مینو اپ لوڈ کریں۔',
  openAdminUpload: 'ایڈمن کیٹلاگ اپ لوڈ کھولیں',
  noSearchMatches: 'آپ کی تلاش کے مطابق کوئی ڈش نہیں ملی۔',
  clearFilters: 'فلٹر صاف کریں',
  standardEyebrow: 'مہمان ہمیں کیوں چنتے ہیں',
  standardItalic: 'صاف، خالص، مزیدار',
  standardHeading: 'MEHMOZ کا معیار',
  standardSubheading:
    'کوئی ملاوٹ یا بازاری چکناہٹ نہیں۔ صرف خالص گھر جیسا ذائقہ اور صفائی۔',
  pillar1Title: 'گھریلو ذائقہ',
  pillar1Desc: 'ایسی ترکیبیں جو بالکل گھر کے کچن جیسا مستند لاہوری ذائقہ فراہم کریں۔',
  pillar2Title: 'مکمل صفائی',
  pillar2Desc: 'صاف ستھری تیاری، فوڈ گریڈ سیلڈ پیکنگ اور روزانہ کے تازہ اجزاء۔',
  pillar3Title: '30 منٹ ڈیلیوری و پک اپ',
  pillar3Desc: 'آن لائن یا واٹس ایپ پر آرڈر کریں — تصدیق کے بعد 30 منٹ میں ڈیلیوری یا پک اپ۔',
  pillar4Title: 'پڑوسیوں کی خدمت',
  pillar4Desc: '130-F1، ایل ڈی اے ایونیو ون اور قریبی لاہور علاقوں میں قابلِ اعتماد سروس۔',
  reviewsEyebrow: 'آن لائن میپ ریٹنگ اور ریویوز',
  reviewsHeading: 'لاہور کے صارفین کی پسند',
  reviewsSubheading:
    '130-F1 ایل ڈی اے ایونیو ون پر ہماری گوگل میپس ریٹنگ اور صارفین کی آراء دیکھیں۔',
  googleMapsRatingLabel: 'گوگل میپس ریٹنگ',
  googleReviewsCountLabel: 'گوگل ریویوز',
  rateOnGoogleMaps: 'گوگل میپس پر ریٹنگ دیں',
  leaveReviewTitle: 'اپنا تجربہ شیئر کریں',
  reviewNamePlaceholder: 'آپ کا نام',
  reviewDishPlaceholder: 'پسندیدہ ڈش (اختیاری)',
  reviewCommentPlaceholder: 'کھانے کا ذائقہ، صفائی اور 30 منٹ ڈیلیوری کیسی لگی؟',
  submitReviewBtn: 'ریویو جمع کروائیں',
  reviewThanks: 'شکریہ! آپ کا ریویو شامل ہو گیا ہے۔',
  noReviewsYet: 'ویب سائٹ پر پہلا ریویو لکھیں یا گوگل میپس پر ریویوز دیکھیں۔',
  cartTitle: 'آپ کا آرڈر کارٹ',
  cartEmptyTitle: 'آپ کا کارٹ خالی ہے',
  cartEmptyDesc: 'ٹیک اوے یا 30 منٹ ڈیلیوری آرڈر شروع کرنے کے لیے مینو سے کھانے شامل کریں۔',
  subtotal: 'ذیلی کل',
  deliveryFee: 'ڈیلیوری چارجز',
  deliveryFeePending: 'آرڈر کے ساتھ تصدیق',
  deliveryFeeFree: 'مفت',
  estimatedTime: 'متوقع ڈیلیوری / تیاری',
  minutes30: '30 منٹ',
  proceedToCheckout: 'چیک آؤٹ کریں',
  removeItem: 'ہٹائیں',
  checkoutTitle: 'اپنا آرڈر مکمل کریں',
  fulfilmentLabel: 'آرڈر کی قسم',
  deliveryOption: 'ڈیلیوری (~30 منٹ)',
  pickupOption: 'ٹیک اوے / پک اپ',
  fullNameLabel: 'پورا نام',
  fullNamePlaceholder: 'مثلاً عائشہ خان',
  phoneLabel: 'فون / واٹس ایپ نمبر',
  phonePlaceholder: '0300 1234567',
  deliveryAreaLabel: 'ڈیلیوری علاقہ',
  selectAreaPlaceholder: 'علاقہ منتخب کریں',
  addressLabel: 'ڈیلیوری کا پتہ',
  addressPlaceholder: 'مکان / گلی / بلاک / لاہور میں قریبی نشانی',
  preferredTimeLabel: 'پسندیدہ وقت (اختیاری)',
  preferredTimePlaceholder: 'فوری (30 منٹ میں) یا مخصوص وقت',
  notesLabel: 'آرڈر نوٹس (اختیاری)',
  notesPlaceholder: 'مرچ مصالحہ، پیکنگ یا گیٹ کی ہدایت...',
  pendingDisclaimer:
    'آرڈرز اس وقت تک زیرِ التوا (Pending) رہتے ہیں جب تک MEHMOZ دستیابی، حتمی رقم اور تیاری کے وقت کی تصدیق نہ کر دے۔',
  placeOrder: 'آرڈر درخواست جمع کروائیں',
  placingOrder: 'آرڈر جمع ہو رہا ہے...',
  locationTitle: 'مقام اور سروس کا علاقہ',
  locationAreaNote: '130-F1، ایل ڈی اے ایونیو ون، لاہور سے آرڈر یا پک اپ کریں۔ گوگل میپس کے لیے راستہ دیکھیں دبائیں۔',
  contactTitle: 'براہِ راست رابطہ اور آرڈر چینلز',
  hoursTitle: 'اوقاتِ کار',
  hoursPending: 'اوقاتِ کار کی تصدیق جاری ہے — آج کے اوقات کے لیے واٹس ایپ (0301 6128725) پر رابطہ کریں۔',
  deliveryAreasTitle: 'ڈیلیوری کے علاقے اور پالیسی',
  deliveryAreasPending:
    '130-F1 ایل ڈی اے ایونیو ون اور قریبی لاہور علاقوں میں سروس۔ ڈیلیوری فیس اور کم از کم آرڈر واٹس ایپ یا ایڈمن سے طے ہوتے ہیں۔',
  minimumOrderLabel: 'کم از کم آرڈر',
  footerRights: 'MEHMOZ ہوم میڈ فوڈ اینڈ ٹیک اوے • 130-F1، ایل ڈی اے ایونیو ون، لاہور۔',
  orderRefLabel: 'آرڈر ریفرنس',
  orderReceivedTitle: 'آرڈر درخواست موصول ہو گئی',
  orderPendingBanner:
    'MEHMOZ کی تصدیق کا انتظار ہے — جب تک ٹیم دستیابی اور قیمت کی تصدیق نہ کرے، آرڈر حتمی نہیں ہے۔',
  sendViaWhatsapp: 'واٹس ایپ پر تصدیق و ارسال کریں',
  backToMenu: 'مینو پر واپس جائیں',
  refreshStatus: 'اسٹیٹس تازہ کریں',
  statusSteps: {
    pending: 'تصدیق کا منتظر',
    confirmed: 'تصدیق شدہ',
    preparing: 'تازہ تیاری جاری',
    ready: 'تیار ہے',
    out_for_delivery: 'ڈیلیوری کے لیے روانہ',
    completed: 'مکمل',
    cancelled: 'منسوخ',
  },
};

export function getDictionary(lang: Language): Dictionary {
  return lang === 'ur' ? UR : EN;
}
