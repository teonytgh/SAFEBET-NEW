/** The season over the Crash look, set by index.html on <html data-season> (iteration 37: halloween, 40: autumn). */
export const season = (): string | undefined => (typeof document === 'undefined' ? undefined : document.documentElement.dataset.season);
export const autumnSeason = () => season() === 'autumn';
export const winterSeason = () => season() === 'winter';
/** The winter look lasts until 15 January 00:00 MSK; the «Зимняя тема» switch shows while it lasts. */
export const WINTER_LOOK_UNTIL = Date.UTC(2027, 0, 14, 21);
export const winterWindow = () => Date.now() < WINTER_LOOK_UNTIL;
/** Настройки → «Зимняя тема» (device-local, on unless switched off). */
export function winterThemeOn() {
  try {
    return localStorage.getItem('brainrotcrash:winter') !== 'off';
  } catch {
    return true;
  }
}
export function setWinterTheme(on: boolean) {
  try {
    localStorage.setItem('brainrotcrash:winter', on ? 'on' : 'off');
  } catch {
    // Private mode: it lasts this visit only.
  }
  location.reload();
}

/** The draft skin laid over Crash (`<html data-skin="steel">`, src/styles/skin-steel.css), or undefined. */
export const skin = (): string | undefined => (typeof document === 'undefined' ? undefined : document.documentElement.dataset.skin);
export const steelSkin = () => skin() === 'steel';

/** «Снег» (2026-12-11): the snowfall on this device (on unless switched off here); an admin can switch it off for all. */
export const SNOW_EVENT = 'brainrotcrash:snow';
export function snowOnDevice() {
  try {
    return localStorage.getItem('brainrotcrash:snow') !== 'off';
  } catch {
    return true;
  }
}
export function setSnowOnDevice(on: boolean) {
  try {
    localStorage.setItem('brainrotcrash:snow', on ? 'on' : 'off');
  } catch {
    // Private mode: this visit only.
  }
  window.dispatchEvent(new Event(SNOW_EVENT));
}
