import {z} from 'zod';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * "POV: they're coming in 20 minutes" — a meme-hook ad for a foldable
 * console/dining table.
 *
 * Timeline @ 30fps (total 240 frames = 8s):
 *   Shot 1  0.0–2.0s  (frames 0–59)    POV phone buzzing, "guests in 20 min"
 *   -- hard cut --
 *   Shot 2  2.0–4.0s  (frames 60–119)  POV hands unfolding the table
 *   Shot 3  4.0–8.0s  (frames 120–239) table set, guests arrive, host relieved
 *
 * Each shot renders a generated placeholder UNLESS you provide real footage:
 * drop shot1.mp4 / shot2.mp4 / shot3.mp4 into remotion/public/ (or pass the
 * `shotNSrc` props) and that clip plays instead. Text overlays, timing, and
 * hard cuts stay identical either way.
 */

export const tableAdSchema = z.object({
  shot1Src: z.string().optional(),
  shot2Src: z.string().optional(),
  shot3Src: z.string().optional(),
  hookText: z.string(),
  payoffText: z.string(),
  accentColor: z.string(),
});

const FONT = '"Arial Black", Impact, Haettenschweiler, sans-serif';

// ---------------------------------------------------------------------------
// Handheld / POV camera shake. Wrap any shot to add organic motion.
// `intensity` scales the movement; bump it for the "panic" buzz in shot 1.
// ---------------------------------------------------------------------------
const Handheld: React.FC<{
  children: React.ReactNode;
  intensity?: number;
  seed?: string;
}> = ({children, intensity = 1, seed = 'shake'}) => {
  const frame = useCurrentFrame();
  // Smooth pseudo-random drift by sampling noise at a slow rate.
  const t = frame / 6;
  const x = (random(`${seed}-x-${Math.floor(t)}`) - 0.5) * 24 * intensity;
  const y = (random(`${seed}-y-${Math.floor(t)}`) - 0.5) * 24 * intensity;
  const rot = (random(`${seed}-r-${Math.floor(t)}`) - 0.5) * 1.6 * intensity;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(1.08)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Meme caption: heavy white text with a thick black outline, TikTok-style.
// ---------------------------------------------------------------------------
const MemeCaption: React.FC<{
  text: string;
  from: number;
  position?: 'top' | 'center';
}> = ({text, from, position = 'top'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - from;
  const enter = spring({frame: local, fps, config: {damping: 14, mass: 0.6}});
  const scale = interpolate(enter, [0, 1], [0.6, 1]);
  const opacity = interpolate(local, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: position === 'top' ? 'flex-start' : 'center',
        alignItems: 'center',
        padding: position === 'top' ? '140px 60px 0' : '0 60px',
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          fontFamily: FONT,
          fontSize: 84,
          lineHeight: 1.05,
          fontWeight: 900,
          color: 'white',
          textAlign: 'center',
          textTransform: 'uppercase',
          WebkitTextStroke: '6px black',
          paintOrder: 'stroke fill',
          textShadow: '0 6px 24px rgba(0,0,0,0.6)',
          maxWidth: '95%',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

// ===========================================================================
// Placeholder scenes (used only when no real footage is provided)
// ===========================================================================

// Shot 1 — dim room POV, phone in hand, text notification banner drops in,
// buzz shake escalates.
const PhoneBuzzScene: React.FC = () => {
  const frame = useCurrentFrame();
  // Notification slides down around frame 12.
  const notifY = interpolate(frame, [12, 22], [-260, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(120% 90% at 50% 20%, #26262f 0%, #0c0c11 70%)',
      }}
    >
      {/* Phone body, held low in POV frame */}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
        <div
          style={{
            width: 620,
            height: 1180,
            marginBottom: -520,
            borderRadius: 72,
            background: '#000',
            border: '10px solid #1b1b22',
            boxShadow: '0 40px 120px rgba(0,0,0,0.7)',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Lock-screen clock */}
          <div
            style={{
              position: 'absolute',
              top: 150,
              width: '100%',
              textAlign: 'center',
              color: 'white',
              fontFamily: 'Helvetica, Arial, sans-serif',
            }}
          >
            <div style={{fontSize: 150, fontWeight: 300}}>7:40</div>
            <div style={{fontSize: 34, opacity: 0.7}}>Friday, 15 July</div>
          </div>
          {/* iMessage-style notification banner */}
          <div
            style={{
              position: 'absolute',
              top: 360,
              left: 24,
              right: 24,
              transform: `translateY(${notifY}px)`,
              background: 'rgba(40,40,46,0.92)',
              backdropFilter: 'blur(20px)',
              borderRadius: 32,
              padding: '26px 30px',
              color: 'white',
              fontFamily: 'Helvetica, Arial, sans-serif',
            }}
          >
            <div style={{fontSize: 30, opacity: 0.65, marginBottom: 8}}>
              MESSAGES · now
            </div>
            <div style={{fontSize: 40, fontWeight: 700, marginBottom: 6}}>
              Mom
            </div>
            <div style={{fontSize: 38, lineHeight: 1.25}}>
              We're 20 minutes away!! Can't wait 🥰
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Shot 2 — POV hands unfolding the console table. The console (narrow) expands
// into a full dining table; simple leg/leaf animation reads as "unfolding".
const UnfoldTableScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const open = spring({frame, fps, config: {damping: 18, mass: 1.1}});
  // Console (closed) width -> dining (open) width.
  const width = interpolate(open, [0, 1], [360, 1180]);
  const leafOpacity = interpolate(open, [0.15, 1], [0, 1]);
  const legDrop = interpolate(open, [0, 1], [-40, 0]);

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #f3ede2 0%, #e7ddca 60%, #d8cbb2 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Table top */}
      <div style={{position: 'relative'}}>
        <div
          style={{
            width,
            height: 210,
            background: 'linear-gradient(180deg, #a9713f 0%, #8a5a2f 100%)',
            borderRadius: 18,
            boxShadow: '0 40px 60px rgba(0,0,0,0.28)',
            position: 'relative',
          }}
        >
          {/* Fold seam / leaf highlight */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: leafOpacity,
              background:
                'linear-gradient(90deg, transparent 45%, rgba(255,255,255,0.25) 50%, transparent 55%)',
            }}
          />
        </div>
        {/* Legs */}
        <div
          style={{
            position: 'absolute',
            bottom: -260,
            left: 40,
            width: 34,
            height: 260,
            background: '#6f4726',
            borderRadius: 8,
            transform: `translateY(${legDrop}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -260,
            right: 40,
            width: 34,
            height: 260,
            background: '#6f4726',
            borderRadius: 8,
            transform: `translateY(${legDrop}px)`,
          }}
        />
      </div>
      {/* POV hands hint (two shapes reaching in from bottom corners) */}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            padding: '0 60px',
          }}
        >
          {[-1, 1].map((s) => (
            <div
              key={s}
              style={{
                width: 220,
                height: 320,
                marginBottom: -120,
                background: '#e0ac82',
                borderRadius: '120px 120px 60px 60px',
                transform: `translateY(${interpolate(
                  open,
                  [0, 1],
                  [200, 60],
                )}px) rotate(${s * 12}deg)`,
                boxShadow: '0 -10px 40px rgba(0,0,0,0.25)',
              }}
            />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Shot 3 — table fully set, warm light, guest silhouettes fade in, calm.
const SetTableScene: React.FC = () => {
  const frame = useCurrentFrame();
  const guestsOpacity = interpolate(frame, [20, 55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const glow = interpolate(frame, [0, 40], [0.4, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(90% 70% at 50% 30%, #6b4b2a 0%, #3a2717 70%, #241608 100%)',
      }}
    >
      {/* Warm hanging light */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div
          style={{
            width: 900,
            height: 900,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(255,214,150,${
              0.45 * glow
            }) 0%, transparent 65%)`,
            marginTop: -300,
          }}
        />
      </AbsoluteFill>

      {/* Guest silhouettes seated behind the table */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: guestsOpacity,
        }}
      >
        <div style={{display: 'flex', gap: 120, marginTop: -120}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{textAlign: 'center'}}>
              <div
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  background: '#1c1109',
                }}
              />
              <div
                style={{
                  width: 220,
                  height: 200,
                  borderRadius: '110px 110px 0 0',
                  background: '#1c1109',
                  marginTop: -10,
                }}
              />
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* The set dining table with plates */}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
        <div
          style={{
            width: 1180,
            height: 300,
            marginBottom: 260,
            background: 'linear-gradient(180deg, #a9713f 0%, #7d4f28 100%)',
            borderRadius: 20,
            boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '0 60px',
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 200,
                height: 200,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, #fff 0%, #e9e4da 70%, #cdc6b8 100%)',
                boxShadow: 'inset 0 0 30px rgba(0,0,0,0.15)',
              }}
            />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Shot wrapper: play real footage if provided, else the generated scene.
// ---------------------------------------------------------------------------
const ShotContent: React.FC<{
  src?: string;
  placeholder: React.ReactNode;
  shake: number;
  seed: string;
}> = ({src, placeholder, shake, seed}) => {
  const inner = src ? (
    <OffthreadVideo
      src={staticFile(src)}
      style={{width: '100%', height: '100%', objectFit: 'cover'}}
    />
  ) : (
    placeholder
  );
  return (
    <Handheld intensity={shake} seed={seed}>
      {inner}
    </Handheld>
  );
};

export const TableAd: React.FC<z.infer<typeof tableAdSchema>> = ({
  shot1Src,
  shot2Src,
  shot3Src,
  hookText,
  payoffText,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {/* Shot 1 — 0–2s — phone buzzing, panic energy (strong shake) */}
      <Sequence from={0} durationInFrames={60}>
        <ShotContent
          src={shot1Src}
          placeholder={<PhoneBuzzScene />}
          shake={1.6}
          seed="shot1"
        />
        <MemeCaption text={hookText} from={0} position="top" />
      </Sequence>

      {/* HARD CUT to Shot 2 — 2–4s — unfolding the table (busy hands) */}
      <Sequence from={60} durationInFrames={60}>
        <ShotContent
          src={shot2Src}
          placeholder={<UnfoldTableScene />}
          shake={1.0}
          seed="shot2"
        />
      </Sequence>

      {/* Shot 3 — 4–8s — set, composed, guests seated (calm, minimal shake) */}
      <Sequence from={120} durationInFrames={120}>
        <ShotContent
          src={shot3Src}
          placeholder={<SetTableScene />}
          shake={0.25}
          seed="shot3"
        />
        <MemeCaption text={payoffText} from={30} position="center" />
      </Sequence>
    </AbsoluteFill>
  );
};
