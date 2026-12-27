-- Marks entries created by the AI assistant. Run once, after 0001_init.sql.
alter table public.transactions add column added_by_ai boolean not null default false;
-- Insert only: the mark cannot be changed afterwards.
grant insert (added_by_ai) on public.transactions to authenticated;
