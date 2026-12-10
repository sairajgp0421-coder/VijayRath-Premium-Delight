-- VIJAYRATH PREMIUM DELITE - COMPREHENSIVE PRODUCTION DATABASE SCHEMA (SUPABASE / POSTGRESQL)

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
CREATE TYPE user_role AS ENUM ('CUSTOMER', 'ADMIN');
CREATE TYPE order_status AS ENUM ('ORDER_PLACED', 'CONFIRMED', 'PROCESSING', 'READY_DISPATCHED', 'DELIVERED', 'CANCELLED');
CREATE TYPE support_status AS ENUM ('PENDING', 'IN_PROGRESS', 'RESOLVED');
CREATE TYPE coupon_type AS ENUM ('PERCENTAGE', 'FIXED');
CREATE TYPE review_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN');

-- 3. PROFILES TABLE (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE,
    full_name TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'CUSTOMER',
    loyalty_points INT NOT NULL DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_idx ON public.profiles(phone) WHERE phone IS NOT NULL;

-- 4. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    type TEXT NOT NULL CHECK (type IN ('Namkeen', 'Bakery')),
    is_active BOOLEAN DEFAULT true,
    is_deleted BOOLEAN DEFAULT false,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    sku TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    ingredients TEXT,
    packaging_info TEXT,
    price DECIMAL(10, 2) NOT NULL,
    discount_price DECIMAL(10, 2),
    stock_quantity INT NOT NULL DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    is_popular BOOLEAN DEFAULT false,
    is_new BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    image_url TEXT NOT NULL,
    secondary_images TEXT[] DEFAULT ARRAY[]::TEXT[],
    seo_title TEXT,
    seo_description TEXT,
    alt_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    weight_label TEXT NOT NULL, -- e.g. "100g", "250g", "500g", "1kg"
    price DECIMAL(10, 2) NOT NULL,
    discount_price DECIMAL(10, 2),
    stock INT NOT NULL DEFAULT 100,
    sku TEXT UNIQUE,
    is_available BOOLEAN DEFAULT true
);

-- 7. ADDRESSES TABLE
CREATE TABLE IF NOT EXISTS public.addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address JSONB NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    coupon_code TEXT,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    reward_points_redeemed INT DEFAULT 0,
    reward_points_earned INT DEFAULT 0,
    shipping_fee DECIMAL(10, 2) DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    status order_status NOT NULL DEFAULT 'ORDER_PLACED',
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    payment_status TEXT NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    product_image TEXT NOT NULL,
    weight_label TEXT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL
);

-- 10. ORDER STATUS HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.order_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    previous_status order_status,
    new_status order_status NOT NULL,
    changed_by TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. INVENTORY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    change_quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    reason TEXT NOT NULL, -- e.g. "ORDER_PLACED", "ORDER_CANCELLED", "ADMIN_ADJUSTMENT"
    changed_by TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. COUPONS TABLE
CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    type coupon_type NOT NULL DEFAULT 'PERCENTAGE',
    value DECIMAL(10, 2) NOT NULL,
    min_order_value DECIMAL(10, 2) DEFAULT 0.00,
    max_discount_amount DECIMAL(10, 2),
    expiry_date TIMESTAMP WITH TIME ZONE,
    usage_limit INT DEFAULT 100,
    used_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_deleted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. COUPON USAGE HISTORY
