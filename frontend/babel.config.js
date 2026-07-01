module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo (SDK 54) automatically enables the Reanimated /
    // react-native-worklets Babel plugin, so no manual plugin entry is needed.
    presets: ['babel-preset-expo'],
  };
};
