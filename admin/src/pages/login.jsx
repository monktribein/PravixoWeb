import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Shield, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/axios";

export function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Admin Login —  Pravixo";
    // If already authed, redirect
    if (
      localStorage.getItem("admin_authed") === "true" ||
      sessionStorage.getItem("admin_authed") === "true"
    ) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", { email, password });
      
      // We expect the backend to return a JWT token and user info
      if (res.data.success && res.data.token) {
        // Also check if the user is an admin
        // Note: the login response should ideally include user.role, 
        // or we check it from the decoded token/me endpoint.
        // But assuming auth route returns user { role: 'admin' }
        if (res.data.user && res.data.user.role === 'admin') {
          localStorage.setItem("adminToken", res.data.token);
          localStorage.setItem("admin_authed", "true");
          sessionStorage.setItem("admin_authed", "true");
          navigate("/dashboard", { replace: true });
        } else {
          setError("Access denied. Admin privileges required.");
        }
      } else {
        setError("Invalid response from server.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password. Access denied.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      {/* Background blobs */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-violet/10 blur-3xl animate-blob [animation-delay:4s]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-magenta/10 blur-3xl animate-blob [animation-delay:8s]" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center text-center">
          <img
            src="/pravixo-fevi.png"
            alt="Pravixo"
            className="h-16 w-16 rounded-2xl object-contain shadow-lg"
          />
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">
            Pravixo Admin
          </h1>
          <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
            <Shield className="h-3.5 w-3.5" />
            <span className="text-xs">Protected access</span>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-border bg-card p-8 shadow-elevated">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="admin-email" className="text-sm font-medium">
                Email address
              </Label>
              <div className="mt-1.5">
                <Input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nktech@gmail.com"
                  autoFocus
                  className="w-full"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="admin-password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="admin-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="pr-10"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full rounded-full bg-primary text-primary-foreground border-0 shadow-glow hover:opacity-95 transition-opacity"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Verifying…
                </span>
              ) : (
                "Access dashboard"
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Contact your system administrator if you don't have access
            credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
