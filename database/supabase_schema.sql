-- =========================================================
-- ListSense SDK - Supabase Database Schema
-- =========================================================
-- This file creates the database tables, indexes, RPC functions,
-- and demo data required by the ListSense SDK project.
--
-- Run this file in the Supabase SQL Editor before running the backend.
-- =========================================================


-- =========================================================
-- Extensions
-- =========================================================

create extension if not exists pgcrypto;


-- =========================================================
-- Tables
-- =========================================================

create table if not exists public.apps (
    id uuid primary key default gen_random_uuid(),
    app_name text not null,
    package_name text not null,
    api_key text not null unique,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);


create table if not exists public.sdk_settings (
    id uuid primary key default gen_random_uuid(),
    app_id uuid not null unique references public.apps(id) on delete cascade,
    high_attention_threshold_ms integer not null default 5000 check (high_attention_threshold_ms > 0),
    skip_threshold_ms integer not null default 1000 check (skip_threshold_ms >= 0),
    min_visible_percentage integer not null default 50 check (min_visible_percentage between 1 and 100),
    visibility_check_delay_ms integer not null default 150 check (visibility_check_delay_ms between 50 and 1000),
    updated_at timestamptz not null default now()
);


create table if not exists public.content_rules (
    id uuid primary key default gen_random_uuid(),
    app_id uuid not null references public.apps(id) on delete cascade,
    word text not null,
    action text not null check (action in ('HIDE', 'WARNING', 'MARK_ONLY')),
    is_active boolean not null default true,
    reason text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);


create table if not exists public.item_events (
    id uuid primary key default gen_random_uuid(),
    app_id uuid not null references public.apps(id) on delete cascade,

    event_id text not null,
    app_package_name text not null,
    anonymous_user_id text not null,
    session_id text not null,
    list_id text not null,
    item_id text not null,

    item_type text,
    position integer check (position is null or position >= 0),

    event_type text not null check (
        event_type in (
            'ITEM_VIEW',
            'SKIPPED',
            'HIGH_ATTENTION',
            'ITEM_ACTION',
            'CONTENT_BLOCKED',
            'CONTENT_WARNING',
            'CONTENT_MARKED'
        )
    ),

    visible_time_ms bigint check (visible_time_ms is null or visible_time_ms >= 0),
    action text,

    has_text boolean,
    matched_word text,
    rule_action text,
    reason text,

    created_at timestamptz not null,
    received_at timestamptz not null default now(),

    unique (app_id, event_id)
);


create table if not exists public.analytics_event_totals (
    app_id uuid not null references public.apps(id) on delete cascade,
    event_type text not null,
    total_count bigint not null default 0,
    updated_at timestamptz not null default now(),

    primary key (app_id, event_type)
);


create table if not exists public.analytics_event_timeseries (
    app_id uuid not null references public.apps(id) on delete cascade,
    event_type text not null,
    bucket_start timestamptz not null,
    total_count bigint not null default 0,
    updated_at timestamptz not null default now(),

    primary key (app_id, event_type, bucket_start)
);


create table if not exists public.analytics_item_stats (
    app_id uuid not null references public.apps(id) on delete cascade,
    list_id text not null,
    item_id text not null,
    item_type text,
    position integer,

    view_count bigint not null default 0,
    skipped_count bigint not null default 0,
    high_attention_count bigint not null default 0,
    action_count bigint not null default 0,

    total_visible_time_ms bigint not null default 0,
    max_visible_time_ms bigint not null default 0,

    last_event_at timestamptz,
    updated_at timestamptz not null default now(),

    primary key (app_id, list_id, item_id)
);


create table if not exists public.analytics_rule_stats (
    app_id uuid not null references public.apps(id) on delete cascade,
    matched_word text not null,
    rule_action text not null,
    match_count bigint not null default 0,
    updated_at timestamptz not null default now(),

    primary key (app_id, matched_word, rule_action)
);


-- =========================================================
-- Indexes
-- =========================================================

create index if not exists idx_apps_api_key
    on public.apps(api_key);


