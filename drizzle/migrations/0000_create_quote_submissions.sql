CREATE TABLE public.quote_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  device_type text NOT NULL,
  issue text NOT NULL,
  region text NOT NULL,
  currency text NOT NULL
);

CREATE INDEX quote_submissions_created_at_idx ON public.quote_submissions (created_at DESC);

GRANT ALL ON public.quote_submissions TO service_role;

ALTER TABLE public.quote_submissions ENABLE ROW LEVEL SECURITY;