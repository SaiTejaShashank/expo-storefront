const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

const banReactNativeImage = {
  name: 'react-native',
  importNames: ['Image'],
  message: 'Use the design-system Image atom. Do not import Image from react-native.',
};

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: ['dist/*', 'coverage/*', 'app-example/*'],
  },
  {
    files: [
      'app.config.ts',
      'commitlint.config.js',
      'eslint.config.js',
      'jest.setup.ts',
      'plugins/**/*.js',
    ],
    languageOptions: {
      globals: {
        process: 'readonly',
        module: 'readonly',
        require: 'readonly',
      },
    },
  },
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [banReactNativeImage],
        },
      ],
    },
  },
  {
    files: ['app/**/*.{ts,tsx}', 'src/features/*/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [banReactNativeImage],
          patterns: [
            {
              group: [
                '@/features/*/data',
                '@/features/*/data/*',
                '**/features/*/data',
                '**/features/*/data/*',
              ],
              message:
                'Presentation must not import the data layer. Read and write through a ViewModel.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            banReactNativeImage,
            { name: 'react', message: 'Domain must stay free of React.' },
            { name: 'react-native', message: 'Domain must stay free of React Native.' },
            { name: 'react-redux', message: 'Domain must stay free of Redux.' },
            { name: '@reduxjs/toolkit', message: 'Domain must stay free of Redux.' },
            { name: 'axios', message: 'Domain must stay free of axios.' },
            { name: 'react-native-mmkv', message: 'Domain must stay free of MMKV.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/*/data/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [banReactNativeImage],
          patterns: [
            {
              group: [
                '@/features/*/presentation',
                '@/features/*/presentation/*',
                '**/features/*/presentation',
                '**/features/*/presentation/*',
              ],
              message: 'Data must not import presentation.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/design-system/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [banReactNativeImage],
          patterns: [
            {
              group: [
                '@/features',
                '@/features/*',
                '@/core/store',
                '@/core/store/*',
                '@/core/i18n',
                '@/core/i18n/*',
                'react-i18next',
                'i18next',
              ],
              message:
                'Design system must not import features, store, or i18n. Pass labels in as props. Core imports are limited to images and utils/scale.',
            },
          ],
        },
      ],
    },
  },
]);
