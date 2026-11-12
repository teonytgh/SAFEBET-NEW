-- Admin promo codes that give +N % to a deposit (2026-11-12, the owner: «в промокоде на проценты депозит»).
-- reward_type 'deposit', reward_amount = the percent; the code is typed in the deposit form, the bonus is claimed
-- once per player when the deposit is credited (promo_activations), and only while uses < max_uses.
ALTER TABLE promo_codes DROP CONSTRAINT IF EXISTS promo_codes_reward_type_check;
ALTER TABLE promo_codes ADD CONSTRAINT promo_codes_reward_type_check CHECK (reward_type IN ('coins', 'brainrot', 'case', 'deposit'));
ALTER TABLE star_orders ADD COLUMN IF NOT EXISTS promo_id BIGINT;
ALTER TABLE item_deposits ADD COLUMN IF NOT EXISTS promo_id BIGINT;
