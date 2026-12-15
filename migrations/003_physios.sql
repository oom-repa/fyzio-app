-- Fyzioterapeuti (strana nabídky): přihlášky ze stránky /pro-fyzioterapeuty a aktivní terapeuti,
-- které admin přiřazuje k objednávkám (leads.assigned_physio = physios.name).
-- Dřív napevno v lib/products.ts; ukázkoví fyzioterapeuti jsou v seedu (lib/demo-seed.ts).
CREATE TABLE physios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'prihlaska',   -- prihlaska | aktivni | odmitnuto
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  location text NOT NULL,                     -- kde terapeut působí (město / části města)
  capacity_per_week int,                      -- kolik nových klientů týdně zvládne
  payment_preference text NOT NULL,           -- za_klienta | pausal | nevim
  willing_to_pay text,                        -- vlastními slovy: kolik by za klienta / měsíc dal
  note text,
  channel text                                -- kanál z cookie (?ref= / utm_*)
);

CREATE INDEX physios_created_at_idx ON physios (created_at DESC);