CREATE TABLE IF NOT EXISTS public.coupon_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    coupon_id UUID REFERENCES public.coupons(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 14. DELIVERY PINCODES TABLE
CREATE TABLE IF NOT EXISTS public.delivery_pincodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pincode TEXT NOT NULL UNIQUE,
    area_name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 40.00,
    min_order_free_delivery DECIMAL(10, 2) DEFAULT 500.00,
    estimated_days INT DEFAULT 2,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 15. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_type TEXT NOT NULL CHECK (recipient_type IN ('ADMIN', 'CUSTOMER')),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- e.g. "ORDER", "INVENTORY", "SUPPORT", "REVIEW"
    link TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 16. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    customer_name TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL,
    status review_status NOT NULL DEFAULT 'PENDING',
    is_deleted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 17. CUSTOMER SUPPORT TABLE
CREATE TABLE IF NOT EXISTS public.customer_support (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status support_status NOT NULL DEFAULT 'PENDING',
    admin_response TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 18. FAQS TABLE
CREATE TABLE IF NOT EXISTS public.faqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT NOT NULL DEFAULT 'General',
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 19. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_entity TEXT NOT NULL,
    target_id TEXT,
    previous_value JSONB,
    new_value JSONB,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 20. BUSINESS SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.business_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    shop_name TEXT NOT NULL DEFAULT 'VIJAYRATH PREMIUM DELITE',
    shop_tagline TEXT DEFAULT 'Authentic Indian Namkeen & Bakery Since 1996',
    logo_url TEXT DEFAULT '/logo.png',
    phone TEXT NOT NULL DEFAULT '+91 98765 43210',
    email TEXT NOT NULL DEFAULT 'care@vijayrathfood.com',
    address TEXT NOT NULL DEFAULT '102, Namkeen Bazaar, Near Rajwada, Indore, Madhya Pradesh - 452001',
    business_hours TEXT NOT NULL DEFAULT 'Mon - Sat: 9:00 AM - 9:00 PM',
    customer_care_phone TEXT NOT NULL DEFAULT '+91 98765 43210',
    customer_care_email TEXT NOT NULL DEFAULT 'support@vijayrathfood.com',
    support_info TEXT NOT NULL DEFAULT 'Contact our dedicated support desk for order updates or corporate inquiries.',
    facebook_url TEXT DEFAULT 'https://facebook.com/vijayrathdelite',
    instagram_url TEXT DEFAULT 'https://instagram.com/vijayrathdelite',
    whatsapp_number TEXT DEFAULT '+919876543210',
    meta_title TEXT DEFAULT 'Vijayrath Premium Delite - Namkeen & Bakery',
    meta_description TEXT DEFAULT 'Order fresh Ratlami Sev, Bikaneri Bhujia, Butter Cookies, and Bakery delights online with direct express delivery.',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 21. RLS SECURITY HELPER FUNCTION
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 22. AUTOMATED PROFILE TRIGGER ON AUTH SIGNUP (SUPPORTS EMAIL & PHONE OTP)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_display_name TEXT;
  v_phone TEXT;
BEGIN
  v_phone := COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone');
  v_display_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    CASE 
      WHEN NEW.email IS NOT NULL AND NEW.email != '' THEN split_part(NEW.email, '@', 1)
      WHEN v_phone IS NOT NULL AND v_phone != '' THEN 'Customer ' || RIGHT(v_phone, 4)
      ELSE 'Valued Customer'
    END
  );

  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    v_display_name,
    v_phone,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'CUSTOMER')
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = COALESCE(EXCLUDED.email, profiles.email),
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, profiles.phone);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 23. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_pincodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_support ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

-- 24. COMPREHENSIVE RLS POLICIES

-- PROFILES
CREATE POLICY "Users read own profile or admin" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile or admin" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users insert own profile or admin" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id OR public.is_admin());

-- CATEGORIES
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING ((is_active = true AND is_deleted = false) OR public.is_admin());
CREATE POLICY "Admin manage categories" ON public.categories FOR ALL USING (public.is_admin());

-- PRODUCTS
CREATE POLICY "Public read active products" ON public.products FOR SELECT USING ((is_available = true AND is_deleted = false) OR public.is_admin());
CREATE POLICY "Admin manage products" ON public.products FOR ALL USING (public.is_admin());

-- PRODUCT VARIANTS
CREATE POLICY "Public read variants" ON public.product_variants FOR SELECT USING (is_available = true OR public.is_admin());
CREATE POLICY "Admin manage variants" ON public.product_variants FOR ALL USING (public.is_admin());

-- ADDRESSES
CREATE POLICY "Users manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- ORDERS
CREATE POLICY "Users read own orders or admin" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users insert own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL OR public.is_admin());
CREATE POLICY "Admin update orders" ON public.orders FOR UPDATE USING (public.is_admin());

-- ORDER ITEMS
CREATE POLICY "Users read own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND (orders.user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Users insert order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND (orders.user_id = auth.uid() OR orders.user_id IS NULL OR public.is_admin()))
);

