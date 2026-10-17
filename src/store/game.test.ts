import { beforeEach, describe, expect, it } from 'vitest';
import { getBrainrot } from '../data/brainrots';
import { currentPromo } from '../lib/promo';
import {
  abandonCrash,
  activatePromo,
  buy,
  deposit,
  finishCrash,
  getGame,
  resetProgress,
  reveal,
  settleRound,
  startCrash,
  topDrop,
  visibleInventory,
} from './game';

function own(id: string) {
  deposit(getBrainrot(id).price);
  expect(buy(id)).toBe(true);
  return getGame().inventory.at(-1)!;
}

beforeEach(() => resetProgress());

describe('game store', () => {
  it('buys only with enough balance', () => {
    expect(buy('capitano-moby')).toBe(false);
    deposit(100);
    expect(buy('capitano-moby')).toBe(true);
    expect(getGame().balance).toBe(0);
  });

  it('applies the promo bonus once per window', () => {
    const promo = currentPromo();
    expect(activatePromo('nope')).toBe('invalid');
    expect(activatePromo(promo.code.toLowerCase())).toBe('ok');
    expect(activatePromo(promo.code)).toBe('active');
    expect(deposit(1000).bonus).toBe(Math.floor((1000 * promo.percent) / 100));
    expect(activatePromo(promo.code)).toBe('used');
    expect(deposit(1000).bonus).toBe(0);
  });

  it('hides round winnings until reveal', () => {
    const stake = own('garama-and-madundung');
    const moby = getBrainrot('capitano-moby');
    expect(settleRound(stake.uid, 'upgrader', { brainrot: moby, coins: 7, value: 107 })).toBe(true);
    expect(visibleInventory(getGame())).toHaveLength(0);
    expect(getGame().balance).toBe(0);
    reveal();
    expect(visibleInventory(getGame()).map((i) => i.brainrotId)).toEqual(['capitano-moby']);
    expect(getGame().balance).toBe(7);
    expect(topDrop(getGame(), Date.now())?.brainrot.id).toBe('capitano-moby');
  });

  it('refuses to settle a stake twice', () => {
    const stake = own('garama-and-madundung');
    expect(settleRound(stake.uid, 'dice', null)).toBe(true);
    expect(settleRound(stake.uid, 'dice', null)).toBe(false);
  });

  it('crash cash-out pays Capitano Moby for Garama at x2', () => {
    const stake = own('garama-and-madundung');
    expect(startCrash(stake.uid, 3.5, null)).toBe(true);
    expect(getGame().inventory).toHaveLength(0);
    const payout = finishCrash(2);
    expect(payout?.brainrot?.id).toBe('capitano-moby');
    expect(getGame().crashHistory[0]).toBe(3.5);
    expect(getGame().activeCrash).toBeNull();
  });

  it('crash before cash-out loses the stake', () => {
    const stake = own('garama-and-madundung');
    startCrash(stake.uid, 1.4, 2);
    expect(finishCrash(null)).toBeNull();
    expect(getGame().inventory).toHaveLength(0);
  });

  it('an abandoned flight resolves by its auto-cashout', () => {
    const win = own('garama-and-madundung');
    startCrash(win.uid, 5, 2);
    abandonCrash();
    expect(getGame().inventory.map((i) => i.brainrotId)).toEqual(['capitano-moby']);

    const lose = own('garama-and-madundung');
    startCrash(lose.uid, 1.5, 2);
    abandonCrash();
    expect(getGame().inventory.map((i) => i.brainrotId)).toEqual(['capitano-moby']);
    expect(getGame().activeCrash).toBeNull();
  });
});
