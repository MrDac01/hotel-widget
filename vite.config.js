import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import monkey from 'vite-plugin-monkey';

export default defineConfig(({ mode }) => {
  const isMonkeyMode = mode === 'monkey';

  return {
    plugins: [
      vue(),
      isMonkeyMode
        ? monkey({
            entry: 'src/widgets/coralHotel/entry/monkeyEntry.js',
            userscript: {
              match: ['https://www.coral.ru/monkey*'],
            },
          })
        : null,
    ].filter(Boolean),
  };
});