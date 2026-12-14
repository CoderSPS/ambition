create table if not exists public.action_submissions (
    id uuid primary key default gen_random_uuid(),
    submission_type text not null
        check (submission_type in ('donate', 'request', 'website')),
    name text not null
        check (char_length(btrim(name)) between 1 and 160),
    email text
        check (email is null or char_length(email) between 3 and 320),
    contact text
        check (contact is null or char_length(contact) between 1 and 320),
    town text,
    device_count integer
        check (device_count is null or device_count between 1 and 10000),
    notes text
        check (notes is null or char_length(notes) <= 4000),
    receipt_requested boolean not null default false,
    need_description text
        check (need_description is null or char_length(need_description) between 1 and 4000),
    current_website text
        check (current_website is null or char_length(current_website) <= 2048),
    project_goals text
        check (project_goals is null or char_length(project_goals) between 1 and 4000),
    created_at timestamptz not null default now(),
    constraint action_submissions_required_fields check (
        (submission_type = 'donate' and email is not null and device_count is not null and town is not null)
        or (submission_type = 'request' and contact is not null and need_description is not null and town is not null)
        or (submission_type = 'website' and email is not null and project_goals is not null and town is not null)
    ),
    constraint action_submissions_town_length check (
        town is null or char_length(btrim(town)) between 1 and 100
    )
);

alter table public.action_submissions
    add column if not exists town text;

alter table public.action_submissions
    drop constraint if exists action_submissions_required_fields;

alter table public.action_submissions
    drop constraint if exists action_submissions_check;

alter table public.action_submissions
    add constraint action_submissions_required_fields check (
        (submission_type = 'donate' and email is not null and device_count is not null and town is not null)
        or (submission_type = 'request' and contact is not null and need_description is not null and town is not null)
        or (submission_type = 'website' and email is not null and project_goals is not null and town is not null)
    ) not valid;

alter table public.action_submissions
    drop constraint if exists action_submissions_town_length;

alter table public.action_submissions
    add constraint action_submissions_town_length check (
        town is null or char_length(btrim(town)) between 1 and 100
    ) not valid;

alter table public.action_submissions enable row level security;

drop policy if exists "Allow public action submissions"
    on public.action_submissions;

create policy "Allow public action submissions"
    on public.action_submissions
    for insert
    to anon, authenticated
    with check (true);

grant insert on table public.action_submissions to anon, authenticated;