create index if not exists idx_item_events_app_received_at
    on public.item_events(app_id, received_at desc);


create index if not exists idx_item_events_app_created_at
    on public.item_events(app_id, created_at desc);


create index if not exists idx_item_events_app_event_type
    on public.item_events(app_id, event_type);


create index if not exists idx_item_events_app_session
    on public.item_events(app_id, session_id);


create index if not exists idx_content_rules_app_active
    on public.content_rules(app_id, is_active);


create unique index if not exists idx_content_rules_app_word_unique
    on public.content_rules(app_id, lower(word));


create index if not exists idx_analytics_item_stats_high_attention
    on public.analytics_item_stats(app_id, high_attention_count desc);


create index if not exists idx_analytics_item_stats_actions
    on public.analytics_item_stats(app_id, action_count desc);


-- =========================================================
-- Updated-at trigger helper
-- =========================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;


drop trigger if exists trg_sdk_settings_updated_at on public.sdk_settings;

create trigger trg_sdk_settings_updated_at
before update on public.sdk_settings
for each row
execute function public.set_updated_at();


drop trigger if exists trg_content_rules_updated_at on public.content_rules;

create trigger trg_content_rules_updated_at
before update on public.content_rules
for each row
execute function public.set_updated_at();


-- =========================================================
-- RPC: process_events_batch
-- =========================================================
-- The backend calls this function from /events/batch.
-- It inserts raw SDK events and updates analytics summary tables.
-- Duplicate events are ignored using the unique (app_id, event_id) constraint.
-- =========================================================

