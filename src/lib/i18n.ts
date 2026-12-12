import type { Language, OrderStatus } from './types';

export interface Dictionary {
  navMenu: string;
  navLocation: string;
  navAdmin: string;
  cartButton: string;
  installApp: string;
  heroBadge: string;
  deliveryPromiseTitle: string;
  deliveryPromiseDesc: string;
  orderNow: string;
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
  navMenu: 'Menu',
  navLocation: 'Location & Contact',
  navAdmin: 'Admin',
  cartButton: 'Cart',
  installApp: 'Install App',
  heroBadge: 'Homemade Food & Takeaway • Lahore',
  deliveryPromiseTitle: '30-Minute Delivery & Fresh Prep',
  deliveryPromiseDesc:
    'Every order targets a 30-minute preparation and delivery window once confirmed.',
  orderNow: 'Order Now',
  orderWhatsapp: 'WhatsApp Order',
  browseWhatsappCatalogue: 'View WhatsApp Catalogue',
  getDirections: 'Get Directions',
  callNow: 'Call',
  menuHeading: 'Fresh Homemade Menu',
  menuSubheading:
    'Browse available dishes, pick portion options, and send your order directly to our kitchen.',
  searchPlaceholder: 'Search dishes, categories, or tags...',
  allCategories: 'All',
  addToCart: 'Add to Cart',
  addedToCart: 'Added',
  unavailable: 'Unavailable',
  preOrderBadge: 'Pre-Order',
  emptyCatalogueTitle: 'Menu Catalogue Awaiting Owner Upload',
  emptyCatalogueBody:
    'MEHMOZ keeps all menu items and prices 100% owner-verified. While our live web catalogue is being uploaded, you can browse the official WhatsApp Catalogue or message us directly to place an order.',
  emptyCatalogueOwnerHint: 'Are you the MEHMOZ owner? Upload your CSV menu or add dishes in Admin.',
  openAdminUpload: 'Open Admin Catalogue Upload',
  noSearchMatches: 'No dishes match your search or category filter.',
  clearFilters: 'Clear Filters',
  cartTitle: 'Your Order Cart',
  cartEmptyTitle: 'Your cart is empty',
  cartEmptyDesc: 'Add homemade dishes from the menu to start your takeaway or delivery order.',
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
    'Exact street directions are shared upon order confirmation. Tap Get Directions for Google Maps.',
  contactTitle: 'Direct Contact & Ordering Channels',
  hoursTitle: 'Opening Hours',
  hoursPending:
    'Opening hours are awaiting confirmation — contact us on WhatsApp (0301 6128725) for today’s kitchen schedule.',
  deliveryAreasTitle: 'Delivery Coverage & Policies',
  deliveryAreasPending:
    'Serving LDA Avenue One & surrounding Lahore areas. Delivery areas, fees, and minimum order rules can be confirmed via WhatsApp or set in Admin.',
  minimumOrderLabel: 'Minimum Order',
  footerRights: 'MEHMOZ Homemade Food & Takeaway. Fresh, hygienic homemade meals.',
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
  navMenu: 'مینو',
  navLocation: 'مقام اور رابطہ',
  navAdmin: 'ایڈمن',
  cartButton: 'کارٹ',
  installApp: 'ایپ انسٹال کریں',
  heroBadge: 'گھر کا بنا تازہ کھانا اور ٹیک اوے • لاہور',
  deliveryPromiseTitle: '30 منٹ میں ڈیلیوری اور تازہ تیاری',
  deliveryPromiseDesc: 'تصدیق کے بعد ہر آرڈر کے لیے 30 منٹ میں تیاری اور ڈیلیوری کا ہدف۔',
  orderNow: 'ابھی آرڈر کریں',
  orderWhatsapp: 'واٹس ایپ پر آرڈر کریں',
  browseWhatsappCatalogue: 'واٹس ایپ کیٹلاگ دیکھیں',
  getDirections: 'راستہ دیکھیں',
  callNow: 'کال کریں',
  menuHeading: 'تازہ گھریلو مینو',
  menuSubheading: 'دستیاب کھانے دیکھیں، مقدار منتخب کریں اور اپنا آرڈر براہِ راست کچن کو بھیجیں۔',
  searchPlaceholder: 'ڈش، کیٹیگری یا ٹیگ تلاش کریں...',
  allCategories: 'تمام',
  addToCart: 'کارٹ میں شامل کریں',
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
  cartTitle: 'آپ کا آرڈر کارٹ',
  cartEmptyTitle: 'آپ کا کارٹ خالی ہے',
  cartEmptyDesc: 'ٹیک اوے یا ڈیلیوری آرڈر شروع کرنے کے لیے مینو سے کھانے شامل کریں۔',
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
  locationAreaNote: 'مکمل پتہ آرڈر کی تصدیق پر شیئر کیا جاتا ہے۔ گوگل میپس کے لیے راستہ دیکھیں دبائیں۔',
  contactTitle: 'براہِ راست رابطہ اور آرڈر چینلز',
  hoursTitle: 'اوقاتِ کار',
  hoursPending: 'اوقاتِ کار کی تصدیق جاری ہے — آج کے اوقات کے لیے واٹس ایپ (0301 6128725) پر رابطہ کریں۔',
  deliveryAreasTitle: 'ڈیلیوری کے علاقے اور پالیسی',
  deliveryAreasPending:
    'ایل ڈی اے ایونیو ون اور قریبی لاہور علاقوں میں سروس۔ ڈیلیوری فیس اور کم از کم آرڈر واٹس ایپ یا ایڈمن سے طے ہوتے ہیں۔',
  minimumOrderLabel: 'کم از کم آرڈر',
  footerRights: 'MEHMOZ ہوم میڈ فوڈ اینڈ ٹیک اوے۔ تازہ، صاف ستھرا گھریلو کھانا۔',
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
