const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;

const config = getDefaultConfig(projectRoot);


// 2. Let Metro know where to resolve packages from
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

config.resolver.extraNodeModules = {
  "~": __dirname + "/src",
};


// 3. Force Metro to resolve `react` and `react-native` from the mobile app's node_modules
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react' || moduleName === 'react-native') {
    return {
      filePath: require.resolve(moduleName, {
        paths: [path.resolve(projectRoot, 'node_modules')],
      }),
      type: 'sourceFile',
    };
  }

  // Default resolution for other modules
  return context.resolveRequest(context, moduleName, platform);
};

// 4. Apply NativeWind configuration
module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});