-- LOCAL TESTING ONLY. Run after auth_stub.sql and the migration, with ON_ERROR_STOP.
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', '{"display_name":"User A"}'),
  ('00000000-0000-0000-0000-00000000000b', '{}');

create function public.expect_error(sql text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when others then
    raise notice 'PASS rejected: % (%)', sql, sqlerrm;
    return;
  end;
  raise exception 'FAIL: statement was allowed: %', sql;
end $$;

create function public.expect_rows(sql text, wanted bigint) returns void language plpgsql as $$
declare got bigint;
begin
  execute sql;
  get diagnostics got = row_count;
  if got <> wanted then raise exception 'FAIL: % affected % rows, wanted %', sql, got, wanted; end if;
  raise notice 'PASS % row(s): %', got, sql;
end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select expect_rows($$insert into transactions (type, amount, category, transaction_date) values ('expense', 100, 'Food', '2026-12-01')$$, 1);
select expect_rows($$insert into transactions (type, amount, category, transaction_date) values ('income', 500, 'Salary', '2026-12-01')$$, 1);
select expect_rows($$select * from transactions$$, 2);
select expect_rows($$select * from profiles$$, 1);
select expect_rows($$update transactions set amount = 120 where category = 'Food'$$, 1);
select expect_error($$insert into transactions (type, amount, category, transaction_date) values ('expense', 0, 'Food', '2026-12-01')$$);
select expect_error($$insert into transactions (type, amount, category, transaction_date) values ('expense', 5, 'Salary', '2026-12-01')$$);
select expect_error($$insert into transactions (type, amount, category, transaction_date) values ('other', 5, 'Food', '2026-12-01')$$);
select expect_error($$update transactions set user_id = '00000000-0000-0000-0000-00000000000b'$$);
select expect_error($$select * from ai_requests$$);

select expect_rows($$insert into transactions (type, amount, category, transaction_date, added_by_ai) values ('expense', 7, 'Other', '2026-12-01', true)$$, 1);
select expect_error($$update transactions set added_by_ai = false$$);
select expect_rows($$delete from transactions where added_by_ai$$, 1);

-- User B must not be able to see or touch A's data.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select expect_rows($$select * from transactions$$, 0);
select expect_rows($$update transactions set amount = 1$$, 0);
select expect_rows($$delete from transactions$$, 0);
select expect_rows($$select * from profiles where id = '00000000-0000-0000-0000-00000000000a'$$, 0);
select expect_rows($$update profiles set display_name = 'hacked' where id = '00000000-0000-0000-0000-00000000000a'$$, 0);
select expect_error($$insert into transactions (user_id, type, amount, category, transaction_date) values ('00000000-0000-0000-0000-00000000000a', 'expense', 5, 'Food', '2026-12-01')$$);

-- AI limit: five requests a minute, then refused.
do $$
begin
  for i in 1..5 loop
    if not consume_ai_request() then raise exception 'FAIL: request % refused', i; end if;
  end loop;
  if consume_ai_request() then raise exception 'FAIL: sixth request allowed'; end if;
  raise notice 'PASS AI rate limit';
end $$;

-- Signed-out visitors get nothing.
reset role;
set role anon;
reset request.jwt.claim.sub;
select expect_error($$select * from transactions$$);
select expect_error($$select * from profiles$$);
select expect_error($$select consume_ai_request()$$);

reset role;
select expect_rows($$select * from transactions where user_id = '00000000-0000-0000-0000-00000000000a' and amount in (120, 500)$$, 2);
