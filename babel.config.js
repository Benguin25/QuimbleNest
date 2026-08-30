module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // The worklets plugin (reanimated v4's babel plugin) MUST be last.
    plugins: ['react-native-worklets/plugin'],
  };
};
