-- =========================================================================
-- VIJAYRATH PREMIUM DELITE - PAYMENT RECORDS MIGRATION (SUPABASE / POSTGRESQL)
-- =========================================================================

-- 1. Create Payment Status & Provider ENUMs
DO $$ BEGIN
    CREATE TYPE payment_status_enum AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_provider_enum AS ENUM ('RAZORPAY', 'CASHFREE', 'SIMULATED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id TEXT PRIMARY KEY, -- payment attempt ID (e.g. pay_att_...)
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    order_number TEXT NOT NULL,
    provider payment_provider_enum NOT NULL DEFAULT 'RAZORPAY',
    mode TEXT NOT NULL CHECK (mode IN ('LIVE', 'TEST', 'SIMULATED')),
    status payment_status_enum NOT NULL DEFAULT 'PENDING',
    amount DECIMAL(10, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    gateway_order_id TEXT,
    gateway_payment_id TEXT,
    gateway_qr_id TEXT,
    qr_code_url TEXT,
    upi_intent_url TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    failure_reason TEXT,
    webhook_received_at TIMESTAMP WITH TIME ZONE,
    verified_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Indexes for fast lookup & webhook reconciliation
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_gateway_qr_id ON public.payments(gateway_qr_id);
CREATE INDEX IF NOT EXISTS idx_payments_gateway_payment_id ON public.payments(gateway_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- 4. Extend Orders Table with UPI QR references if not present
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS payment_attempt_id TEXT,
ADD COLUMN IF NOT EXISTS payment_provider TEXT,
ADD COLUMN IF NOT EXISTS gateway_order_id TEXT,
ADD COLUMN IF NOT EXISTS gateway_payment_id TEXT,
ADD COLUMN IF NOT EXISTS gateway_qr_id TEXT,
ADD COLUMN IF NOT EXISTS qr_code_url TEXT,
ADD COLUMN IF NOT EXISTS upi_intent_url TEXT,
ADD COLUMN IF NOT EXISTS payment_expires_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMP WITH TIME ZONE;
