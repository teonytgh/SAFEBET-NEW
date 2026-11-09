-- The owner (2026-11-09): «срочно откати фулл кто активировал промокод ГОТОВИМ ОБНОВЛЕНИЯ» (100 coins, 20 uses).
-- Every activation gives the coins back: own coins only (the code paid own coins), never below zero, and the wagering
-- the code added (× the bonus rate) comes off too. The code is closed (uses = max_uses). Idempotent: each player is
-- rolled back once, recorded in promo_rollbacks.
CREATE TABLE IF NOT EXISTS promo_rollbacks (
  promo_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  taken NUMERIC(16,2) NOT NULL,
  wager_taken NUMERIC(16,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (promo_id, user_id)
);

WITH p AS (
  SELECT id, reward_amount::numeric AS amount FROM promo_codes
  WHERE reward_type = 'coins' AND (code_key = 'готовим обновления' OR lower(regexp_replace(trim(code), '\s+', ' ', 'g')) = 'готовим обновления')
), todo AS (
  SELECT p.id AS promo_id, p.amount, a.user_id,
         least(p.amount, greatest(u.balance - u.demo_balance, 0)) AS take,
         least(u.wager_left, round(p.amount * wager_rate('bonus'), 2)) AS wtake
  FROM p JOIN promo_activations a ON a.promo_id = p.id JOIN users u ON u.id = a.user_id
  WHERE NOT EXISTS (SELECT 1 FROM promo_rollbacks r WHERE r.promo_id = p.id AND r.user_id = a.user_id)
), logged AS (
  INSERT INTO promo_rollbacks (promo_id, user_id, taken, wager_taken)
  SELECT promo_id, user_id, take, wtake FROM todo
  ON CONFLICT DO NOTHING
  RETURNING user_id, taken, wager_taken
)
UPDATE users u SET balance = u.balance - l.taken,
                   wager_left = greatest(u.wager_left - l.wager_taken, 0),
                   wager_total = greatest(u.wager_total - l.wager_taken, 0)
FROM logged l WHERE u.id = l.user_id;

UPDATE promo_codes SET uses = max_uses
WHERE reward_type = 'coins' AND (code_key = 'готовим обновления' OR lower(regexp_replace(trim(code), '\s+', ' ', 'g')) = 'готовим обновления');
