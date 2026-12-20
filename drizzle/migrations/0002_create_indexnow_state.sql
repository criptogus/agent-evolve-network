CREATE TABLE public.indexnow_state (
  id text PRIMARY KEY,
  url_signatures jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.indexnow_state TO service_role;
REVOKE ALL ON public.indexnow_state FROM anon, authenticated;

ALTER TABLE public.indexnow_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages IndexNow state"
  ON public.indexnow_state
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);