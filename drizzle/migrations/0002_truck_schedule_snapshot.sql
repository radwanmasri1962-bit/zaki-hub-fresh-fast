CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

CREATE TABLE public.truck_schedule_snapshots (
  source text PRIMARY KEY,
  html text,
  fetched_at timestamptz,
  attempted_at timestamptz,
  request_id bigint,
  last_status integer,
  last_error text
);
COMMENT ON TABLE public.truck_schedule_snapshots IS 'Last StreetFoodFinder widget page read successfully (html, fetched_at) and the outcome of the latest attempt. Written only by request_truck_schedule() and collect_truck_schedule().';
GRANT ALL ON public.truck_schedule_snapshots TO service_role;
ALTER TABLE public.truck_schedule_snapshots ENABLE ROW LEVEL SECURITY;

INSERT INTO public.truck_schedule_snapshots (source) VALUES ('streetfoodfinder');

-- Starts one read of the widget. The row lock allows one at a time; the 10-minute floor keeps the load on StreetFoodFinder low however often this is called.
CREATE FUNCTION public.request_truck_schedule()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  snap public.truck_schedule_snapshots%ROWTYPE;
  new_id bigint;
BEGIN
  SELECT * INTO snap FROM public.truck_schedule_snapshots WHERE source = 'streetfoodfinder' FOR UPDATE;
  IF snap.attempted_at IS NOT NULL AND snap.attempted_at > now() - interval '10 minutes' THEN
    RETURN jsonb_build_object('started', false, 'pending', snap.request_id IS NOT NULL);
  END IF;
  SELECT net.http_get(
    url := 'https://streetfoodfinder.com/embed/ZakiGrill/calendar/horizontal?d=30',
    headers := jsonb_build_object('User-Agent', 'Mozilla/5.0 (compatible; ZakiGrillWebsite/1.0; +https://eatzakigrill.com)', 'Accept', 'text/html'),
    timeout_milliseconds := 15000
  ) INTO new_id;
  UPDATE public.truck_schedule_snapshots SET attempted_at = now(), request_id = new_id WHERE source = 'streetfoodfinder';
  RETURN jsonb_build_object('started', true, 'pending', true);
END;
$$;

-- Stores the answer to the read started above. Only a page that really is the schedule widget replaces the stored copy.
CREATE FUNCTION public.collect_truck_schedule()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  snap public.truck_schedule_snapshots%ROWTYPE;
  res record;
BEGIN
  SELECT * INTO snap FROM public.truck_schedule_snapshots WHERE source = 'streetfoodfinder' FOR UPDATE;
  IF snap.request_id IS NULL THEN
    RETURN jsonb_build_object('pending', false, 'ok', snap.last_status = 200 AND snap.last_error IS NULL, 'status', snap.last_status, 'fetched_at', snap.fetched_at);
  END IF;

  SELECT r.status_code, r.content, r.timed_out, r.error_msg INTO res FROM net._http_response r WHERE r.id = snap.request_id;
  IF NOT FOUND THEN
    IF snap.attempted_at > now() - interval '2 minutes' THEN
      RETURN jsonb_build_object('pending', true, 'ok', false, 'status', NULL, 'fetched_at', snap.fetched_at);
    END IF;
    UPDATE public.truck_schedule_snapshots SET request_id = NULL, last_status = NULL, last_error = 'No answer was received.' WHERE source = 'streetfoodfinder';
    RETURN jsonb_build_object('pending', false, 'ok', false, 'status', NULL, 'fetched_at', snap.fetched_at);
  END IF;

  IF res.status_code = 200 AND position('calendar-bar-holder' IN res.content) > 0 AND position('class="calendar-location-day"' IN res.content) > 0 THEN
    UPDATE public.truck_schedule_snapshots
      SET html = res.content, fetched_at = snap.attempted_at, request_id = NULL, last_status = 200, last_error = NULL
      WHERE source = 'streetfoodfinder';
    RETURN jsonb_build_object('pending', false, 'ok', true, 'status', 200, 'fetched_at', snap.attempted_at);
  END IF;

  UPDATE public.truck_schedule_snapshots
    SET request_id = NULL, last_status = res.status_code, last_error = left(coalesce(res.error_msg, res.content, 'Unexpected answer.'), 500)
    WHERE source = 'streetfoodfinder';
  RETURN jsonb_build_object('pending', false, 'ok', false, 'status', res.status_code, 'fetched_at', snap.fetched_at);
END;
$$;

REVOKE ALL ON FUNCTION public.request_truck_schedule() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.collect_truck_schedule() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_truck_schedule() TO service_role;
GRANT EXECUTE ON FUNCTION public.collect_truck_schedule() TO service_role;

SELECT public.request_truck_schedule();