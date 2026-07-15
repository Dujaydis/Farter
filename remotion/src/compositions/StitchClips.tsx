import {z} from 'zod';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  staticFile,
} from 'remotion';
import {Intro} from './Intro';

export const stitchSchema = z.object({
  title: z.string(),
  clipSrc: z.string(),
  introDurationInFrames: z.number().int().min(1),
  clipDurationInFrames: z.number().int().min(1),
  outroDurationInFrames: z.number().int().min(1),
});

/**
 * Stitches three segments back-to-back into one timeline:
 *   [ animated intro ] -> [ your clip ] -> [ outro card ]
 *
 * <Sequence> is how Remotion places things on a timeline: `from` is the start
 * frame, `durationInFrames` is how long it stays on screen.
 *
 * NOTE: the Composition's total durationInFrames in Root.tsx must equal
 * intro + clip + outro (default 60 + 120 + 30 = 210).
 */
export const StitchClips: React.FC<z.infer<typeof stitchSchema>> = ({
  title,
  clipSrc,
  introDurationInFrames,
  clipDurationInFrames,
  outroDurationInFrames,
}) => {
  const clipStart = introDurationInFrames;
  const outroStart = introDurationInFrames + clipDurationInFrames;

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence durationInFrames={introDurationInFrames}>
        <Intro
          title={title}
          subtitle="Now playing…"
          accentColor="#4f46e5"
        />
      </Sequence>

      <Sequence from={clipStart} durationInFrames={clipDurationInFrames}>
        <OffthreadVideo src={staticFile(clipSrc)} />
      </Sequence>

      <Sequence from={outroStart} durationInFrames={outroDurationInFrames}>
        <Intro
          title="Thanks for watching"
          subtitle={title}
          accentColor="#4f46e5"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
