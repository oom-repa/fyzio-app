-- Fiktivní ukázkové poptávky, ať administrace není prázdná. Spouštět ručně: npm run db:seed
INSERT INTO leads (id, created_at, product, status, channel, name, email, phone, problem_description, duration_of_issue, urgency, location_area, preferred_times, assigned_physio, notes, satisfaction, bought_package)
VALUES
  ('00000000-0000-4000-8000-000000000001', now() - interval '9 days', 'sezeni', 'probehlo', 'fb', 'Jana Ukázková', 'jana@example.com', '+420 600 000 001', 'Bolest v bedrech po delším sezení, vystřeluje do levé nohy.', '1–6 měsíců', 'chronicke', 'Praha 5', 'Všední dny po 17:00', 'Mgr. Klára Pohybová', 'Po sezení výrazná úleva, zájem o balíček.', 9, true),
  ('00000000-0000-4000-8000-000000000002', now() - interval '4 days', 'sezeni', 'domluveno', 'ig', 'Petr Testovací', 'petr@example.com', '+420 600 000 002', 'Ztuhlá šíje a bolest hlavy, nemůžu otočit hlavu doleva.', 'Pár dní', 'akutni', 'Praha 4', 'Co nejdřív, i dopoledne', 'Bc. Tomáš Páteřný', 'Termín ve čtvrtek 8:00 u klienta.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000003', now() - interval '1 day', 'balicek', 'nova', 'direct', 'Eva Vzorová', 'eva@example.com', '+420 600 000 003', 'Chci se připravit na půlmaraton, občas mě bolí koleno.', 'Déle než půl roku', 'prevence', 'Praha 6', 'Víkendy', NULL, NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
