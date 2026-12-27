"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen } from "lucide-react";
import StudentDashboard from "@/components/student-dashboard";
import AdminDashboard from "@/components/admin-dashboard";
import { API_BASE_URL } from "@/lib/utils";

const BASE_URL = API_BASE_URL;

const moduleLinks = [
  { label: "Study companion", href: process.env.NEXT_PUBLIC_STUDY_URL || "http://localhost:3001" },
  { label: "Classroom", href: process.env.NEXT_PUBLIC_CLASSROOM_URL || "http://localhost:3002" },
  { label: "Quiz proctoring", href: process.env.NEXT_PUBLIC_PROCTORING_URL || "http://localhost:3003" },
];

export default function Home() {
  const [role, setRole] = useState<"student" | "admin">("student");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);

  // Signup states
  const [isSignup, setIsSignup] = useState(false);
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupBranch, setSignupBranch] = useState("CSE");
  const [signupYear, setSignupYear] = useState("3");

  // Auto-login from existing session
  useEffect(() => {
    const savedRole = localStorage.getItem("userRole") as "student" | "admin" | null;
    const savedId = localStorage.getItem("userId");

    if (savedRole && savedId) {
      setRole(savedRole);
      setUserId(savedId);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!userId.trim() || !password) {
      alert("Please enter your ID and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_type: role,
          user_id: userId.trim(),
          password
        })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        alert(data?.error || "Login failed. Please check your credentials.");
        return;
      }

      localStorage.setItem("userRole", role);
      localStorage.setItem("userId", data.user?.user_id || userId.trim());

      setUserId(data.user?.user_id || userId.trim());
      setIsLoggedIn(true);
    } catch (err) {
      console.error(err);
      alert("Unable to reach server. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !password || !signupName.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_type: "student",
          user_id: userId.toUpperCase().trim(),
          password,
          name: signupName.trim(),
          email: signupEmail.trim() || `${userId.toLowerCase().trim()}@rvce.edu.in`,
          branch: signupBranch,
          year: signupYear
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Signup failed.");
        return;
      }

      alert("Account created successfully! Logging you in...");
      setIsSignup(false);
      await handleLogin();
    } catch (err) {
      console.error(err);
      alert("Server not reachable during signup.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    setIsLoggedIn(false);
    setUserId("");
    setPassword("");
  };

  if (isLoggedIn) {
    if (role === "admin") {
      return <AdminDashboard onLogout={handleLogout} />;
    }
    return <StudentDashboard usn={userId} onLogout={handleLogout} />;
  }

  return (
    <div className="study-canvas flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5 py-5 sm:px-8">
        <span className="grid size-10 place-items-center rounded-2xl bg-study-plum text-white">
          <BookOpen className="size-5" aria-hidden="true" />
        </span>
        <span className="font-serif text-xl font-semibold tracking-tight text-stone-900">CampusConnect</span>
        <nav aria-label="Learning modules" className="ml-auto flex flex-wrap justify-end gap-x-4 gap-y-1 text-sm text-stone-700">
          {moduleLinks.map(({ label, href }) => (
            <a key={label} href={href} className="hover:text-study-plum hover:underline">{label}</a>
          ))}
        </nav>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-5 pb-12 pt-5 sm:px-8 md:grid-cols-[1.2fr_1fr] md:gap-14 md:py-[clamp(1.25rem,4vh,3.5rem)] lg:gap-20">
        <div className="flex items-center gap-3 md:block md:space-y-8">
          <div className="min-w-0 max-w-md space-y-2">
            <h1 className="study-heading text-stone-900">Your campus <span className="whitespace-nowrap italic text-study-plum md:block">study space</span></h1>
            <p className="text-sm text-stone-600 sm:text-base">Find teammates, projects, and opportunities.</p>
          </div>
          <div className="study-portrait relative hidden shrink-0 min-[400px]:block min-[400px]:w-24 md:w-auto md:pb-2">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border-[6px] border-white bg-study-sage shadow-[0_18px_40px_-25px_#59426980] md:max-h-[min(38vh,380px)]">
              <Image src="/study-desk.webp" alt="" fill sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 96px" className="object-cover" />
            </div>
          </div>
        </div>

        <div className="min-w-0">
            <Card className="gap-0 rounded-3xl border-stone-200 bg-white py-0 shadow-[0_24px_55px_-38px_#59426980]">
              <CardContent className="space-y-5 p-6 sm:p-8">
                {/* Minimal role pill toggle */}
                <div role="group" aria-label="Account type" className="grid grid-cols-2 rounded-full bg-study-lavender p-1 text-sm font-medium">
                  <button
                    type="button"
                    aria-pressed={role === "student"}
                    onClick={() => {
                      setRole("student");
                      setUserId("");
                    }}
                    className={`rounded-full py-2 transition-colors ${
                      role === "student"
                        ? "bg-white text-stone-900 shadow-xs font-semibold"
                        : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    aria-pressed={role === "admin"}
                    onClick={() => {
                      setRole("admin");
                      setIsSignup(false);
                      setUserId("");
                    }}
                    className={`rounded-full py-2 transition-colors ${
                      role === "admin"
                        ? "bg-white text-stone-900 shadow-xs font-semibold"
                        : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Admin
                  </button>
                </div>

                <h2 className="font-serif text-3xl font-medium text-stone-900">
                  {isSignup ? "Create account" : "Sign in"}
                </h2>

                {isSignup ? (
                  /* Clean Minimalist Signup */
                  <form onSubmit={handleSignup} className="space-y-3.5 text-xs">
                    <div>
                      <Label htmlFor="signup-name" className="text-stone-600 font-medium">Full name</Label>
                      <Input
                        id="signup-name"
                        autoComplete="name"
                        required
                        placeholder="e.g. Riya Sharma"
                        value={signupName}
                        onChange={e => setSignupName(e.target.value)}
                        className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl focus:border-stone-400 focus:ring-0"
                      />
                    </div>

                    <div>
                      <Label htmlFor="signup-id" className="text-stone-600 font-medium">USN</Label>
                      <Input
                        id="signup-id"
                        autoComplete="username"
                        required
                        placeholder="1RV23CS001"
                        value={userId}
                        onChange={e => setUserId(e.target.value)}
                        className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl font-mono uppercase focus:border-stone-400 focus:ring-0"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="signup-branch" className="text-stone-600 font-medium">Branch</Label>
                        <select
                          id="signup-branch"
                          value={signupBranch}
                          onChange={e => setSignupBranch(e.target.value)}
                          className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2 text-xs text-stone-900 outline-none"
                        >
                          <option value="CSE">CSE</option>
                          <option value="AIML">AIML</option>
                          <option value="ISE">ISE</option>
                          <option value="ECE">ECE</option>
                          <option value="CY">CY</option>
                          <option value="AIDS">AIDS</option>
                          <option value="EEE">EEE</option>
                          <option value="ME">ME</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="signup-year" className="text-stone-600 font-medium">Year</Label>
                        <select
                          id="signup-year"
                          value={signupYear}
                          onChange={e => setSignupYear(e.target.value)}
                          className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2 text-xs text-stone-900 outline-none"
                        >
                          <option value="1">1st Year</option>
                          <option value="2">2nd Year</option>
                          <option value="3">3rd Year</option>
                          <option value="4">4th Year</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="signup-password" className="text-stone-600 font-medium">Password</Label>
                      <Input
                        id="signup-password"
                        autoComplete="new-password"
                        required
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl focus:border-stone-400 focus:ring-0"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="h-10 w-full rounded-xl bg-study-plum font-medium text-white hover:bg-stone-800"
                    >
                      {loading ? "Creating account…" : "Create account"}
                    </Button>

                    <div className="text-center text-[11px] text-stone-500 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsSignup(false)}
                        className="text-stone-800 font-semibold underline underline-offset-2"
                      >
                        Sign in
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Clean Minimalist Login */
                  <form onSubmit={handleLogin} className="space-y-4 text-xs">
                    <div>
                      <Label htmlFor="signin-id" className="text-stone-600 font-medium">
                        {role === "student" ? "USN or RVCE Email" : "Admin ID / Email"}
                      </Label>
                      <Input
                        id="signin-id"
                        autoComplete="username"
                        required
                        placeholder={role === "student" ? "e.g. 1RV23CS001" : "admin@rvce.edu.in"}
                        value={userId}
                        onChange={e => setUserId(e.target.value)}
                        className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl font-mono focus:border-stone-400 focus:ring-0"
                      />
                    </div>

                    <div>
                      <Label htmlFor="signin-password" className="text-stone-600 font-medium">Password</Label>
                      <Input
                        id="signin-password"
                        autoComplete="current-password"
                        required
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl focus:border-stone-400 focus:ring-0"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="h-10 w-full rounded-xl bg-study-plum font-medium text-white hover:bg-stone-800"
                    >
                      {loading ? "Signing in…" : "Sign in"}
                    </Button>

                    {role === "student" && (
                      <div className="text-center text-[11px] text-stone-500 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsSignup(true)}
                          className="text-stone-800 font-semibold underline underline-offset-2"
                        >
                          Create account
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </CardContent>
            </Card>
        </div>
      </main>

      <footer className="px-5 pb-5 text-center text-xs text-stone-500">
        RV College of Engineering
      </footer>
    </div>
  );
}
