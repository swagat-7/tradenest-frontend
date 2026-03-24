import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Eye, EyeOff, Mail, Lock, TrendingUp, BarChart3, Users, Zap, ChevronRight } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("auth")) {
      navigate("/");
    }
  }, [navigate]);

  const [loading, setLoading] = useState(false);

  // Swipe state
  const [swipeProgress, setSwipeProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);
  const containerRef = useRef(null);

  const handleLogin = async () => {
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Email and password are required",
      });
      setSwipeProgress(0);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      sessionStorage.setItem("auth", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      toast({
        title: "Login successful",
        description: `Welcome back, ${data.user.name}!`,
      });

      navigate("/");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: err.message,
      });
      setSwipeProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleMouseDown = (e) => {
    if (loading) return;
    setIsDragging(true);
  };

  const handleTouchStart = (e) => {
    if (loading) return;
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || loading) return;

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const maxWidth = rect.width - 60; // 60px is slider width
    const x = e.clientX - rect.left - 30; // 30px is half of slider width
    const progress = Math.max(0, Math.min(100, (x / maxWidth) * 100));

    setSwipeProgress(progress);

    if (progress >= 95) {
      setIsDragging(false);
      handleLogin();
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || loading) return;

    const container = containerRef.current;
    if (!container) return;

    const touch = e.touches[0];
    const rect = container.getBoundingClientRect();
    const maxWidth = rect.width - 60;
    const x = touch.clientX - rect.left - 30;
    const progress = Math.max(0, Math.min(100, (x / maxWidth) * 100));

    setSwipeProgress(progress);

    if (progress >= 95) {
      setIsDragging(false);
      handleLogin();
    }
  };

  const handleMouseUp = () => {
    if (swipeProgress < 95) {
      setSwipeProgress(0);
    }
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    if (swipeProgress < 95) {
      setSwipeProgress(0);
    }
    setIsDragging(false);
  };

  return (
    <div
      className="min-h-screen w-full flex"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Logo & Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">TradeNest</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground">
              Enter your credentials to access your dashboard
            </p>
          </div>

          {/* Login Form */}
          <div className="space-y-6">
            <div className="space-y-4">
              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    className="pl-10 h-12"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                    onClick={() => {
                      toast({
                        title: "Contact Admin",
                        description: "Please contact your administrator to reset your password.",
                      });
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 h-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Swipeable Sign In Button */}
            <div
              ref={containerRef}
              className="relative w-full h-14 bg-muted rounded-full overflow-hidden cursor-pointer select-none"
              style={{ touchAction: 'none' }}
            >
              {/* Background Progress */}
              <div
                className="absolute inset-0 bg-primary transition-all duration-200"
                style={{
                  width: `${swipeProgress}%`,
                  opacity: swipeProgress > 0 ? 0.1 : 0
                }}
              />

              {/* Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-sm font-medium text-muted-foreground">
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                      Signing in...
                    </div>
                  ) : (
                    swipeProgress > 50 ? "Release to Sign In" : "Swipe to Sign In"
                  )}
                </span>
              </div>

              {/* Slider */}
              <div
                ref={sliderRef}
                className="absolute left-1 top-1 w-12 h-12 bg-primary rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg transition-transform"
                style={{
                  transform: `translateX(${(swipeProgress / 100) * (containerRef.current?.offsetWidth - 56 || 0)}px)`,
                  transition: isDragging ? 'none' : 'transform 0.3s ease-out'
                }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground text-center">
              🔒 Secure login • Admin-approved access only
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Feature Showcase */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-primary/5 to-background relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-grid-white/5 [mask-image:radial-gradient(white,transparent_85%)]" />

        <div className="relative z-10 flex flex-col justify-center p-12 max-w-lg mx-auto">
          {/* Main Heading */}
          <div className="space-y-4 mb-12">
            <h2 className="text-4xl font-bold leading-tight">
              Supercharge Your Sales Performance
            </h2>
            <p className="text-lg text-muted-foreground">
              All-in-one CRM platform to manage leads, track deals, and grow your business faster.
            </p>
          </div>

          {/* Features List */}
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:bg-card/80 transition-colors">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Real-time Analytics</h3>
                <p className="text-sm text-muted-foreground">
                  Track performance metrics and sales data in real-time with interactive dashboards
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:bg-card/80 transition-colors">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Team Collaboration</h3>
                <p className="text-sm text-muted-foreground">
                  Seamlessly collaborate with your team and manage customer relationships
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:bg-card/80 transition-colors">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Automated Workflows</h3>
                <p className="text-sm text-muted-foreground">
                  Automate repetitive tasks and focus on closing more deals
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-12 pt-12 border-t border-border/50">
            <div>
              <div className="text-3xl font-bold text-primary">99%</div>
              <div className="text-sm text-muted-foreground mt-1">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">50K+</div>
              <div className="text-sm text-muted-foreground mt-1">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">4.9/5</div>
              <div className="text-sm text-muted-foreground mt-1">Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;