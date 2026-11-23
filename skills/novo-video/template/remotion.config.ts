import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");
// WebGL (Three.js) precisa de GL por ANGLE no Windows
Config.setChromiumOpenGlRenderer("angle");
