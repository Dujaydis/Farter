import {Config} from '@remotion/cli/config';

// Rendering defaults. See https://www.remotion.dev/docs/config
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setConcurrency(null); // auto-detect based on CPU cores
