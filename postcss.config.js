import oklab from '@csstools/postcss-oklab-function';
import nested from 'postcss-nested';

// `nested` lets src/styles/nova.css be written as one scoped block (the «Nova» design layer); the other files have no
// nesting, so nothing changes for them. `oklab` emits rgb() fallbacks next to every oklch() so older Telegram WebViews
// still get the palette.
export default {
  plugins: [nested(), oklab({ preserve: true })],
};
