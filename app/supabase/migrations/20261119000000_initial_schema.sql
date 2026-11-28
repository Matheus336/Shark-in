-- Shark-In initial schema for direct Supabase access from the Expo app.
-- Every exposed table uses RLS; the app must use the publishable key only.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Usuário',
  role text not null default 'Empreendedor(a)',
  bio text,
  expertise text[] not null default '{}',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (length(trim(content)) > 0),
  image_path text,
  image_aspect_ratio numeric(8, 4) check (image_aspect_ratio is null or image_aspect_ratio > 0),
  category text,
  stage text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_created_at_idx on public.posts (created_at desc);
create index posts_author_id_idx on public.posts (author_id);

create table public.post_reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  reaction text not null check (reaction in ('like', 'hype')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, reaction)
);

create table public.saved_posts (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index saved_posts_post_id_idx on public.saved_posts (post_id);

create table public.match_requests (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

create index match_requests_post_id_idx on public.match_requests (post_id);
create index match_requests_requester_id_idx on public.match_requests (requester_id);
create index match_requests_post_status_idx on public.match_requests (post_id, status);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);

create index conversation_members_user_id_idx on public.conversation_members (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  notification_type text not null check (
    notification_type in ('post_like', 'post_hype', 'match_request', 'message')
  ),
  post_id uuid references public.posts (id) on delete cascade,
  match_request_id uuid references public.match_requests (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete cascade,
  message_id uuid references public.messages (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint notifications_reference_check check (
    (notification_type in ('post_like', 'post_hype') and post_id is not null)
    or (notification_type = 'match_request' and match_request_id is not null)
    or (notification_type = 'message' and conversation_id is not null and message_id is not null)
  )
);

create index notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role, bio, expertise, avatar_path)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Usuário'
    ),
    coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'Empreendedor(a)'),
    nullif(new.raw_user_meta_data ->> 'bio', ''),
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'expertise') = 'array'
        then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'expertise'))
      else '{}'
    end,
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_url', ''), nullif(new.raw_user_meta_data ->> 'picture', ''))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.is_conversation_member(target_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversation_members as member
    where member.conversation_id = target_conversation_id
      and member.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_conversation_member(uuid) from public;
grant execute on function public.is_conversation_member(uuid) to authenticated;

create or replace function public.create_conversation(participant_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_conversation_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication is required';
  end if;

  if participant_id is null or participant_id = current_user_id then
    raise exception 'A different conversation participant is required';
  end if;

  if not exists (
    select 1
    from public.match_requests as request
    join public.posts as post on post.id = request.post_id
    where request.status = 'accepted'
      and (
        (request.requester_id = current_user_id and post.author_id = participant_id)
        or (request.requester_id = participant_id and post.author_id = current_user_id)
      )
  ) then
    raise exception 'A conversation requires an accepted match request';
  end if;

  insert into public.conversations (created_by)
  values (current_user_id)
  returning id into new_conversation_id;

  insert into public.conversation_members (conversation_id, user_id)
  values
    (new_conversation_id, current_user_id),
    (new_conversation_id, participant_id);

  return new_conversation_id;
end;
$$;

revoke all on function public.create_conversation(uuid) from public;
grant execute on function public.create_conversation(uuid) to authenticated;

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

create or replace function public.protect_match_request_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
    or new.post_id is distinct from old.post_id
    or new.requester_id is distinct from old.requester_id
    or new.reason is distinct from old.reason
    or new.message is distinct from old.message
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Only the match request status may be changed';
  end if;

  if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
    raise exception 'Only pending match requests can be answered';
  end if;

  new.responded_at = now();
  return new;
end;
$$;

create trigger match_requests_protect_update
before update on public.match_requests
for each row execute function public.protect_match_request_update();

create or replace function public.protect_notification_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
    or new.recipient_id is distinct from old.recipient_id
    or new.actor_id is distinct from old.actor_id
    or new.notification_type is distinct from old.notification_type
    or new.post_id is distinct from old.post_id
    or new.match_request_id is distinct from old.match_request_id
    or new.conversation_id is distinct from old.conversation_id
    or new.message_id is distinct from old.message_id
    or new.created_at is distinct from old.created_at
  then
    raise exception 'Only the notification read state may be changed';
  end if;

  return new;
end;
$$;

create trigger notifications_protect_update
before update on public.notifications
for each row execute function public.protect_notification_update();

create or replace function public.notify_post_reaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, notification_type, post_id)
  select
    post.author_id,
    new.user_id,
    case new.reaction when 'like' then 'post_like' else 'post_hype' end,
    new.post_id
  from public.posts as post
  where post.id = new.post_id
    and post.author_id <> new.user_id;

  return new;
