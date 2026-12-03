import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(4);
// three.js sahneleri için yazılımsal WebGL (sunucuda GPU yok)
Config.setChromiumOpenGlRenderer('angle');
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
}
