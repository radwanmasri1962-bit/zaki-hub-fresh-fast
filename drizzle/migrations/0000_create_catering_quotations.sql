CREATE TABLE public.catering_quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE,
  reference text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending_confirmation',
  customer_name text NOT NULL,
  customer_company text NOT NULL DEFAULT '',
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  event_date date NOT NULL,
  event_time text NOT NULL,
  guests integer NOT NULL,
  service text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  totals jsonb NOT NULL DEFAULT '{}'::jsonb,
  food_subtotal numeric(10,2) NOT NULL,
  estimated_total numeric(10,2) NOT NULL,
  email_status text NOT NULL DEFAULT 'not_sent',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catering_quotations_created_at_idx ON public.catering_quotations (created_at DESC);
GRANT ALL ON public.catering_quotations TO service_role;
ALTER TABLE public.catering_quotations ENABLE ROW LEVEL SECURITY;