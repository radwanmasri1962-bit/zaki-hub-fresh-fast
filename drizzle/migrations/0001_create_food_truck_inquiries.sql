CREATE TABLE public.food_truck_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE,
  customer_name text NOT NULL,
  customer_company text NOT NULL DEFAULT '',
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  event_date date NOT NULL,
  event_time text NOT NULL DEFAULT '',
  event_address text NOT NULL DEFAULT '',
  guests text NOT NULL DEFAULT '',
  event_type text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  email_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX food_truck_inquiries_created_at_idx ON public.food_truck_inquiries (created_at DESC);
GRANT ALL ON public.food_truck_inquiries TO service_role;
ALTER TABLE public.food_truck_inquiries ENABLE ROW LEVEL SECURITY;