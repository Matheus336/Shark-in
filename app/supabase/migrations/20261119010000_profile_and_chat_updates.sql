-- Apply this only if 20261119000000_initial_schema.sql was already applied
-- before the profile fields and chat read marker were added.

alter table public.profiles
  add column if not exists role text not null default 'Empreendedor(a)',
  add column if not exists bio text,
  add column if not exists expertise text[] not null default '{}';

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role, bio, expertise)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'Usuário'),
    coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'Empreendedor(a)'),
    nullif(new.raw_user_meta_data ->> 'bio', ''),
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'expertise') = 'array'
        then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'expertise'))
      else '{}'
    end
  );
  return new;
end;
$$;

create or replace function public.mark_conversation_read(target_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_conversation_member(target_conversation_id) then
    raise exception 'Conversation membership is required';
  end if;
  update public.conversation_members
  set last_read_at = now()
  where conversation_id = target_conversation_id and user_id = auth.uid();
  update public.notifications
  set read_at = now()
  where conversation_id = target_conversation_id
    and recipient_id = auth.uid()
    and read_at is null;
end;
$$;

revoke all on function public.mark_conversation_read(uuid) from public;
grant execute on function public.mark_conversation_read(uuid) to authenticated;
