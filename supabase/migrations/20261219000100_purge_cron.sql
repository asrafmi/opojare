-- Jadwal pembersihan data kedaluwarsa tiap jam.
create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'opojare-purge-expired';
select cron.schedule('opojare-purge-expired', '0 * * * *', 'select public.purge_expired()');
