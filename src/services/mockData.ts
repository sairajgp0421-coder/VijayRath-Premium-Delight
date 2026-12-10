import { Category, Product, Coupon, DeliveryPincode, FAQItem, BusinessSettings } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-sev-gathiya',
    name: 'Sev & Gathiya',
    slug: 'sev-gathiya',
    description: 'Crispy, spicy, and authentic Indian Sev made with pure gram flour and aromatic heirloom spices.',
    image_url: '/images/products/ratlami_sev.jpg',
    type: 'Namkeen',
    is_active: true,
    display_order: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-bhujia-farsan',
    name: 'Bhujia & Farsan',
    slug: 'bhujia-farsan',
    description: 'Traditional crunchy Bhujia and fresh savory farsan mixtures crafted for the royal palate.',
    image_url: '/images/products/bikaneri_bhujia.jpg',
    type: 'Namkeen',
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-royal-mixtures',
    name: 'Royal Mixtures',
    slug: 'royal-mixtures',
    description: 'Premium mixed namkeen featuring roasted cashews, raisins, green peas, and savory crunchy bites.',
    image_url: '/images/products/navratan_mixture.jpg',
    type: 'Namkeen',
    is_active: true,
    display_order: 3,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-cookies-biscuits',
    name: 'Cookies & Biscuits',
    slug: 'cookies-biscuits',
    description: 'Freshly baked pure butter cookies, roasted dry fruit biscuits, and traditional melt-in-mouth nankhatai.',
    image_url: '/images/products/butter_cookies.jpg',
    type: 'Bakery',
    is_active: true,
    display_order: 4,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-cakes-pastries',
    name: 'Cakes & Pastries',
    slug: 'cakes-pastries',
    description: 'Rich, soft tea cakes and artisanal plum cakes packed with candied fruit, raisins, and almonds.',
    image_url: '/images/products/dry_fruit_cake.jpg',
    type: 'Bakery',
    is_active: true,
    display_order: 5,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-bakery-snacks',
    name: 'Bakery Snacks & Puff',
    slug: 'bakery-snacks-puff',
    description: 'Crispy, golden, flaky desi ghee khari and crunchy savory bakery treats.',
    image_url: '/images/products/khari_biscuit.jpg',
    type: 'Bakery',
    is_active: true,
    display_order: 6,
    created_at: new Date().toISOString()
  },
  {
    id: 'cat-combos-hampers',
    name: 'Festive Combos & Hampers',
    slug: 'festive-combos-hampers',
    description: 'Luxurious gift boxes & value-packed namkeen combos crafted for celebrations, weddings, and corporate gifting.',
    image_url: '/images/products/navratan_mixture.jpg',
    type: 'Namkeen',
    is_active: true,
    display_order: 7,
    created_at: new Date().toISOString()
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-indori-zaika-trio',
    category_id: 'cat-combos-hampers',
    category_name: 'Festive Combos & Hampers',
    name: 'Vijayrath Royal Indori Zaika Trio (3-Pack Combo)',
    slug: 'vijayrath-royal-indori-zaika-trio-combo',
    sku: 'VR-CMB-001',
    description: 'The ultimate royal taste package featuring 3 signature Vijayrath favourites: Authentic Ratlami Sev (500g) + Crunchy Bikaneri Bhujia (500g) + Royal Navratan Mixture (500g). Perfect family gift pack.',
    ingredients: 'Gram Flour (Besan), Groundnut Oil, Clove, Black Pepper, Roasted Cashews, Raisins, Hing, Spices.',
    packaging_info: 'Special Festive Gift Box with 3 vacuum-sealed inner pouches.',
    price: 840,
    discount_price: 749,
    stock_quantity: 45,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: true,
    image_url: '/images/products/navratan_mixture.jpg',
    secondary_images: ['/images/products/ratlami_sev.jpg', '/images/products/bikaneri_bhujia.jpg'],
    variants: [
      { id: 'var-combo-trio-1500g', product_id: 'prod-indori-zaika-trio', weight_label: '1.5kg Combo Box (3x500g)', price: 840, discount_price: 749, stock: 45, sku: 'VR-CMB-001-1500', is_available: true }
    ],
    seo_title: 'Indori Zaika Trio Combo Pack | Vijayrath Store',
    seo_description: 'Best festive combo pack containing Ratlami Sev, Bikaneri Bhujia, and Navratan Mixture.',
    alt_text: 'Vijayrath Indori Zaika Trio Combo'
  },
  {
    id: 'prod-festive-shubh-utsav',
    category_id: 'cat-combos-hampers',
    category_name: 'Festive Combos & Hampers',
    name: 'Shubh Utsav Royal Gift Hamper',
    slug: 'shubh-utsav-royal-gift-hamper',
    sku: 'VR-CMB-002',
    description: 'Opulent festive celebration box containing Butter Cookies, Ratlami Sev, Dry Fruit Nankhatai, and Savory Royal Mixture. Ideal for Diwali, Corporate Gifting, and Wedding Souvenirs.',
    ingredients: 'Pure Butter, Flour, Cashews, Almonds, Gram Flour, Aromatic Spices, Desi Ghee.',
    packaging_info: 'Rigid Gold Foil Embossed Gift Box with Velvet Ribbon.',
    price: 1299,
    discount_price: 1149,
    stock_quantity: 30,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: true,
    image_url: '/images/products/butter_cookies.jpg',
    secondary_images: ['/images/products/dry_fruit_cake.jpg', '/images/products/ratlami_sev.jpg'],
    variants: [
      { id: 'var-hamper-reg', product_id: 'prod-festive-shubh-utsav', weight_label: '1.2kg Grand Hamper Box', price: 1299, discount_price: 1149, stock: 30, sku: 'VR-CMB-002-1200', is_available: true }
    ],
    seo_title: 'Shubh Utsav Festive Gift Hamper | Vijayrath Premium Delight',
    seo_description: 'Luxury festive gift hampers for Diwali and corporate celebrations.',
    alt_text: 'Vijayrath Shubh Utsav Gift Hamper'
  },
  {
    id: 'prod-ratlami-sev',
    category_id: 'cat-sev-gathiya',
    category_name: 'Sev & Gathiya',
    name: 'Vijayrath Special Ratlami Sev',
    slug: 'vijayrath-special-ratlami-sev',
    sku: 'VR-NAM-001',
    description: 'Authentic spicy Ratlami Sev prepared using heirloom clove spices and pure chickpea flour since 1996. Rich, crunchy, and freshly prepared in pure edible oil.',
    ingredients: 'Gram Flour (Besan), Edible Vegetable Oil, Clove, Black Pepper, Red Chilli Powder, Asafoetida (Hing), Salt.',
    packaging_info: 'Hygienically sealed 3-layer moisture-proof pouch.',
    price: 280,
    discount_price: 260,
    stock_quantity: 150,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: false,
    image_url: '/images/products/ratlami_sev.jpg',
    secondary_images: ['/images/products/ratlami_sev.jpg'],
    variants: [
      { id: 'var-ratlami-250g', product_id: 'prod-ratlami-sev', weight_label: '250g Pack', price: 140, discount_price: 130, stock: 80, sku: 'VR-NAM-001-250', is_available: true },
      { id: 'var-ratlami-500g', product_id: 'prod-ratlami-sev', weight_label: '500g Pack', price: 280, discount_price: 260, stock: 50, sku: 'VR-NAM-001-500', is_available: true },
      { id: 'var-ratlami-1kg', product_id: 'prod-ratlami-sev', weight_label: '1kg Family Pack', price: 540, discount_price: 500, stock: 20, sku: 'VR-NAM-001-1KG', is_available: true }
    ],
    seo_title: 'Buy Authentic Ratlami Sev Online | Vijayrath Premium Delight',
    seo_description: 'Order authentic Indore Ratlami Sev with clove & spices.',
    alt_text: 'Vijayrath Ratlami Sev'
  },
  {
    id: 'prod-ujjaini-sev',
    category_id: 'cat-sev-gathiya',
    category_name: 'Sev & Gathiya',
    name: 'Indori Ujjaini Sev',
    slug: 'indori-ujjaini-sev',
    sku: 'VR-NAM-002',
    description: 'Medium-spiced, bright golden sev famed for pairing with classic Indori Poha and daily evening chai.',
    ingredients: 'Besan, Vegetable Oil, Ajwain, Black Pepper, Turmeric, Salt.',
    packaging_info: 'Vacuum sealed food-grade pouch.',
    price: 260,
    discount_price: undefined,
    stock_quantity: 120,
    is_available: true,
    is_featured: true,
    is_popular: false,
    is_new: false,
    image_url: '/images/products/ratlami_sev.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-ujjaini-250g', product_id: 'prod-ujjaini-sev', weight_label: '250g Pack', price: 130, stock: 70, sku: 'VR-NAM-002-250', is_available: true },
      { id: 'var-ujjaini-500g', product_id: 'prod-ujjaini-sev', weight_label: '500g Pack', price: 260, stock: 50, sku: 'VR-NAM-002-500', is_available: true }
    ],
    seo_title: 'Indori Ujjaini Sev Online | Vijayrath',
    seo_description: 'Classic golden Ujjaini Sev for tea-time and poha pairing.',
    alt_text: 'Indori Ujjaini Sev'
  },
  {
    id: 'prod-bikaneri-bhujia',
    category_id: 'cat-bhujia-farsan',
    category_name: 'Bhujia & Farsan',
    name: 'Royal Bikaneri Bhujia',
    slug: 'royal-bikaneri-bhujia',
    sku: 'VR-NAM-003',
    description: 'Crisp moth-dal and gram-flour noodle bhujia seasoned with authentic Rajasthani spices.',
    ingredients: 'Moth Bean Flour, Besan, Edible Vegetable Oil, Mixed Spices, Iodized Salt.',
    packaging_info: 'Aroma-lock foil pack.',
    price: 320,
    discount_price: 290,
    stock_quantity: 200,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: false,
    image_url: '/images/products/bikaneri_bhujia.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-bhujia-250g', product_id: 'prod-bikaneri-bhujia', weight_label: '250g Pack', price: 160, discount_price: 150, stock: 110, sku: 'VR-NAM-003-250', is_available: true },
      { id: 'var-bhujia-500g', product_id: 'prod-bikaneri-bhujia', weight_label: '500g Pack', price: 320, discount_price: 290, stock: 90, sku: 'VR-NAM-003-500', is_available: true }
    ],
    seo_title: 'Crunchy Royal Bikaneri Bhujia | Vijayrath',
    seo_description: 'Authentic Rajasthani Bikaneri Bhujia made with fine moth flour.',
    alt_text: 'Bikaneri Bhujia Snack'
  },
  {
    id: 'prod-navratan-mixture',
    category_id: 'cat-royal-mixtures',
    category_name: 'Royal Mixtures',
    name: 'Navratan Shahi Mixture',
    slug: 'navratan-shahi-mixture',
    sku: 'VR-NAM-005',
    description: 'A royal medley of cashews, raisins, fried lentils, melon seeds, sev, and potato sticks tossed in sweet and tangy masala.',
    ingredients: 'Gram Flour, Cashew Nuts, Raisins, Green Peas, Lentils, Potato flakes, Spices, Sugar, Edible Oil.',
    packaging_info: 'Premium resealable zipper pouch.',
    price: 380,
    discount_price: 350,
    stock_quantity: 95,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: false,
    image_url: '/images/products/navratan_mixture.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-navratan-250g', product_id: 'prod-navratan-mixture', weight_label: '250g Pack', price: 195, discount_price: 180, stock: 50, sku: 'VR-NAM-005-250', is_available: true },
      { id: 'var-navratan-500g', product_id: 'prod-navratan-mixture', weight_label: '500g Pack', price: 380, discount_price: 350, stock: 45, sku: 'VR-NAM-005-500', is_available: true }
    ],
    seo_title: 'Navratan Shahi Mixture Namkeen Online | Vijayrath',
    seo_description: 'Rich royal namkeen with premium dry fruits and spicy-tangy balance.',
    alt_text: 'Navratan Shahi Mixture'
  },
  {
    id: 'prod-butter-cookies',
    category_id: 'cat-cookies-biscuits',
    category_name: 'Cookies & Biscuits',
    name: 'Handmade Pure Butter Cookies',
    slug: 'handmade-pure-butter-cookies',
    sku: 'VR-BAK-001',
    description: 'Slow-baked using 100% dairy butter and Madagascar vanilla. Melts softly in your mouth with an irresistible golden crust.',
    ingredients: 'Refined Wheat Flour, Pure Cream Butter, Sugar, Milk Solids, Natural Vanilla Extract.',
    packaging_info: 'Tin container with butter-paper protective cups.',
    price: 340,
    discount_price: 310,
    stock_quantity: 110,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: false,
    image_url: '/images/products/butter_cookies.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-cookies-250g', product_id: 'prod-butter-cookies', weight_label: '250g Tin Box', price: 170, discount_price: 155, stock: 60, sku: 'VR-BAK-001-250', is_available: true },
      { id: 'var-cookies-500g', product_id: 'prod-butter-cookies', weight_label: '500g Tin Box', price: 340, discount_price: 310, stock: 50, sku: 'VR-BAK-001-500', is_available: true }
    ],
    seo_title: 'Pure Butter Cookies Online | Vijayrath Bakery',
    seo_description: 'Authentic bakery butter cookies crafted with fresh dairy butter.',
    alt_text: 'Handmade Butter Cookies'
  },
  {
    id: 'prod-dry-fruit-cake',
    category_id: 'cat-cakes-pastries',
    category_name: 'Cakes & Pastries',
    name: 'Grand Dry Fruit Plum & Butter Cake',
    slug: 'grand-dry-fruit-plum-butter-cake',
    sku: 'VR-BAK-003',
    description: 'Decadent bakery cake loaded with honey-glazed dry fruits, candied orange peel, cashews, and golden sultanas.',
    ingredients: 'Flour, Farm Eggs, Dairy Butter, Glazed Cherries, Cashews, Raisins, Brown Sugar, Cinnamon, Nutmeg.',
    packaging_info: 'Sealed hygienic tray pack.',
    price: 450,
    discount_price: 420,
    stock_quantity: 45,
    is_available: true,
    is_featured: true,
    is_popular: true,
    is_new: false,
    image_url: '/images/products/dry_fruit_cake.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-cake-450g', product_id: 'prod-dry-fruit-cake', weight_label: '450g Loaf', price: 450, discount_price: 420, stock: 45, sku: 'VR-BAK-003-450', is_available: true }
    ],
    seo_title: 'Order Rich Dry Fruit Cake | Vijayrath Bakery Delight',
    seo_description: 'Plum dry fruit sponge cake prepared for tea time celebrations.',
    alt_text: 'Grand Dry Fruit Cake'
  },
  {
    id: 'prod-khari-biscuit',
    category_id: 'cat-bakery-snacks',
    category_name: 'Bakery Snacks & Puff',
    name: 'Flaky Pure Ghee Khari Biscuit',
    slug: 'flaky-pure-ghee-khari-biscuit',
    sku: 'VR-BAK-004',
    description: 'Mille-feuille style flaky puff pastry fingers baked to golden crisp perfection with pure ghee.',
    ingredients: 'Refined Wheat Flour, Pure Ghee, Iodized Salt, Water.',
    packaging_info: 'Crush-proof box packaging.',
    price: 180,
    discount_price: 160,
    stock_quantity: 140,
    is_available: true,
    is_featured: true,
    is_popular: false,
    is_new: false,
    image_url: '/images/products/khari_biscuit.jpg',
    secondary_images: [],
    variants: [
      { id: 'var-khari-250g', product_id: 'prod-khari-biscuit', weight_label: '250g Pack', price: 90, discount_price: 80, stock: 80, sku: 'VR-BAK-004-250', is_available: true },
      { id: 'var-khari-500g', product_id: 'prod-khari-biscuit', weight_label: '500g Pack', price: 180, discount_price: 160, stock: 60, sku: 'VR-BAK-004-500', is_available: true }
    ],
    seo_title: 'Crispy Desi Ghee Khari Biscuit Online | Vijayrath',
    seo_description: 'Flaky teatime khari baked with real butter and ghee.',
    alt_text: 'Crispy Khari Biscuit'
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup-namkeen50',
    code: 'NAMKEEN50',
    type: 'FIXED',
    value: 50,
    min_order_value: 499,
    usage_limit: 500,
    used_count: 42,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'coup-vijayrath10',
    code: 'VIJAYRATH10',
    type: 'PERCENTAGE',
    value: 10,
    min_order_value: 299,
    max_discount_amount: 100,
    usage_limit: 1000,
    used_count: 128,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'coup-festive20',
    code: 'FESTIVE20',
    type: 'PERCENTAGE',
    value: 20,
    min_order_value: 999,
    max_discount_amount: 250,
    usage_limit: 200,
    used_count: 85,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'coup-firstorder',
    code: 'FIRSTORDER',
    type: 'PERCENTAGE',
    value: 15,
    min_order_value: 199,
    max_discount_amount: 75,
    usage_limit: 2000,
    used_count: 310,
    is_active: true,
    created_at: new Date().toISOString()
  }
];

