import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// three.js needs a WebGL context; Chrome's angle backend works on Windows and macOS.
Config.setChromiumOpenGlRenderer('angle');