create or replace function public.process_events_batch(
    p_app_id uuid,
    p_events jsonb
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
    v_event jsonb;
    v_event_id text;
    v_event_type text;
    v_created_at timestamptz;
    v_visible_time_ms bigint;
    v_inserted_count integer := 0;
    v_row_count integer := 0;
begin
    if p_events is null or jsonb_typeof(p_events) <> 'array' then
        return 0;
    end if;

    for v_event in
        select value
        from jsonb_array_elements(p_events)
    loop
        v_event_id := nullif(v_event ->> 'eventId', '');
        v_event_type := nullif(v_event ->> 'eventType', '');

        if v_event_id is null or v_event_type is null then
            continue;
        end if;

        v_created_at :=
            to_timestamp(
                coalesce(
                    nullif(v_event ->> 'createdAtMs', '')::numeric / 1000.0,
                    extract(epoch from now())
                )
            );

        v_visible_time_ms :=
            coalesce(nullif(v_event ->> 'visibleTimeMs', '')::bigint, 0);

        insert into public.item_events (
            app_id,
            event_id,
            app_package_name,
            anonymous_user_id,
            session_id,
            list_id,
            item_id,
            item_type,
            position,
            event_type,
            visible_time_ms,
            action,
            has_text,
            matched_word,
            rule_action,
            reason,
            created_at
        )
        values (
            p_app_id,
            v_event_id,
            coalesce(nullif(v_event ->> 'appPackageName', ''), ''),
            coalesce(nullif(v_event ->> 'anonymousUserId', ''), ''),
            coalesce(nullif(v_event ->> 'sessionId', ''), ''),
            coalesce(nullif(v_event ->> 'listId', ''), ''),
            coalesce(nullif(v_event ->> 'itemId', ''), ''),
            nullif(v_event ->> 'itemType', ''),
            nullif(v_event ->> 'position', '')::integer,
            v_event_type,
            nullif(v_event ->> 'visibleTimeMs', '')::bigint,
            nullif(v_event ->> 'action', ''),
            nullif(v_event ->> 'hasText', '')::boolean,
            nullif(v_event ->> 'matchedWord', ''),
            nullif(v_event ->> 'ruleAction', ''),
            nullif(v_event ->> 'reason', ''),
            v_created_at
        )
        on conflict (app_id, event_id) do nothing;

        get diagnostics v_row_count = row_count;

        if v_row_count = 0 then
            continue;
        end if;

        v_inserted_count := v_inserted_count + 1;

        insert into public.analytics_event_totals (
            app_id,
            event_type,
            total_count,
            updated_at
        )
        values (
            p_app_id,
            v_event_type,
            1,
            now()
        )
        on conflict (app_id, event_type)
        do update set
            total_count = public.analytics_event_totals.total_count + 1,
            updated_at = now();


        insert into public.analytics_event_timeseries (
            app_id,
            event_type,
            bucket_start,
            total_count,
            updated_at
        )
        values (
            p_app_id,
            v_event_type,
            date_trunc('hour', v_created_at),
            1,
            now()
        )
        on conflict (app_id, event_type, bucket_start)
        do update set
            total_count = public.analytics_event_timeseries.total_count + 1,
            updated_at = now();


        if v_event_type in ('ITEM_VIEW', 'SKIPPED', 'HIGH_ATTENTION', 'ITEM_ACTION') then
            insert into public.analytics_item_stats (
                app_id,
                list_id,
                item_id,
                item_type,
                position,
                view_count,
                skipped_count,
                high_attention_count,
                action_count,
                total_visible_time_ms,
                max_visible_time_ms,
                last_event_at,
                updated_at
            )
            values (
                p_app_id,
                coalesce(nullif(v_event ->> 'listId', ''), ''),
                coalesce(nullif(v_event ->> 'itemId', ''), ''),
                nullif(v_event ->> 'itemType', ''),
                nullif(v_event ->> 'position', '')::integer,
                case when v_event_type = 'ITEM_VIEW' then 1 else 0 end,
                case when v_event_type = 'SKIPPED' then 1 else 0 end,
                case when v_event_type = 'HIGH_ATTENTION' then 1 else 0 end,
                case when v_event_type = 'ITEM_ACTION' then 1 else 0 end,
                v_visible_time_ms,
                v_visible_time_ms,
                v_created_at,
                now()
            )
            on conflict (app_id, list_id, item_id)
            do update set
                item_type = coalesce(excluded.item_type, public.analytics_item_stats.item_type),
                position = coalesce(excluded.position, public.analytics_item_stats.position),
                view_count = public.analytics_item_stats.view_count + excluded.view_count,
                skipped_count = public.analytics_item_stats.skipped_count + excluded.skipped_count,
                high_attention_count = public.analytics_item_stats.high_attention_count + excluded.high_attention_count,
                action_count = public.analytics_item_stats.action_count + excluded.action_count,
                total_visible_time_ms = public.analytics_item_stats.total_visible_time_ms + excluded.total_visible_time_ms,
                max_visible_time_ms = greatest(
                    public.analytics_item_stats.max_visible_time_ms,
                    excluded.max_visible_time_ms
                ),
                last_event_at = greatest(
                    coalesce(public.analytics_item_stats.last_event_at, excluded.last_event_at),
                    excluded.last_event_at
                ),
                updated_at = now();
        end if;


        if nullif(v_event ->> 'matchedWord', '') is not null
           and nullif(v_event ->> 'ruleAction', '') is not null then
            insert into public.analytics_rule_stats (
                app_id,
                matched_word,
                rule_action,
                match_count,
                updated_at
            )
            values (
                p_app_id,
                nullif(v_event ->> 'matchedWord', ''),
                nullif(v_event ->> 'ruleAction', ''),
                1,
                now()
            )
            on conflict (app_id, matched_word, rule_action)
            do update set
                match_count = public.analytics_rule_stats.match_count + 1,
                updated_at = now();
        end if;
    end loop;

    return v_inserted_count;
end;
$$;


-- =========================================================
-- RPC: get_dashboard_analytics
-- =========================================================
-- The backend calls this function from /analytics/dashboard.
-- It returns a JSON object that matches the React portal structure.
-- =========================================================

create or replace function public.get_dashboard_analytics(
    p_app_id uuid,
    p_range text default 'today',
    p_action text default 'all',
    p_timezone text default 'Asia/Jerusalem'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_start_time timestamptz;
    v_timezone text := coalesce(nullif(p_timezone, ''), 'Asia/Jerusalem');
begin
    if p_range = 'today' then
        v_start_time := date_trunc('day', now() at time zone v_timezone) at time zone v_timezone;
    elsif p_range = '7d' then
        v_start_time := now() - interval '7 days';
    elsif p_range = '30d' then
        v_start_time := now() - interval '30 days';
    elsif p_range = 'year' then
        v_start_time := date_trunc('year', now() at time zone v_timezone) at time zone v_timezone;
    else
        v_start_time := null;
    end if;

    return (
        with filtered_events as materialized (
            select *
            from public.item_events
            where app_id = p_app_id
              and (v_start_time is null or created_at >= v_start_time)
        ),

        summary_counts as (
            select
                event_type,
                count(*)::bigint as total_count
            from filtered_events
            group by event_type
        ),

        hourly_counts as (
            select
                extract(hour from created_at at time zone v_timezone)::integer as hour_number,
                event_type,
                count(*)::bigint as total_count
            from filtered_events
            group by hour_number, event_type
        ),

        hourly_json as (
            select
                hours.hour_number,
                jsonb_object_agg(
                    hourly_counts.event_type,
                    hourly_counts.total_count
                ) filter (where hourly_counts.event_type is not null) as event_counts
            from generate_series(0, 23) as hours(hour_number)
            left join hourly_counts
                on hourly_counts.hour_number = hours.hour_number
            group by hours.hour_number
        ),

        weekday_counts as (
            select
                extract(dow from created_at at time zone v_timezone)::integer as day_index,
                count(*)::bigint as usage_count
            from filtered_events
            where event_type in ('ITEM_VIEW', 'SKIPPED', 'HIGH_ATTENTION')
            group by day_index
        ),

        top_high_attention as (
            select
                list_id,
                item_id,
                max(item_type) as item_type,
                count(*)::bigint as high_attention_count,
                coalesce(sum(visible_time_ms), 0)::bigint as total_visible_time_ms
            from filtered_events
            where event_type = 'HIGH_ATTENTION'
            group by list_id, item_id
            order by high_attention_count desc, total_visible_time_ms desc
            limit 10
        ),

        action_counts as (
            select
                list_id,
                item_id,
                coalesce(action, 'unknown') as action_name,
                count(*)::bigint as action_count
            from filtered_events
            where event_type = 'ITEM_ACTION'
              and (
                    coalesce(p_action, 'all') = 'all'
                    or lower(coalesce(action, 'unknown')) = lower(p_action)
                  )
            group by list_id, item_id, coalesce(action, 'unknown')
        ),

        top_interacted as (
            select
                list_id,
                item_id,
                sum(action_count)::bigint as total_actions,
                jsonb_object_agg(action_name, action_count) as action_counts
            from action_counts
            group by list_id, item_id
            order by total_actions desc
            limit 10
        ),

        available_actions as (
            select distinct action
            from filtered_events
            where event_type = 'ITEM_ACTION'
              and action is not null
            order by action
        ),

        rule_stats as (
            select
                matched_word,
                rule_action,
                count(*)::bigint as match_count
            from filtered_events
            where matched_word is not null
              and rule_action is not null
            group by matched_word, rule_action
            order by match_count desc
            limit 10
        )

        select jsonb_build_object(
            'summary',
            jsonb_build_object(
                'totalEvents',
                coalesce((select count(*) from filtered_events), 0),
                'eventCounts',
                coalesce(
                    (
                        select jsonb_object_agg(event_type, total_count)
                        from summary_counts
                    ),
                    '{}'::jsonb
                )
            ),

            'eventsByType',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'eventType', event_type,
                            'label', initcap(replace(lower(event_type), '_', ' ')),
                            'totalCount', total_count
                        )
                        order by total_count desc
                    )
                    from summary_counts
                ),
                '[]'::jsonb
            ),

            'hourlyEvents',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'hour', hour_number,
                            'time', lpad(hour_number::text, 2, '0') || ':00',
                            'eventCounts', coalesce(event_counts, '{}'::jsonb)
                        )
                        order by hour_number
                    )
                    from hourly_json
                ),
                '[]'::jsonb
            ),

            'weekdayUsage',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'dayIndex', days.day_index,
                            'day',
                                case days.day_index
                                    when 0 then 'Sunday'
                                    when 1 then 'Monday'
                                    when 2 then 'Tuesday'
                                    when 3 then 'Wednesday'
                                    when 4 then 'Thursday'
                                    when 5 then 'Friday'
                                    when 6 then 'Saturday'
                                end,
                            'usageCount', coalesce(weekday_counts.usage_count, 0)
                        )
                        order by days.day_index
                    )
                    from generate_series(0, 6) as days(day_index)
                    left join weekday_counts
                        on weekday_counts.day_index = days.day_index
                ),
                '[]'::jsonb
            ),

            'topHighAttentionItems',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'listId', list_id,
                            'itemId', item_id,
                            'itemType', item_type,
                            'highAttentionCount', high_attention_count,
                            'totalVisibleTimeMs', total_visible_time_ms
                        )
                    )
                    from top_high_attention
                ),
                '[]'::jsonb
            ),

            'topInteractedItems',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'listId', list_id,
                            'itemId', item_id,
                            'totalActions', total_actions,
                            'actionCounts', action_counts
                        )
                    )
                    from top_interacted
                ),
                '[]'::jsonb
            ),

            'availableActions',
            coalesce(
                (
                    select jsonb_agg(action)
                    from available_actions
                ),
                '[]'::jsonb
            ),

            'ruleStats',
            coalesce(
                (
                    select jsonb_agg(
                        jsonb_build_object(
                            'matchedWord', matched_word,
                            'ruleAction', rule_action,
                            'matchCount', match_count
                        )
                    )
                    from rule_stats
                ),
                '[]'::jsonb
            )
        )
    );
