-- Çevrem sayfası: her üyenin kişileri ve önemli anları tek satırda durur.
-- data = { people: [...], moments: [...] } (biçim: cevre.js)
create table if not exists takvim_circles (
  user_id     uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  data        jsonb       not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 262144),
  rev         int         not null default 1,   -- iki cihaz birbirinin üstüne yazmasın
  created_at  timestamptz not null default now()
);

-- Her üye yalnızca kendi satırını görür, yazar ve siler
alter table takvim_circles enable row level security;

create policy "kendi satırını okur"     on takvim_circles for select to authenticated using ((select auth.uid()) = user_id);
create policy "kendi satırını ekler"    on takvim_circles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "kendi satırını günceller" on takvim_circles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "kendi satırını siler"    on takvim_circles for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on takvim_circles from anon;
grant select, insert, update, delete on takvim_circles to authenticated;