export const INITIAL_PINCODES: DeliveryPincode[] = [
  { id: 'pin-khoraj', pincode: '382421', area_name: 'Khoraj / Shaligram Lakeview / Adalaj (Store Local)', city: 'Gandhinagar', state: 'Gujarat', delivery_charge: 20, min_order_free_delivery: 200, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-vaishnodevi', pincode: '382424', area_name: 'Vaishnodevi Circle / Tragad / Chandkheda (2-3 km)', city: 'Gandhinagar', state: 'Gujarat', delivery_charge: 30, min_order_free_delivery: 250, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-gota', pincode: '380060', area_name: 'Gota / SG Highway North (3-4 km)', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 35, min_order_free_delivery: 300, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-jagatpur', pincode: '380061', area_name: 'Jagatpur / Godrej Garden City (3-4 km)', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 35, min_order_free_delivery: 300, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-gnr-sec', pincode: '382010', area_name: 'Gandhinagar Sectors 1-10', city: 'Gandhinagar', state: 'Gujarat', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-kudasan', pincode: '382016', area_name: 'Kudasan / Infocity / Bhaijipura', city: 'Gandhinagar', state: 'Gujarat', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-thaltej', pincode: '380054', area_name: 'Thaltej / Bodakdev / SG Highway', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-bopal', pincode: '380058', area_name: 'Bopal / South Bopal', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-satellite', pincode: '380015', area_name: 'Satellite / Vastrapur', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'pin-indore-1', pincode: '452001', area_name: 'Indore Central (Legacy Branch)', city: 'Indore', state: 'Madhya Pradesh', delivery_charge: 40, min_order_free_delivery: 350, estimated_days: 2, is_active: true, created_at: new Date().toISOString() }
];

