create table public.dgos_radar_devices (
 device text primary key references public.dgos_device_sessions(token_hash) on delete cascade,
 subscription jsonb not null, settings jsonb not null, sent jsonb not null default '{}'
);
create table public.dgos_radar_keys (id boolean primary key check(id), keys jsonb not null);
alter table public.dgos_radar_keys enable row level security;
alter table public.dgos_radar_devices enable row level security;
revoke all on public.dgos_radar_devices,public.dgos_radar_keys from public,anon,authenticated;
grant select,insert,update,delete on public.dgos_radar_devices,public.dgos_radar_keys to service_role;
select vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'dgos_radar_v1');
create function public.dgos_radar_secret() returns text language sql security definer set search_path='' as $$
 select decrypted_secret from vault.decrypted_secrets where name='dgos_radar_v1'
$$;
revoke all on function public.dgos_radar_secret() from public, anon, authenticated;
grant execute on function public.dgos_radar_secret() to service_role;
select cron.schedule('dgos-radar','1-59/5 * * * *',$job$
 select net.http_post(url:='https://jzvnmhfhyvmmbontsoej.supabase.co/functions/v1/dgos-radar',
 headers:=jsonb_build_object('x-radar-cron',public.dgos_radar_secret()),body:='{}'::jsonb,timeout_milliseconds:=35000)
 where exists(select 1 from public.dgos_radar_devices d join public.dgos_device_sessions s on s.token_hash=d.device
 join public.dgos_telegram_config c on c.chat_id=s.chat_id and c.id='primary'
 where s.expires_at>now() and d.settings<>'{}'::jsonb);
$job$);
