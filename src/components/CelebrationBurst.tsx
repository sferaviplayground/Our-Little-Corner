import React from 'react';

const PARTICLES = [
  { tx: '-36px', ty: '-52px', rot: '-24deg', symbol: '♥', color: '#07553B' },
  { tx: '34px', ty: '-48px', rot: '22deg', symbol: '✦', color: '#CED46A' },
  { tx: '-16px', ty: '-64px', rot: '-12deg', symbol: '✿', color: '#9BA529' },
  { tx: '18px', ty: '-60px', rot: '18deg', symbol: '♥', color: '#CED46A' },
  { tx: '-46px', ty: '-22px', rot: '-35deg', symbol: '✦', color: '#07553B' },
  { tx: '48px', ty: '-24px', rot: '30deg', symbol: '♥', color: '#07553B' },
];

export const CelebrationBurst: React.FC<{ triggerKey: number }> = ({
  triggerKey,
}) => {
  if (!triggerKey) return null;

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
    >
      <div className="relative">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="burst-particle absolute text-xl font-bold select-none"
            style={
              {
                color: p.color,
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as React.CSSProperties
            }
          >
            {p.symbol}
          </span>
        ))}
      </div>
    </div>
  );
};
