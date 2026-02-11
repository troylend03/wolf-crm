'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password');
        setLoading(false);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-dvh items-center justify-center px-4"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      <div className="w-full max-w-sm">
        {/* Wolf Logo */}
        <div className="mb-8 flex justify-center">
          <svg
            width={120}
            height={34}
            viewBox="0 0 109 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Wolf Financial"
          >
            <g clipPath="url(#wf-logo-login)">
              <path d="M65.5408 19.9981L71.9884 0.000488281H62.649L60.712 6.30338C61.6284 8.03584 62.1332 10.0268 62.1332 12.1938C62.1332 17.9247 59.17 22.9791 54.6924 25.8995L54.0449 28.0005H76.1148L78.2713 19.9981H65.5408Z" fill="#f5f5f7"/>
              <path d="M43.7611 0.0774869H34.2187L26.7505 13.3872L25.8451 0.000488281H17.8611L9.83871 13.3872L9.48752 0.0774869H0L1.58034 28.0005H9.64116L18.1794 14.2177L19.3646 28.0005H27.4255L32.4189 19.5581C32.0622 18.3867 31.8757 17.1272 31.8757 15.8072C31.8757 8.33834 36.9075 2.02445 43.7611 0.0774869Z" fill="#f5f5f7"/>
              <path d="M105.905 7.99735L108.062 0.000488281H84.6749L77.1738 28.0005H86.5132L88.9441 18.8377H101.998L103.952 11.5613H90.903L91.8578 7.99735H105.905Z" fill="#f5f5f7"/>
              <path d="M60.23 7.88215C58.4576 3.46023 53.9525 0.550781 48.2348 0.550781C46.4459 0.550781 44.7339 0.858776 43.1371 1.43077C37.2218 3.52623 32.9746 9.18013 32.9746 15.8075C32.9746 16.638 33.0569 17.441 33.216 18.211C34.33 23.6834 39.2685 27.4508 45.7765 27.4508C49.3432 27.4508 52.6246 26.2243 55.2256 24.1564C58.7649 21.3679 61.0366 17.0395 61.0366 12.1941C61.0366 10.6486 60.7513 9.19663 60.23 7.88215ZM48.3555 20.2844C48.4433 20.0699 48.4981 19.8554 48.5201 19.6409C48.5091 19.6519 48.4981 19.6574 48.4817 19.6574C48.4981 19.6189 48.5146 19.5749 48.5256 19.5364C48.542 19.5089 48.5475 19.4869 48.5585 19.4594C48.6189 19.2889 48.6683 19.1185 48.6957 18.948H48.7012C48.7341 18.7665 48.756 18.585 48.756 18.409C48.756 18.398 48.756 18.387 48.756 18.376C48.8164 17.936 48.8164 17.4905 48.8658 16.957C48.9316 16.2585 49.7054 15.4445 49.9907 14.7955L51.1046 13.646C51.132 13.5195 51.143 12.9476 51.0717 12.8761C50.9619 12.7551 50.6986 13.1126 50.5669 13.1401C50.5559 13.0906 50.5614 13.0521 50.5669 13.0081C50.6382 12.7551 51.1156 11.9906 51.1101 11.8091C51.0168 11.5726 50.8248 10.2911 50.7095 10.1921C50.6931 10.1811 50.4406 10.0711 50.4242 10.0711L48.4158 11.5561C47.2635 11.4516 46.1606 11.7431 45.2716 12.4966C44.8381 12.5516 44.4101 12.6561 43.9821 12.7166C43.8175 12.7386 43.4718 12.7331 43.3456 12.7826C43.3181 12.7936 43.3072 12.8101 43.3181 12.8376C43.3456 12.9256 43.5212 13.1126 43.587 13.1951C43.6419 13.2666 43.8285 13.4041 43.7791 13.4976C43.7352 13.5745 42.2811 13.9925 42.0835 14.031C42.0286 14.097 42.5115 14.6525 42.5883 14.735C42.8353 14.988 43.1426 15.241 43.4498 15.4115V15.5215L42.956 16.0715C42.956 16.0715 42.934 16.088 42.9231 16.0935C42.6652 16.253 42.4237 16.429 42.2042 16.6105C42.0451 16.7425 41.8969 16.8745 41.7598 17.0175C41.6116 17.166 41.4744 17.32 41.3537 17.474C41.0464 16.748 40.8818 15.9175 40.8818 14.999C40.8818 11.3141 43.587 7.37066 47.6092 7.37066C50.8961 7.37066 53.1075 9.63662 53.1075 13.0026C53.1075 16.044 51.2583 19.2669 48.3445 20.2844H48.3555Z" fill="#f5f5f7"/>
              <path d="M48.5244 19.5361C48.5299 19.5746 48.5244 19.6076 48.5189 19.6406C48.5079 19.6516 48.4969 19.6571 48.4805 19.6571C48.4969 19.6186 48.5134 19.5746 48.5244 19.5361Z" fill="#f5f5f7"/>
            </g>
            <defs>
              <clipPath id="wf-logo-login">
                <rect width="108.061" height="28" fill="white"/>
              </clipPath>
            </defs>
          </svg>
        </div>

        <p
          className="mb-6 text-center text-sm tracking-[0.15em] font-medium uppercase"
          style={{ color: '#636366' }}
        >
          Content CRM
        </p>

        {/* Login Card */}
        <div
          className="rounded-2xl p-6"
          style={{
            backgroundColor: '#1c1c1e',
            border: '1px solid #2c2c2e',
          }}
        >
          <h1
            className="mb-6 text-xl font-semibold"
            style={{ color: '#f5f5f7' }}
          >
            Sign in
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <label
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider"
                style={{ color: '#a1a1a6' }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@wolffinancial.com"
                required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: '#2c2c2e',
                  color: '#f5f5f7',
                  border: '1px solid #38383a',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#0E61FC'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#38383a'}
              />
            </div>

            {/* Password */}
            <div>
              <label
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider"
                style={{ color: '#a1a1a6' }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: '#2c2c2e',
                  color: '#f5f5f7',
                  border: '1px solid #38383a',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#0E61FC'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#38383a'}
              />
            </div>

            {/* Error */}
            {error && (
              <p
                className="rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'rgba(255, 59, 48, 0.1)',
                  color: '#FF3B30',
                  border: '1px solid rgba(255, 59, 48, 0.2)',
                }}
              >
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: '#0E61FC' }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = '#0A4FD4';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#0E61FC';
              }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>

        <p
          className="mt-6 text-center text-xs"
          style={{ color: '#636366' }}
        >
          Wolf Financial © 2025
        </p>
      </div>
    </div>
  );
}
