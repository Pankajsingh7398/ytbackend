import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";
import { Video, Lock, Mail, User, AlertCircle, Loader2 } from "lucide-react";

export default function AuthPage({ isLogin = true }) {
  const navigate = useNavigate();
  const { checkAuth } = useAuthStore();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await authApi.login({ email, username, password });
      } else {
        if (!avatar) {
          setError("Avatar image is required for creator registration.");
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append("fullName", fullName);
        formData.append("username", username);
        formData.append("email", email);
        formData.append("password", password);
        formData.append("avatar", avatar);

        await authApi.register(formData);
        // After registration, auto login
        await authApi.login({ email, username, password });
      }

      await checkAuth();
      navigate("/");
    } catch (err) {
      const msg =
        err?.message ||
        (typeof err === "string" ? err : null) ||
        "Authentication failed. Please verify credentials.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <div className="p-8 rounded-3xl glass-panel border border-border/80 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-accent to-accent-light flex items-center justify-center shadow-lg shadow-accent/25 mx-auto">
            <Video className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {isLogin ? "Welcome back" : "Create STREAMLY Channel"}
          </h2>
          <p className="text-xs text-muted">
            {isLogin
              ? "Access your dashboard, playlists and creator suite"
              : "Join the community of verified creators and streamers"}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Pankaj Singh"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#13141B] border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
                  />
                  <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted">Channel Avatar *</label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setAvatar(e.target.files[0])}
                  className="w-full text-xs text-muted file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-accent/20 file:text-accent hover:file:bg-accent/30 cursor-pointer"
                />
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted">
              {isLogin ? "Email or Username" : "Username"}
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder={isLogin ? "user@example.com or username" : "username"}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (isLogin && e.target.value.includes("@")) {
                    setEmail(e.target.value);
                  }
                }}
                className="w-full bg-[#13141B] border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
              />
              <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="pankaj@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#13141B] border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
                />
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#13141B] border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
              />
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-bold shadow-lg shadow-accent/25 transition flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isLogin ? (
              "Sign In to STREAMLY"
            ) : (
              "Complete Channel Registration"
            )}
          </button>
        </form>

        <div className="text-center text-xs text-muted">
          {isLogin ? (
            <p>
              Don't have an account?{" "}
              <Link to="/signup" className="text-accent font-semibold hover:underline">
                Create Channel
              </Link>
            </p>
          ) : (
            <p>
              Already registered?{" "}
              <Link to="/login" className="text-accent font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
