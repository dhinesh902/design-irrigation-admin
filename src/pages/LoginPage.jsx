import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '../components/ui/ToastProvider';
import { apiService } from '../api/api_service';

export default function LoginPage({ onLogin, companyLogo }) {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address';
    }
    if (!password.trim() || password.length < 4) {
      next.password = 'Password must be at least 4 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await apiService.login({
        email: email.trim(),
        password,
      });

      addToast({
        type: 'success',
        title: 'Login Successful',
        message: response?.message || 'Signed in to Design Irrigation Admin Console.',
      });

      onLogin({
        email: email.trim(),
        token: response?.data?.token,
      });
    } catch (err) {
      const message = err?.message || 'Unable to sign in. Please check your credentials.';
      setApiError(message);
      addToast({
        type: 'error',
        title: 'Login Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white overflow-hidden">
      {/* LEFT WHITE PANEL */}
      <div className="w-full lg:w-[37%] xl:w-[35%] bg-white flex flex-col justify-between px-7 sm:px-11 pt-8 sm:pt-10 pb-0 relative z-10 border-b lg:border-b-0 border-slate-100">
        {/* Top Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white shadow-xs border border-[#8BCBC1]/60 flex items-center justify-center overflow-hidden shrink-0">
            <img
              src={companyLogo || '/di-logo.png'}
              alt="Design Irrigation"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-base font-extrabold tracking-tight text-[#123C46]">
            Design Irrigation
          </span>
        </div>

        {/* Center Welcome Copy */}
        <div className="my-8 lg:my-auto py-4 max-w-sm">
          <h1 className="text-3xl font-extrabold text-[#123C46] tracking-tight">
            Welcome Back!
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-3 leading-relaxed">
            Sign in to access your Design Irrigation dashboard, manage product catalogs, field
            galleries, video stories, and customer enquiries seamlessly.
          </p>
        </div>

        {/* Bottom-Left Potted Plant Botanical Illustration */}
        <div className="pt-2 flex items-end justify-start select-none pointer-events-none">
          <svg
            viewBox="0 0 210 155"
            className="w-40 sm:w-44 h-auto -ml-2"
            aria-hidden="true"
          >
            <ellipse cx="78" cy="148" rx="46" ry="5.5" fill="#E8F5F1" />
            <path d="M46 102 L110 102 L101 146 L55 146 Z" fill="#B69A62" />
            <path d="M43 96 L113 96 L111 104 L45 104 Z" fill="#9A804D" />
            <path
              d="M52 114 H105 M54 126 H103 M56 138 H101"
              stroke="#7A6338"
              strokeWidth="1.2"
              opacity="0.45"
            />
            <path
              d="M78 96 Q75 68 58 46"
              stroke="#176B70"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M78 96 Q80 65 82 34"
              stroke="#123C46"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M78 96 Q90 72 112 52"
              stroke="#176B70"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M74 96 Q62 78 40 70"
              stroke="#269A91"
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M58 48 C40 36, 22 46, 26 66 C34 74, 54 68, 58 48 Z" fill="#269A91" />
            <path
              d="M56 49 Q42 54 30 62"
              stroke="#8BCBC1"
              strokeWidth="1.2"
              fill="none"
              opacity="0.75"
            />
            <path d="M82 34 C66 12, 92 6, 102 24 C104 38, 92 44, 82 34 Z" fill="#123C46" />
            <path
              d="M84 33 Q90 22 94 14"
              stroke="#8BCBC1"
              strokeWidth="1.2"
              fill="none"
              opacity="0.7"
            />
            <path d="M110 52 C122 32, 146 42, 138 64 C130 74, 112 68, 110 52 Z" fill="#176B70" />
            <path
              d="M112 54 Q124 52 134 58"
              stroke="#8BCBC1"
              strokeWidth="1.2"
              fill="none"
              opacity="0.7"
            />
            <path d="M44 72 C24 68, 16 84, 30 92 C44 94, 52 84, 44 72 Z" fill="#176B70" />
            <path d="M96 74 C112 66, 128 76, 120 90 C108 94, 96 86, 96 74 Z" fill="#269A91" />
            <path d="M66 64 C52 44, 72 34, 80 54 C80 66, 72 70, 66 64 Z" fill="#8BCBC1" />
          </svg>
        </div>
      </div>

      {/* RIGHT DEEP TEAL PANEL */}
      <div className="flex-1 bg-[#123C46] relative flex items-center justify-center p-5 sm:p-10 lg:p-12 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(38, 154, 145, 0.22) 0%, transparent 55%), linear-gradient(155deg, #123C46 0%, #176B70 100%)',
          }}
        />

        {/* Cascading Aqua / Mint Botanical Leaves */}
        <svg
          viewBox="0 0 420 640"
          className="pointer-events-none select-none absolute right-0 top-0 h-full w-auto max-w-none opacity-95 z-10"
          aria-hidden="true"
        >
          <path
            d="M315 -10 Q320 110 355 215 T395 450 Q400 530 370 610"
            stroke="#269A91"
            strokeWidth="3"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M375 -10 Q340 85 280 145"
            stroke="#8BCBC1"
            strokeWidth="2.5"
            fill="none"
            opacity="0.55"
          />
          <g transform="translate(260, 28) rotate(-28)">
            <path d="M0 0 C32 -28 84 -18 102 22 C68 46 22 36 0 0 Z" fill="#269A91" opacity="0.9" />
            <path d="M4 2 Q50 4 94 20" stroke="#E8F5F1" strokeWidth="1.5" fill="none" opacity="0.55" />
          </g>
          <g transform="translate(205, 86) rotate(-42)">
            <path d="M0 0 C36 -26 92 -14 108 26 C72 48 24 38 0 0 Z" fill="#8BCBC1" opacity="0.82" />
            <path d="M4 2 Q52 6 100 24" stroke="#E8F5F1" strokeWidth="1.4" fill="none" opacity="0.55" />
          </g>
          <g transform="translate(278, 128) rotate(-18)">
            <path d="M0 0 C28 -22 72 -12 86 20 C56 38 18 28 0 0 Z" fill="#269A91" opacity="0.86" />
            <path d="M3 1 Q44 4 80 18" stroke="#E8F5F1" strokeWidth="1.2" fill="none" opacity="0.5" />
          </g>
          <g transform="translate(335, 165) rotate(16)">
            <path d="M0 0 C24 -18 64 -10 76 18 C48 34 16 24 0 0 Z" fill="#8BCBC1" opacity="0.72" />
          </g>
          <g transform="translate(340, 240) rotate(32)">
            <path d="M0 0 C30 -24 80 -14 96 22 C62 42 20 32 0 0 Z" fill="#269A91" opacity="0.9" />
            <path d="M4 2 Q48 4 88 20" stroke="#E8F5F1" strokeWidth="1.3" fill="none" opacity="0.5" />
          </g>
          <g transform="translate(358, 310) rotate(52)">
            <path d="M0 0 C26 -20 68 -10 82 18 C54 34 18 26 0 0 Z" fill="#176B70" opacity="0.9" />
          </g>
          <g transform="translate(362, 390) rotate(68)">
            <path d="M0 0 C22 -18 60 -8 72 16 C48 30 16 22 0 0 Z" fill="#269A91" opacity="0.85" />
          </g>
          <g transform="translate(378, 465) rotate(78)">
            <path d="M0 0 C18 -14 48 -6 58 14 C38 26 12 18 0 0 Z" fill="#8BCBC1" opacity="0.75" />
          </g>
          <g transform="translate(355, 520) rotate(62)">
            <path d="M0 0 C26 -20 72 -10 86 18 C56 36 18 26 0 0 Z" fill="#269A91" opacity="0.86" />
            <path d="M4 2 Q44 4 80 16" stroke="#E8F5F1" strokeWidth="1.2" fill="none" opacity="0.45" />
          </g>
          <ellipse cx="322" cy="76" rx="12" ry="6" transform="rotate(-35 322 76)" fill="#B69A62" opacity="0.78" />
          <ellipse cx="390" cy="212" rx="14" ry="7" transform="rotate(24 390 212)" fill="#8BCBC1" opacity="0.8" />
          <ellipse cx="330" cy="480" rx="10" ry="5" transform="rotate(42 330 480)" fill="#B69A62" opacity="0.7" />
        </svg>

        {/* Centered Frosted Glass Login Card */}
        <div className="relative z-20 w-full max-w-[440px] rounded-[1.45rem] bg-white/[0.22] backdrop-blur-md border border-white/20 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.42)] px-6 sm:px-9 py-8 sm:py-10">
          <h2 className="text-center text-base sm:text-[17px] font-semibold text-white tracking-tight mb-7">
            Please Enter Your Login Details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {apiError && (
              <div className="rounded-xl bg-red-500/20 border border-red-300/40 px-4 py-2.5 text-xs text-red-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-200" />
                <span>{apiError}</span>
              </div>
            )}

            {/* Email Pill Input */}
            <div>
              <label className="block text-[11px] font-medium text-white/85 mb-1.5 pl-1">
                Enter Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((p) => ({ ...p, email: '' }));
                  setApiError('');
                }}
                placeholder="admin@designirrigation.com"
                autoComplete="email"
                className={`w-full rounded-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-5 py-3 shadow-sm outline-none transition-all border-2 ${
                  errors.email
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-transparent focus:border-[#8BCBC1]'
                }`}
              />
              {errors.email && (
                <p className="text-[11px] text-red-200 mt-1.5 pl-2 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Pill Input */}
            <div>
              <label className="block text-[11px] font-medium text-white/85 mb-1.5 pl-1">
                Enter Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: '' }));
                    setApiError('');
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full rounded-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-5 py-3 pr-12 shadow-sm outline-none transition-all border-2 ${
                    errors.password
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-transparent focus:border-[#8BCBC1]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#123C46] cursor-pointer p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {errors.password && (
                <p className="text-[11px] text-red-200 mt-1.5 pl-2 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Pill-Shaped Deep Teal Login Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#123C46] hover:bg-[#176B70] active:scale-[0.99] text-white font-semibold text-sm py-3 shadow-lg shadow-black/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>

            <div className="pt-1 flex items-center justify-center text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B69A62]" />
                Secured Admin Console Access
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