-- ORDER STATUS HISTORY
CREATE POLICY "Users read order status history" ON public.order_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_status_history.order_id AND (orders.user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Admin insert order status history" ON public.order_status_history FOR INSERT WITH CHECK (public.is_admin());

-- INVENTORY LOGS
CREATE POLICY "Admin view inventory logs" ON public.inventory_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin insert inventory logs" ON public.inventory_logs FOR INSERT WITH CHECK (public.is_admin());

-- COUPONS
CREATE POLICY "Public read active coupons" ON public.coupons FOR SELECT USING ((is_active = true AND is_deleted = false) OR public.is_admin());
CREATE POLICY "Admin manage coupons" ON public.coupons FOR ALL USING (public.is_admin());

-- COUPON USAGE
CREATE POLICY "Users read own coupon usage" ON public.coupon_usage FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users record coupon usage" ON public.coupon_usage FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- DELIVERY PINCODES
CREATE POLICY "Public read active pincodes" ON public.delivery_pincodes FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admin manage pincodes" ON public.delivery_pincodes FOR ALL USING (public.is_admin());

-- NOTIFICATIONS
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (
  (recipient_type = 'CUSTOMER' AND user_id = auth.uid()) OR (recipient_type = 'ADMIN' AND public.is_admin())
);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (
  (recipient_type = 'CUSTOMER' AND user_id = auth.uid()) OR (recipient_type = 'ADMIN' AND public.is_admin())
);
CREATE POLICY "System create notifications" ON public.notifications FOR INSERT WITH CHECK (true);

-- REVIEWS
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (
  (status = 'APPROVED' AND is_deleted = false) OR auth.uid() = user_id OR public.is_admin()
);
CREATE POLICY "Users submit reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin moderate reviews" ON public.reviews FOR UPDATE USING (public.is_admin());

-- CUSTOMER SUPPORT
CREATE POLICY "Users read own support tickets" ON public.customer_support FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Public create support ticket" ON public.customer_support FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin manage support tickets" ON public.customer_support FOR UPDATE USING (public.is_admin());

-- FAQS
CREATE POLICY "Public read active faqs" ON public.faqs FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admin manage faqs" ON public.faqs FOR ALL USING (public.is_admin());

-- AUDIT LOGS
CREATE POLICY "Admin view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin create audit logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_admin());

-- BUSINESS SETTINGS
CREATE POLICY "Public read business settings" ON public.business_settings FOR SELECT USING (true);
CREATE POLICY "Admin update business settings" ON public.business_settings FOR UPDATE USING (public.is_admin());

-- 25. CONCURRENCY-SAFE ATOMIC ORDER & INVENTORY DEDUCTION PROCEDURE
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_order_data JSONB,
  p_items JSONB
)
RETURNS JSONB AS $$
DECLARE
  v_order_id UUID;
  v_item JSONB;
  v_product_id UUID;
  v_variant_id UUID;
  v_quantity INT;
  v_current_stock INT;
  v_sku TEXT;
  v_order_number TEXT;
  v_user_id UUID;
  v_points_redeemed INT;
  v_points_earned INT;
  v_user_points INT;
  v_coupon_code TEXT;
  v_coupon_id UUID;
  v_discount DECIMAL(10, 2);
