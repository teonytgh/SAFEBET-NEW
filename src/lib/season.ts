/** The season over the Crash look, set by index.html on <html data-season> (iteration 37: halloween, 40: autumn). */
export const season = (): string | undefined => (typeof document === 'undefined' ? undefined : document.documentElement.dataset.season);
export const autumnSeason = () => season() === 'autumn';
export const winterSeason = () => season() === 'winter';
/** The winter window (index.html): the «Зимняя тема» switch shows while it lasts. */
export const winterWindow = () => Date.now() < Date.UTC(2027, 0, 14, 21);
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
