-- Cena získání zákazníka podle kanálu (lib/acquisition.ts): návštěvy úvodní stránky po dnech,
-- ručně zadaný náklad na kanál a hranice, pod kterou se má CAC dostat.
CREATE TABLE channel_visits (
  day date NOT NULL,
  channel text NOT NULL,
  visits int NOT NULL DEFAULT 0,
  PRIMARY KEY (day, channel)
);

CREATE TABLE channel_costs (
  channel text PRIMARY KEY,
  cost int NOT NULL                  -- Kč celkem
);

CREATE TABLE acquisition_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),   -- jediný řádek
  cac_limit int                      -- Kč na proběhlého zákazníka
);
