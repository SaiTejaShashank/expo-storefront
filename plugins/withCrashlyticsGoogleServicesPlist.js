const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * React Native Firebase Crashlytics with SPM looks for
 * ios/GoogleService-Info.plist. Expo copies the file into
 * ios/<ProjectName>/GoogleService-Info.plist instead.
 */
function withCrashlyticsGoogleServicesPlist(config) {
  return withDangerousMod(config, [
    'ios',
    (modConfig) => {
      const googleServicesFile = modConfig.ios?.googleServicesFile;
      if (!googleServicesFile) {
        return modConfig;
      }

      const source = path.resolve(modConfig.modRequest.projectRoot, googleServicesFile);
      if (!fs.existsSync(source)) {
        return modConfig;
      }

      fs.copyFileSync(
        source,
        path.join(modConfig.modRequest.platformProjectRoot, 'GoogleService-Info.plist'),
      );

      return modConfig;
    },
  ]);
}

module.exports = withCrashlyticsGoogleServicesPlist;