export const INITIAL_FAQS: FAQItem[] = [
  { id: 'faq-1', category: 'Ordering', question: 'How can I place an order for authentic Vijayrath Namkeen & Bakery delights?', answer: 'Simply browse our Namkeen and Bakery collection, select your desired weight pack, add items to your cart, and proceed through checkout.', display_order: 1, is_active: true },
  { id: 'faq-2', category: 'Delivery', question: 'What areas do you deliver to and how fast is delivery?', answer: 'We provide fast doorstep delivery across Khoraj, Gandhinagar, Vaishnodevi Circle, Tragad, Gota, and neighboring SG Highway localities within 2-3 hours.', display_order: 2, is_active: true },
  { id: 'faq-3', category: 'Quality', question: 'What is the shelf life of your Namkeen and Bakery items?', answer: 'Our Namkeen retains authentic crisp freshness for up to 90-120 days in airtight storage. Fresh bakery cookies and tea cakes are best enjoyed within 30 to 45 days.', display_order: 3, is_active: true },
  { id: 'faq-4', category: 'Payment', question: 'What payment methods do you accept?', answer: 'We accept Cash on Delivery (COD) as well as Instant UPI (Google Pay, PhonePe, Paytm), Credit/Debit cards, and Net Banking.', display_order: 4, is_active: true }
];