end;
$$;

create trigger post_reactions_notify_author
after insert on public.post_reactions
for each row execute function public.notify_post_reaction();

create or replace function public.notify_match_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (
    recipient_id, actor_id, notification_type, post_id, match_request_id
  )
  select post.author_id, new.requester_id, 'match_request', new.post_id, new.id
  from public.posts as post
  where post.id = new.post_id
    and post.author_id <> new.requester_id;

  return new;
end;
$$;

create trigger match_requests_notify_author
after insert on public.match_requests
for each row execute function public.notify_match_request();

create or replace function public.notify_conversation_members()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (
    recipient_id, actor_id, notification_type, conversation_id, message_id
  )
  select member.user_id, new.sender_id, 'message', new.conversation_id, new.id
  from public.conversation_members as member
  where member.conversation_id = new.conversation_id
    and member.user_id <> new.sender_id;

  return new;
end;
$$;

create trigger messages_notify_members
after insert on public.messages
for each row execute function public.notify_conversation_members();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_reactions enable row level security;
alter table public.saved_posts enable row level security;
alter table public.match_requests enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

grant select on public.profiles, public.posts, public.post_reactions to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.posts to authenticated;
grant insert, delete on public.post_reactions to authenticated;
grant select, insert, delete on public.saved_posts to authenticated;
grant select, insert, update on public.match_requests to authenticated;
grant select on public.conversations, public.conversation_members to authenticated;
grant select, insert on public.messages to authenticated;
grant select, update on public.notifications to authenticated;

create policy profiles_public_read
on public.profiles for select to anon, authenticated
using (true);

create policy profiles_update_self
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy posts_public_read
on public.posts for select to anon, authenticated
using (true);

create policy posts_insert_self
on public.posts for insert to authenticated
with check (author_id = (select auth.uid()));

create policy posts_update_self
on public.posts for update to authenticated
using (author_id = (select auth.uid()))
with check (author_id = (select auth.uid()));

create policy posts_delete_self
on public.posts for delete to authenticated
using (author_id = (select auth.uid()));

create policy post_reactions_public_read
on public.post_reactions for select to anon, authenticated
using (true);

create policy post_reactions_insert_self
on public.post_reactions for insert to authenticated
with check (user_id = (select auth.uid()));

create policy post_reactions_delete_self
on public.post_reactions for delete to authenticated
using (user_id = (select auth.uid()));

create policy saved_posts_manage_self
on public.saved_posts for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy match_requests_read_participants
on public.match_requests for select to authenticated
using (
  requester_id = (select auth.uid())
  or exists (
    select 1 from public.posts as post
    where post.id = match_requests.post_id
      and post.author_id = (select auth.uid())
  )
);

create policy match_requests_insert_self
on public.match_requests for insert to authenticated
with check (
  requester_id = (select auth.uid())
  and exists (
    select 1 from public.posts as post
    where post.id = match_requests.post_id
      and post.author_id <> (select auth.uid())
  )
);

create policy match_requests_answer_for_post_owner
on public.match_requests for update to authenticated
using (
  status = 'pending'
  and exists (
    select 1 from public.posts as post
    where post.id = match_requests.post_id
      and post.author_id = (select auth.uid())
  )
)
with check (
  status in ('accepted', 'declined')
  and exists (
    select 1 from public.posts as post
    where post.id = match_requests.post_id
      and post.author_id = (select auth.uid())
  )
);

create policy conversations_read_members
on public.conversations for select to authenticated
using (public.is_conversation_member(id));

create policy conversation_members_read_members
on public.conversation_members for select to authenticated
using (public.is_conversation_member(conversation_id));

create policy messages_read_members
on public.messages for select to authenticated
using (public.is_conversation_member(conversation_id));

create policy messages_insert_as_member
on public.messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and public.is_conversation_member(conversation_id)
);

create policy notifications_read_recipient
on public.notifications for select to authenticated
using (recipient_id = (select auth.uid()));

create policy notifications_update_read_state
on public.notifications for update to authenticated
using (recipient_id = (select auth.uid()))
with check (recipient_id = (select auth.uid()));

insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = excluded.public;

create policy post_images_public_read
on storage.objects for select to anon, authenticated
using (bucket_id = 'post-images');

create policy post_images_upload_to_own_folder
on storage.objects for insert to authenticated
with check (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy post_images_update_own_files
on storage.objects for update to authenticated
using (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy post_images_delete_own_files
on storage.objects for delete to authenticated
using (
  bucket_id = 'post-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
