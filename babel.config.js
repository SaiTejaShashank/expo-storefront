module.exports = function (api) {
  const isDev = api.caller((caller) => {
    if (caller?.isDev) {
      return true;
    }

    const env = process.env.BABEL_ENV ?? process.env.NODE_ENV;
    return env !== 'production';
  });

  api.cache.invalidate(() => String(isDev));

  return {
    presets: ['babel-preset-expo'],
    plugins: isDev ? [] : ['transform-remove-console'],
  };
};
