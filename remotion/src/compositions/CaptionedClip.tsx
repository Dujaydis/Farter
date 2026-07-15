import {z} from 'zod';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

export const captionedSchema = z.object({
  // File name relative to the /public folder, e.g. "input.mp4".
  src: z.string(),
  caption: z.string(),
  // Trim: skip this many frames from the start of the source video.
  startFrom: z.number().int().min(0),
});

/**
 * Plays one of your own video files and burns a caption / lower-third over it.
 *
 * To use: put your file in remotion/public/ (e.g. public/input.mp4) and set
 * `src` to its name. `startFrom` trims the head of the clip. Adjust the
 * Composition width/height in Root.tsx to match your footage's aspect ratio.
 */
export const CaptionedClip: React.FC<z.infer<typeof captionedSchema>> = ({
  src,
  caption,
  startFrom,
}) => {
  const frame = useCurrentFrame();

  // Slide the caption up as it appears.
  const y = interpolate(frame, [0, 20], [80, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {/* OffthreadVideo is the recommended component for rendering: it's faster
          and more reliable than <Video> during renders. */}
      <OffthreadVideo src={staticFile(src)} startFrom={startFrom} />

      {/* Caption bar anchored near the bottom. */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: 160,
        }}
      >
        <div
          style={{
            transform: `translateY(${y}px)`,
            opacity,
            maxWidth: '85%',
            padding: '20px 32px',
            borderRadius: 16,
            backgroundColor: 'rgba(0,0,0,0.65)',
            color: 'white',
            fontSize: 56,
            fontWeight: 700,
            textAlign: 'center',
            fontFamily: 'Helvetica, Arial, sans-serif',
            lineHeight: 1.2,
          }}
        >
          {caption}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
