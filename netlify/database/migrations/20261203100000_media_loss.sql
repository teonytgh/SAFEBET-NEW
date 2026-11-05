-- 2026-11-05: the media piggy bank's share of friends' losses (server/mediaCoins.ts#payMediaLossShare) — paid once per
-- partner per MSK day. Applied by the Worker — safe to run twice.
CREATE UNIQUE INDEX IF NOT EXISTS media_coin_log_loss ON media_coin_log (user_id, ref) WHERE reason = 'loss';
