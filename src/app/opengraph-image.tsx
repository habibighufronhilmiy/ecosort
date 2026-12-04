import { ImageResponse } from 'next/og';

export const alt = 'EcoSort AI — Klasifikasi Sampah & Peta Drop Point';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #00351F 0%, #154D32 58%, #162E2E 100%)',
          color: '#F8FAF5',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              backgroundColor: '#6A9356',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 700,
              color: '#F8FAF5',
            }}
          >
            E
          </div>
          <div style={{ display: 'flex', fontSize: '30px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            EcoSort <span style={{ color: '#D9A75A', marginLeft: '8px' }}>AI</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '8px 18px',
              borderRadius: '999px',
              backgroundColor: 'rgba(248, 250, 245, 0.12)',
              border: '1px solid rgba(248, 250, 245, 0.24)',
              color: '#C8E6C9',
              fontSize: '20px',
              fontWeight: 600,
            }}
          >
            Lingkungan & Keberlanjutan · IT Competition 2026
          </div>

          <div
            style={{
              fontSize: '64px',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            Kenali sampahnya sebelum membuang.
          </div>

          <div
            style={{
              fontSize: '26px',
              lineHeight: 1.4,
              color: '#C0C9C0',
            }}
          >
            Klasifikasi sampah otomatis berbasis AI, panduan pemilahan, peta titik setor
            terverifikasi, dan papan peringkat tanpa login.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '14px',
            fontSize: '18px',
            color: '#D9A75A',
            fontWeight: 600,
          }}
        >
          <span>Scan AI 6 Kelas</span>
          <span>·</span>
          <span>49 Titik Peta Nasional</span>
          <span>·</span>
          <span>Tanpa Login & Tanpa PII</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
