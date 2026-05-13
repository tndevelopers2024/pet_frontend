'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const SERVICES = [
  {
    title: 'Luxury Boarding',
    desc: 'Safe, comfortable overnight stays in a warm home-like environment. Your pet will be loved like family.',
    img: '/luxury-boarding.webp',
    cta: 'Book a Stay',
    href: '/boarding',
    badge: 'Overnight',
    badgeBg: '#eff6ff',
    badgeColor: '#1d4ed8',
  },
  {
    title: 'Elite Grooming',
    desc: 'Full-service grooming sessions — bath, haircut, and blow dry — by certified pet stylists.',
    img: '/elite-grooming.jpg',
    cta: 'Book Grooming',
    href: '/grooming',
    badge: 'Grooming',
    badgeBg: '#f5f3ff',
    badgeColor: '#6d28d9',
  },
  {
    title: 'Pet Daycare',
    desc: 'Drop off and pick up — supervised playtime, socialisation, and enrichment activities all day.',
    img: '/daycare.webp',
    cta: 'Learn More',
    href: '/boarding',
    badge: 'Daycare',
    badgeBg: '#f0fdf4',
    badgeColor: '#15803d',
  },
];

export default function MainDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    import('@/lib/api').then(({ api }) => {
      api.get('/api/auth/me').then(user => {
        if (!user.onboarding_complete) router.replace('/onboarding');
      }).catch(() => {});
    });
  }, []);

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');
        .home-page { font-family: 'DM Sans', sans-serif; }
        .hero-cta { display: inline-flex; align-items: center; gap: 8px; padding: 13px 24px; border-radius: 14px; font-weight: 600; font-size: 15px; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .hero-cta.primary { background: white; color: #1c1917; box-shadow: 0 4px 14px rgba(0,0,0,0.12); }
        .hero-cta.primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,0.18); }
        .hero-cta.ghost { background: rgba(255,255,255,0.15); color: white; border: 1.5px solid rgba(255,255,255,0.4); }
        .hero-cta.ghost:hover { background: rgba(255,255,255,0.25); }
        .svc-card { background: white; border-radius: 24px; overflow: hidden; border: 1px solid #f3f4f6; box-shadow: 0 2px 16px rgba(0,0,0,0.06); transition: all 0.25s; cursor: pointer; }
        .svc-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.12); }
        .svc-card:hover .svc-img { transform: scale(1.04); }
        .svc-img { transition: transform 0.4s ease; }
        .svc-cta-btn { display: inline-flex; align-items: center; gap: 6px; padding: 10px 20px; background: #f59e0b; color: white; border-radius: 12px; font-weight: 600; font-size: 14px; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .svc-cta-btn:hover { background: #d97706; transform: translateX(2px); }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
        .why-card { background: white; border-radius: 18px; padding: 24px; border: 1px solid #f3f4f6; text-align: center; }
      `}</style>

      <div className="home-page pb-12">

        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #1c1917 0%, #292524 60%, #44403c 100%)',
          borderRadius: 28,
          padding: '56px 48px',
          marginBottom: 40,
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Background image overlay */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden' }}>
            <img src="/luxury-boarding.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.18 }} />
          </div>

          <div style={{ position: 'relative', zIndex: 1, maxWidth: 600 }}>
            <span style={{ display: 'inline-block', background: 'rgba(245,158,11,0.2)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '4px 14px', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 20 }}>
              20% OFF First Grooming
            </span>
            <h1 style={{ margin: '0 0 16px', fontSize: 48, fontWeight: 700, color: 'white', fontFamily: 'Playfair Display, serif', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              Where Every Pet Gets <em>Royal</em> Treatment
            </h1>
            <p style={{ margin: '0 0 32px', fontSize: 16, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, fontWeight: 400 }}>
              Professional boarding, grooming & daycare tailored for your furry family members. Book in minutes.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="hero-cta primary" onClick={() => router.push('/boarding')}>
                Book Boarding
              </button>
              <button className="hero-cta ghost" onClick={() => router.push('/grooming')}>
                Book Grooming
              </button>
            </div>
          </div>

          {/* Floating stats */}
          <div style={{ position: 'absolute', right: 48, bottom: 40, display: 'flex', gap: 12, zIndex: 1 }}>
            {[
              { num: '500+', label: 'Happy Pets' },
              { num: '4.9', label: 'Rating' },
              { num: '24/7', label: 'Care' },
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 14, padding: '12px 18px', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'white', lineHeight: 1 }}>{s.num}</p>
                <p style={{ margin: '4px 0 0', fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section label */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Our Services</p>
          <h2 style={{ margin: '4px 0 0', fontSize: 26, fontWeight: 700, color: '#1c1917', fontFamily: 'Playfair Display, serif' }}>Everything your pet needs</h2>
        </div>

        {/* Service Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
          {SERVICES.map(s => (
            <div key={s.title} className="svc-card" onClick={() => router.push(s.href)}>
              {/* Image */}
              <div style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
                <img src={s.img} alt={s.title} className="svc-img" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <div style={{ position: 'absolute', top: 14, left: 14 }}>
                  <span className="badge" style={{ background: s.badgeBg, color: s.badgeColor }}>{s.badge}</span>
                </div>
              </div>
              {/* Content */}
              <div style={{ padding: '20px 22px 22px' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#1c1917', fontFamily: 'Playfair Display, serif' }}>{s.title}</h3>
                <p style={{ margin: '0 0 18px', fontSize: 13, color: '#6b7280', lineHeight: 1.6 }}>{s.desc}</p>
                <button className="svc-cta-btn">
                  {s.cta} <span>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Why us */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Why Choose Us</p>
          <h2 style={{ margin: '4px 0 0', fontSize: 26, fontWeight: 700, color: '#1c1917', fontFamily: 'Playfair Display, serif' }}>Trusted by pet parents</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { icon: '', title: 'Certified Staff', desc: 'All groomers & carers are professionally trained & certified.' },
            { icon: '', title: 'Live Updates', desc: 'Get real-time updates and photos of your pet throughout the day.' },
            { icon: '', title: 'Vet Approved', desc: 'Facilities and practices are reviewed and approved by vets.' },
            { icon: '', title: 'Home-like Care', desc: 'Small groups and personalised attention — never a kennel feel.' },
          ].map(w => (
            <div key={w.title} className="why-card">
              <div style={{ fontSize: 32, marginBottom: 12 }}>{w.icon}</div>
              <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{w.title}</p>
              <p style={{ margin: 0, fontSize: 13, color: '#9ca3af', lineHeight: 1.5 }}>{w.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}
