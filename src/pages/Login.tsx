import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "@/lib/auth";
import { Dumbbell, Mail, Lock, Eye, EyeOff } from "lucide-react";
import gymHero from "@/assets/gym-hero.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      if (login(email, password)) {
        navigate("/dashboard");
      } else {
        setError("Invalid credentials. Use admin@fitzone.com / fitzone123");
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex" style={{ background: "hsl(220 25% 8%)" }}>
      {/* Left - Hero Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src={gymHero}
          alt="FitZone Gym Interior"
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 flex flex-col justify-end p-12 pb-16">
          <h2 className="font-display text-6xl text-primary leading-none mb-2">FITZONE</h2>
          <p className="font-display text-3xl tracking-wider" style={{ color: "hsl(0 0% 85%)" }}>FITNESS CLUB</p>
          <p className="mt-4 text-sm max-w-md" style={{ color: "hsl(0 0% 60%)" }}>
            IBM Cognos Analytics Dashboard — Track membership performance, attendance trends, and member insights across all branches.
          </p>
        </div>
      </div>

      {/* Right - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="gradient-brand w-12 h-12 rounded-xl flex items-center justify-center">
              <Dumbbell className="w-6 h-6" style={{ color: "white" }} />
            </div>
            <div>
              <h1 className="font-display text-3xl text-primary leading-none">FITZONE</h1>
              <p className="text-xs tracking-[0.3em]" style={{ color: "hsl(0 0% 55%)" }}>FITNESS CLUB</p>
            </div>
          </div>

          <div className="login-card rounded-2xl p-8 border" style={{ borderColor: "hsl(220 15% 20%)" }}>
            <div className="hidden lg:flex items-center gap-3 mb-8">
              <div className="gradient-brand w-10 h-10 rounded-lg flex items-center justify-center">
                <Dumbbell className="w-5 h-5" style={{ color: "white" }} />
              </div>
              <div>
                <p className="font-display text-xl text-primary leading-none">ADMIN PORTAL</p>
              </div>
            </div>

            <h2 className="font-display text-4xl mb-1" style={{ color: "hsl(0 0% 95%)" }}>WELCOME BACK</h2>
            <p className="text-sm mb-8" style={{ color: "hsl(0 0% 55%)" }}>Sign in to access your dashboard</p>

            {error && (
              <div className="mb-6 p-3 rounded-lg text-sm" style={{ background: "hsl(0 72% 51% / 0.15)", color: "hsl(0 72% 65%)" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium mb-2 tracking-wider uppercase" style={{ color: "hsl(0 0% 55%)" }}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(0 0% 40%)" }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@fitzone.com"
                    required
                    className="login-input w-full pl-10 pr-4 py-3 rounded-lg border text-sm outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2 tracking-wider uppercase" style={{ color: "hsl(0 0% 55%)" }}>
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(0 0% 40%)" }} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="login-input w-full pl-10 pr-12 py-3 rounded-lg border text-sm outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "hsl(0 0% 40%)" }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gradient-brand w-full py-3 rounded-lg font-semibold text-sm tracking-wide transition-all hover:opacity-90 disabled:opacity-60"
                style={{ color: "white" }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <div className="mt-6 pt-6" style={{ borderTop: "1px solid hsl(220 15% 20%)" }}>
              <p className="text-xs text-center" style={{ color: "hsl(0 0% 40%)" }}>
                Demo: admin@fitzone.com / fitzone123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
