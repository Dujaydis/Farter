import {Composition} from 'remotion';
import {Intro, introSchema} from './compositions/Intro';
import {CaptionedClip, captionedSchema} from './compositions/CaptionedClip';
import {StitchClips, stitchSchema} from './compositions/StitchClips';
import {TableAd, tableAdSchema} from './compositions/TableAd';

/**
 * Every <Composition> registered here shows up in the Remotion Studio sidebar
 * and can be rendered from the CLI, e.g. `npx remotion render Intro out/intro.mp4`.
 *
 * `durationInFrames` = seconds * fps. All compositions below run at 30fps.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* A branded title card / intro. Pure generated content, renders with no assets. */}
      <Composition
        id="Intro"
        component={Intro}
        durationInFrames={90} // 3s @ 30fps
        fps={30}
        width={1920}
        height={1080}
        schema={introSchema}
        defaultProps={{
          title: 'Farter',
          subtitle: 'Videos, programmatically edited',
          accentColor: '#4f46e5',
        }}
      />

      {/* Burn a caption/lower-third over one of your clips.
          Drop a file at public/input.mp4 and set the width/height to match it. */}
      <Composition
        id="CaptionedClip"
        component={CaptionedClip}
        durationInFrames={150} // 5s @ 30fps
        fps={30}
        width={1080}
        height={1920} // vertical (Reels/TikTok/Shorts)
        schema={captionedSchema}
        defaultProps={{
          src: 'input.mp4',
          caption: 'Add your caption here',
          startFrom: 0,
        }}
      />

      {/* "POV: they're coming in 20 minutes" — foldable table meme ad.
          9:16 vertical, 8s. Renders a storyboard out of the box; drop
          shot1.mp4 / shot2.mp4 / shot3.mp4 into public/ to swap in footage. */}
      <Composition
        id="TableAd"
        component={TableAd}
        durationInFrames={240} // 8s @ 30fps (2s + 2s + 4s)
        fps={30}
        width={1080}
        height={1920}
        schema={tableAdSchema}
        defaultProps={{
          shot1Src: undefined,
          shot2Src: undefined,
          shot3Src: undefined,
          hookText: "POV: they're coming in 20 minutes",
          payoffText: "You've got this.",
          accentColor: '#4f46e5',
        }}
      />

      {/* Stitch an intro + your clip + outro into one video. */}
      <Composition
        id="StitchClips"
        component={StitchClips}
        durationInFrames={210} // 7s @ 30fps (see composition for the math)
        fps={30}
        width={1920}
        height={1080}
        schema={stitchSchema}
        defaultProps={{
          title: 'Farter',
          clipSrc: 'input.mp4',
          introDurationInFrames: 60,
          clipDurationInFrames: 120,
          outroDurationInFrames: 30,
        }}
      />
    </>
  );
};