BEGIN
  v_user_id := NULLIF(p_order_data->>'user_id', '')::UUID;
  v_points_redeemed := COALESCE((p_order_data->>'reward_points_redeemed')::INT, 0);
  v_points_earned := COALESCE((p_order_data->>'reward_points_earned')::INT, 0);
  v_coupon_code := NULLIF(TRIM(p_order_data->>'coupon_code'), '');
  v_discount := COALESCE((p_order_data->>'discount_amount')::DECIMAL, 0.00);

  -- 1. Validate Loyalty Points against database if redeemed
  IF v_user_id IS NOT NULL AND v_points_redeemed > 0 THEN
    SELECT loyalty_points INTO v_user_points
    FROM public.profiles
    WHERE id = v_user_id
    FOR UPDATE;

    IF v_user_points IS NULL OR v_user_points < v_points_redeemed THEN
      RAISE EXCEPTION 'Insufficient loyalty points balance. Available: %, Requested: %', COALESCE(v_user_points, 0), v_points_redeemed;
    END IF;
  END IF;

  -- 2. Check stock availability for all items with row-level locks
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_variant_id := NULLIF(v_item->>'variant_id', '')::UUID;
    v_quantity := (v_item->>'quantity')::INT;

    IF v_variant_id IS NOT NULL THEN
      SELECT stock INTO v_current_stock
      FROM public.product_variants
      WHERE id = v_variant_id
      FOR UPDATE;

      IF v_current_stock IS NULL OR v_current_stock < v_quantity THEN
        RAISE EXCEPTION 'Insufficient stock for product % variant % (available: %)', (v_item->>'product_name'), (v_item->>'weight_label'), COALESCE(v_current_stock, 0);
      END IF;
    ELSE
      SELECT stock_quantity INTO v_current_stock
      FROM public.products
      WHERE id = v_product_id
      FOR UPDATE;

      IF v_current_stock IS NULL OR v_current_stock < v_quantity THEN
        RAISE EXCEPTION 'Insufficient stock for product % (available: %)', (v_item->>'product_name'), COALESCE(v_current_stock, 0);
      END IF;
    END IF;
  END LOOP;

  -- 3. Insert Order
  v_order_number := 'VR-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');

  INSERT INTO public.orders (
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    subtotal,
    coupon_code,
    discount_amount,
    reward_points_redeemed,
    reward_points_earned,
    shipping_fee,
    tax_amount,
    total_amount,
    status,
    payment_method,
    payment_status,
    notes
  ) VALUES (
    v_order_number,
    v_user_id,
    p_order_data->>'customer_name',
    p_order_data->>'customer_email',
    p_order_data->>'customer_phone',
    (p_order_data->'shipping_address')::JSONB,
    (p_order_data->>'subtotal')::DECIMAL,
    v_coupon_code,
    v_discount,
    v_points_redeemed,
    v_points_earned,
    COALESCE((p_order_data->>'shipping_fee')::DECIMAL, 0.00),
    COALESCE((p_order_data->>'tax_amount')::DECIMAL, 0.00),
    (p_order_data->>'total_amount')::DECIMAL,
    'ORDER_PLACED',
    COALESCE(p_order_data->>'payment_method', 'Cash on Delivery'),
    COALESCE(p_order_data->>'payment_status', 'PENDING'),
    p_order_data->>'notes'
  )
  RETURNING id INTO v_order_id;

  -- 4. Insert Order Items & Deduct Stock & Record Inventory Logs
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_variant_id := NULLIF(v_item->>'variant_id', '')::UUID;
    v_quantity := (v_item->>'quantity')::INT;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name,
      product_image,
      weight_label,
      unit_price,
      quantity,
      total_price
    ) VALUES (
      v_order_id,
      v_product_id,
      v_variant_id,
      v_item->>'product_name',
      v_item->>'product_image',
      v_item->>'weight_label',
      (v_item->>'unit_price')::DECIMAL,
      v_quantity,
      (v_item->>'total_price')::DECIMAL
    );

    IF v_variant_id IS NOT NULL THEN
      SELECT stock INTO v_current_stock FROM public.product_variants WHERE id = v_variant_id;
      
      UPDATE public.product_variants
      SET stock = stock - v_quantity
      WHERE id = v_variant_id;

      -- Update parent product stock sum
      UPDATE public.products
      SET stock_quantity = (SELECT COALESCE(SUM(stock), 0) FROM public.product_variants WHERE product_id = v_product_id)
      WHERE id = v_product_id;

      INSERT INTO public.inventory_logs (
        product_id, variant_id, change_quantity, previous_stock, new_stock, reason, changed_by
      ) VALUES (
        v_product_id, v_variant_id, -v_quantity, v_current_stock, (v_current_stock - v_quantity),
        'ORDER_PLACED (' || v_order_number || ')', 'System (Customer Checkout)'
      );
    ELSE
      SELECT stock_quantity INTO v_current_stock FROM public.products WHERE id = v_product_id;

      UPDATE public.products
      SET stock_quantity = stock_quantity - v_quantity
      WHERE id = v_product_id;

      INSERT INTO public.inventory_logs (
        product_id, variant_id, change_quantity, previous_stock, new_stock, reason, changed_by
      ) VALUES (
        v_product_id, NULL, -v_quantity, v_current_stock, (v_current_stock - v_quantity),
        'ORDER_PLACED (' || v_order_number || ')', 'System (Customer Checkout)'
      );
    END IF;
  END LOOP;

  -- 5. Deduct/Award Loyalty Points in Profile
  IF v_user_id IS NOT NULL THEN
    UPDATE public.profiles
    SET loyalty_points = loyalty_points - v_points_redeemed + v_points_earned,
        updated_at = NOW()
    WHERE id = v_user_id;
  END IF;

  -- 6. Record Coupon Usage
  IF v_coupon_code IS NOT NULL THEN
    SELECT id INTO v_coupon_id FROM public.coupons WHERE UPPER(code) = UPPER(v_coupon_code);
    IF v_coupon_id IS NOT NULL THEN
      UPDATE public.coupons
      SET used_count = used_count + 1
      WHERE id = v_coupon_id;

      INSERT INTO public.coupon_usage (coupon_id, order_id, user_id, discount_amount)
      VALUES (v_coupon_id, v_order_id, v_user_id, v_discount);
    END IF;
  END IF;

  -- 7. Insert Initial Status History
  INSERT INTO public.order_status_history (
    order_id,
    previous_status,
    new_status,
    changed_by,
    notes
  ) VALUES (
    v_order_id,
    NULL,
    'ORDER_PLACED',
    'Customer (' || (p_order_data->>'customer_name') || ')',
    'Order placed successfully via storefront'
  );

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