end;
$$;


-- =========================================================
-- Demo data
-- =========================================================
-- The Android demo app and the admin portal can connect using:
-- demo-api-key
-- =========================================================

insert into public.apps (
    app_name,
    package_name,
    api_key,
    is_active
)
values (
    'ListSense Demo App',
    'com.amit.listsense',
    'demo-api-key',
    true
)
on conflict (api_key)
do update set
    app_name = excluded.app_name,
    package_name = excluded.package_name,
    is_active = excluded.is_active;


insert into public.sdk_settings (
    app_id,
    high_attention_threshold_ms,
    skip_threshold_ms,
    min_visible_percentage,
    visibility_check_delay_ms
)
select
    id,
    5000,
    1000,
    50,
    150
from public.apps
where api_key = 'demo-api-key'
on conflict (app_id)
do update set
    high_attention_threshold_ms = excluded.high_attention_threshold_ms,
    skip_threshold_ms = excluded.skip_threshold_ms,
    min_visible_percentage = excluded.min_visible_percentage,
    visibility_check_delay_ms = excluded.visibility_check_delay_ms,
    updated_at = now();


insert into public.content_rules (
    app_id,
    word,
    action,
    is_active,
    reason
)
select
    id,
    'danger',
    'WARNING',
    true,
    'Potentially sensitive content'
from public.apps
where api_key = 'demo-api-key'
on conflict (app_id, lower(word))
do update set
    action = excluded.action,
    is_active = excluded.is_active,
    reason = excluded.reason,
    updated_at = now();


insert into public.content_rules (
    app_id,
    word,
    action,
    is_active,
    reason
)
select
    id,
    'blocked',
    'HIDE',
    true,
    'Content hidden by remote rule'
from public.apps
where api_key = 'demo-api-key'
on conflict (app_id, lower(word))
do update set
    action = excluded.action,
    is_active = excluded.is_active,
    reason = excluded.reason,
    updated_at = now();


insert into public.content_rules (
    app_id,
    word,
    action,
    is_active,
    reason
)
select
    id,
    'sponsored',
    'MARK_ONLY',
    true,
    'Marked for analytics only'
from public.apps
where api_key = 'demo-api-key'
on conflict (app_id, lower(word))
do update set
    action = excluded.action,
    is_active = excluded.is_active,
    reason = excluded.reason,
    updated_at = now();