-- Seed quiz configuration and site-wide live updates. Idempotent.
-- Scholarship records are seeded by scripts/seed-data.mjs.

insert into public.quiz_questions (key, title, subtitle, options, sort_order, is_active, is_core)
values
  ('courseLevel', 'What are you studying?', 'Your current or intended course level.',
   $$[
     {"value":"Class 1-5","label":"Class 1 to 5","hint":"Primary school"},
     {"value":"Class 6-8","label":"Class 6 to 8","hint":"Middle school"},
     {"value":"Class 9-10","label":"Class 9 to 10","hint":"Secondary school / matriculation"},
     {"value":"Class 11-12","label":"Class 11 to 12","hint":"Senior secondary / higher secondary"},
     {"value":"UG","label":"Undergraduate (UG)","hint":"BA, BSc, BCom, BTech, MBBS and other bachelor programmes"},
     {"value":"PG","label":"Postgraduate (PG)","hint":"MA, MSc, MCom, MTech, MBA and other master programmes"}
   ]$$::jsonb, 1, true, true),

  ('category', 'Which category do you belong to?', 'Used to shortlist schemes and show the correct document checklist.',
   $$[
     {"value":"General","label":"General / Unreserved"},
     {"value":"OBC","label":"OBC"},
     {"value":"SC","label":"SC"},
     {"value":"ST","label":"ST"},
     {"value":"EWS","label":"EWS"},
     {"value":"Minority","label":"Minority community"}
   ]$$::jsonb, 2, true, true),

  ('income', 'What is your family annual income?', 'Approximate figures are fine. You can also type an exact amount.',
   $$[
     {"value":"below-1","label":"Below Rs 1 lakh"},
     {"value":"below-2.5","label":"Below Rs 2.5 lakh"},
     {"value":"2.5-4.5","label":"Rs 2.5 - 4.5 lakh"},
     {"value":"4.5-8","label":"Rs 4.5 - 8 lakh"},
     {"value":"above-8","label":"Above Rs 8 lakh"},
     {"value":"custom","label":"Type it yourself","isCustom":true}
   ]$$::jsonb, 3, true, true),

  ('state', 'Which state are you domiciled in?', 'State schemes depend on your domicile, not your college location.',
   $$[
     {"value":"All India","label":"All India"},
     {"value":"Andhra Pradesh","label":"Andhra Pradesh"},
     {"value":"Arunachal Pradesh","label":"Arunachal Pradesh"},
     {"value":"Assam","label":"Assam"},
     {"value":"Bihar","label":"Bihar"},
     {"value":"Chhattisgarh","label":"Chhattisgarh"},
     {"value":"Delhi","label":"Delhi"},
     {"value":"Goa","label":"Goa"},
     {"value":"Gujarat","label":"Gujarat"},
     {"value":"Haryana","label":"Haryana"},
     {"value":"Himachal Pradesh","label":"Himachal Pradesh"},
     {"value":"Jharkhand","label":"Jharkhand"},
     {"value":"Karnataka","label":"Karnataka"},
     {"value":"Kerala","label":"Kerala"},
     {"value":"Madhya Pradesh","label":"Madhya Pradesh"},
     {"value":"Maharashtra","label":"Maharashtra"},
     {"value":"Manipur","label":"Manipur"},
     {"value":"Meghalaya","label":"Meghalaya"},
     {"value":"Mizoram","label":"Mizoram"},
     {"value":"Nagaland","label":"Nagaland"},
     {"value":"Odisha","label":"Odisha"},
     {"value":"Punjab","label":"Punjab"},
     {"value":"Rajasthan","label":"Rajasthan"},
     {"value":"Sikkim","label":"Sikkim"},
     {"value":"Tamil Nadu","label":"Tamil Nadu"},
     {"value":"Telangana","label":"Telangana"},
     {"value":"Tripura","label":"Tripura"},
     {"value":"Uttar Pradesh","label":"Uttar Pradesh"},
     {"value":"Uttarakhand","label":"Uttarakhand"},
     {"value":"West Bengal","label":"West Bengal"},
     {"value":"Jammu and Kashmir","label":"Jammu and Kashmir"},
     {"value":"Ladakh","label":"Ladakh"},
     {"value":"Chandigarh","label":"Chandigarh"},
     {"value":"Puducherry","label":"Puducherry"},
     {"value":"Andaman and Nicobar","label":"Andaman and Nicobar"},
     {"value":"Dadra and Nagar Haveli and Daman and Diu","label":"Dadra and Nagar Haveli and Daman and Diu"},
     {"value":"Other","label":"Other"}
   ]$$::jsonb, 4, true, true),

  ('marks', 'What were your marks in the last qualifying exam?', 'Class 12 for UG, graduation for PG, previous class for school students.',
   $$[
     {"value":"80-plus","label":"80% or above"},
     {"value":"60-80","label":"60% - 80%"},
     {"value":"40-60","label":"40% - 60%"},
     {"value":"below-40","label":"Below 40%"}
   ]$$::jsonb, 5, true, true)
on conflict (key) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  options = excluded.options,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  updated_at = now();

insert into public.live_updates (title, description, status, link, is_active)
values
  ('National Scholarship Portal 2026-27 is open', 'The NSP is open from 1 June 2026 for fresh and renewal applications. Students may apply for one merit-based scheme and one or more welfare-based schemes.', 'info', 'https://scholarships.gov.in/', true),
  ('Aadhaar bank seeding remains a top rejection reason', 'Several state portals are reporting payment failures where the student bank account is not seeded with Aadhaar. Verify seeding before the institute verification deadline.', 'warning', 'https://scholarships.gov.in/', true)
on conflict (title) do update set
  description = excluded.description,
  status = excluded.status,
  link = excluded.link,
  is_active = excluded.is_active,
  updated_at = now();
