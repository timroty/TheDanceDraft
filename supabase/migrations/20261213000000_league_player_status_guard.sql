-- The self-update policy still allows members to edit their own profiles.
create function public.guard_league_player_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') and (
    new.active is distinct from old.active or new.league_id is distinct from old.league_id
  ) then
    if not exists (
      select 1
      from public.league
      where id = old.league_id and commissioner_id = auth.uid()
    ) or (
      new.league_id is distinct from old.league_id and not exists (
        select 1
        from public.league
        where id = new.league_id and commissioner_id = auth.uid()
      )
    ) then
      raise exception 'Only league commissioners can update player status or league membership.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger guard_league_player_status
before update of active, league_id on public.league_player
for each row execute function public.guard_league_player_status();

-- Reject new assignments from a season settings page opened before deactivation.
create policy "Assign active players"
on public.league_season_player
as restrictive for insert to authenticated
with check (
  exists (
    select 1
    from public.league_player as player
    join public.league_season as season on season.league_id = player.league_id
    where player.id = league_season_player.league_player_id
      and season.id = league_season_player.league_season_id
      and player.active
  )
);
