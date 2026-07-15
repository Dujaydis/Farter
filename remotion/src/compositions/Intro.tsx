import {z} from 'zod';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const introSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  accentColor: z.string(),
});

/**
 * A fully generated animated title card — no video/image assets required, so
 * this one renders out of the box. Good starting point for intros/outros.
 */
export const Intro: React.FC<z.infer<typeof introSchema>> = ({
  title,
  subtitle,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Spring-driven entrance for the title.
  const enter = spring({frame, fps, config: {damping: 200}});
  const scale = interpolate(enter, [0, 1], [0.8, 1]);
  const titleOpacity = interpolate(enter, [0, 1], [0, 1]);

  // Subtitle fades in slightly later.
  const subtitleOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0b0b12',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Helvetica, Arial, sans-serif',
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity: titleOpacity,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 140,
            fontWeight: 800,
            color: 'white',
            letterSpacing: -4,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 24,
            height: 8,
            width: 220,
            marginLeft: 'auto',
            marginRight: 'auto',
            borderRadius: 999,
            backgroundColor: accentColor,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 40,
          fontSize: 44,
          color: '#c7c7d1',
          opacity: subtitleOpacity,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};
