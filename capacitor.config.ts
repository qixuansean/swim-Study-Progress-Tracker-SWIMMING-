import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.swim.coach",
  appName: "SwimCoach",
  webDir: "out",
  server: {
    cleartext: true,
    androidScheme: "http",
    allowNavigation: ["*"]
  }
};

export default config;