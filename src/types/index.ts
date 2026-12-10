export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  loyalty_points?: number;
  created_at?: string;
}

export type CategoryType = 'Namkeen' | 'Bakery';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  type: CategoryType;
  is_active: boolean;
  is_deleted?: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  weight_label: string; // e.g. "100g", "250g", "500g", "1kg"
  price: number;
  discount_price?: number;
  stock: number;
  sku?: string;
  is_available?: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  category_name?: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  ingredients?: string;
  packaging_info?: string;
  is_veg?: boolean;
  shelf_life?: string;
  storage_info?: string;
  fssai_lic_no?: string;
  price: number;
  discount_price?: number;
  stock_quantity: number;
  is_available: boolean;
  is_featured: boolean;
  is_popular: boolean;
  is_new: boolean;
  is_deleted?: boolean;
  image_url: string;
  secondary_images?: string[];
  variants: ProductVariant[];
  seo_title?: string;
  seo_description?: string;
  alt_text?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  id: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface Address {
  id: string;
  user_id?: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
  address_type?: string;
  is_default?: boolean;
}

// 1. ORDER LIFECYCLE STATUSES EXACTLY MATCHING USER SPECIFICATION
export type OrderStatus = 
  | 'ORDER_PLACED' 
  | 'CONFIRMED' 
  | 'PROCESSING' 
  | 'READY_DISPATCHED' 
  | 'DELIVERED' 
  | 'CANCELLED';

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  product_image: string;
  weight_label: string;
  unit_price: number;
  quantity: number;
  total_price: number;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  previous_status?: OrderStatus | null;
  new_status: OrderStatus;
  changed_by: string; // e.g. "Admin (store@vijayrath.com)", "Customer", "System"
  notes?: string;
  timestamp: string;
}

export type PaymentStatus = 'CREATED' | 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'CANCELLED' | 'VERIFIED';
export type PaymentProvider = 'RAZORPAY' | 'CASHFREE' | 'SIMULATED';

export interface PaymentRecord {
  id: string;
  order_id: string;
  order_number: string;
  provider: PaymentProvider;
  mode: 'TEST' | 'LIVE' | 'SIMULATED';
  status: PaymentStatus;
  amount: number;
  currency: string;
  payment_method?: string;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  gateway_qr_id?: string;
  razorpay_signature?: string;
  vpa?: string;
  qr_code_url?: string;
  upi_intent_url?: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  verified_at?: string;
  failure_reason?: string;
  customer_phone?: string;
  customer_email?: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: Address;
  subtotal: number;
  coupon_code?: string;
  discount_amount?: number;
  shipping_fee: number;
  tax_amount: number;
  total_amount: number;
  status: OrderStatus;
  payment_method: string;
  payment_status: PaymentStatus | string;
  payment_attempt_id?: string;
  payment_provider?: PaymentProvider;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  gateway_qr_id?: string;
  qr_code_url?: string;
  upi_intent_url?: string;
  payment_expires_at?: string;
  payment_verified_at?: string;
  reward_points_earned?: number;
  reward_points_redeemed?: number;
  notes?: string;
  created_at: string;
  updated_at?: string;
  items: OrderItem[];
  status_history?: OrderStatusHistory[];
}

export type SupportStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';

export interface SupportTicket {
  id: string;
  user_id?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: SupportStatus;
  admin_response?: string;
  created_at: string;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
}

// 2. INVENTORY HISTORY & LOGS
export interface InventoryLog {
  id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  variant_label?: string;
  change_quantity: number;
  previous_stock: number;
  new_stock: number;
  reason: string; // e.g. "Order Placed", "Order Cancelled", "Admin Manual Adjustment", "Restock"
  changed_by: string;
  timestamp: string;
}

// 3. COUPONS & DISCOUNTS
export type CouponType = 'PERCENTAGE' | 'FIXED';

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  min_order_value: number;
  max_discount_amount?: number;
  expiry_date?: string;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
  is_deleted?: boolean;
  created_at: string;
}

export interface CouponUsage {
  id: string;
  coupon_id: string;
  order_id: string;
  user_id?: string;
  discount_amount: number;
  used_at: string;
}

// 4. DELIVERY & PINCODE MANAGEMENT
export interface DeliveryPincode {
  id: string;
  pincode: string;
  area_name: string;
  city: string;
  state: string;
  delivery_charge: number;
  min_order_free_delivery: number;
  estimated_days: number;
  is_active: boolean;
  created_at: string;
}

// 5. NOTIFICATIONS (STRICTLY NON-ANIMATED)
export interface NotificationItem {
  id: string;
  recipient_type: 'ADMIN' | 'CUSTOMER';
  user_id?: string;
  title: string;
  message: string;
  type: 'ORDER' | 'INVENTORY' | 'SUPPORT' | 'REVIEW' | 'CUSTOMER';
  link?: string;
  is_read: boolean;
  created_at: string;
}

// 6. CUSTOMER REVIEWS & RATINGS
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface ProductReview {
  id: string;
  product_id: string;
  order_id: string;
  user_id: string;
  customer_name: string;
  rating: number; // 1 - 5
  review_text: string;
  status: ReviewStatus;
  is_deleted?: boolean;
  created_at: string;
}

// 7. AUDIT LOGS
export interface AuditLogEntry {
  id: string;
  user_id?: string;
  user_name: string;
  action: string;
  target_entity: 'Product' | 'Order' | 'Coupon' | 'Pincode' | 'Category' | 'Review' | 'Settings' | 'Auth' | 'FAQ';
  target_id?: string;
  previous_value?: any;
  new_value?: any;
  metadata?: any;
  timestamp: string;
}

export type DistanceRoundingMethod = 'EXACT' | 'ROUND_UP' | 'ROUND_DOWN' | 'NEAREST';

export interface CustomerLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  distance_km: number;
  is_eligible: boolean;
  timestamp: string;
  status: 'ELIGIBLE' | 'OUTSIDE_SERVICE_AREA' | 'PERMISSION_REQUIRED' | 'LOCATION_ERROR' | 'POOR_ACCURACY';
  message: string;
}

// 8. BUSINESS SETTINGS & GEOLOCATION PRICING
export interface BusinessSettings {
  shop_name: string;
  shop_tagline: string;
  logo_url: string;
  phone: string;
  email: string;
  address: string;
  business_hours: string;
  customer_care_phone: string;
  customer_care_email: string;
  support_info: string;
  facebook_url: string;
  instagram_url: string;
  whatsapp_number: string;
  fssai_number?: string;
  gst_number?: string;
  meta_title: string;
  meta_description: string;
  // Geolocation & Distance Delivery Settings
  shop_latitude: number;
  shop_longitude: number;
  max_service_radius_km: number;
  free_delivery_radius_km: number;
  min_order_free_delivery: number;
  charge_per_km: number;
  distance_rounding_method: DistanceRoundingMethod;
  min_delivery_charge: number;
  reward_points_earn_rate?: number; // e.g. 1 point per 100 rs
  reward_point_value?: number; // e.g. 1 point = 1 rs
}

// DASHBOARD STATS
export interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalRevenue: number;
  averageOrderValue: number;
}
