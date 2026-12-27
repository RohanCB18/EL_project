"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Users,
  FolderKanban,
  Rocket,
  Sparkles,
  TrendingUp,
  Bookmark,
  Bell,
  LogOut,
  Clock,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Layers,
  Compass,
  BookOpen
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";
import FindTeammates from "@/components/find-teammates";
import StudentProjects from "@/components/student-projects";
import OpportunitiesPortal from "@/components/opportunities-portal";
import StudentProfile from "@/components/student-profile";
import { fetchStudentDashboard, respondToCollaborationRequest } from "@/lib/matchmaking";

type StudentPage = "dashboard" | "teammates" | "projects" | "opportunities" | "profile" | "collaborations";

export default function StudentDashboard({
  usn,
  onLogout
}: {
  usn: string;
  onLogout: () => void;
}) {
  const [currentPage, setCurrentPage] = useState<StudentPage>("dashboard");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredPeer, setHoveredPeer] = useState<any>(null);
  const [selectedPeer, setSelectedPeer] = useState<any>(null);

  useEffect(() => {
    loadDashboard();
  }, [usn, currentPage]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await fetchStudentDashboard(usn);
      setDashboardData(data);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondRequest = async (requestId: number, status: "accepted" | "rejected") => {
    try {
      await respondToCollaborationRequest(requestId, status);
      loadDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const student = dashboardData?.student;

  return (
    <div className="study-canvas flex min-h-screen flex-col text-stone-800">
      {/* Top Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-study-plum text-white">
            <BookOpen className="size-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-tight font-semibold text-stone-900 text-lg">
                CampusConnect
              </span>
            </div>
          </div>
        </div>

        {/* Minimalist Study Navigation Tabs */}
        <nav aria-label="Student navigation" className="hidden items-center gap-1 rounded-full bg-study-paper p-1 text-xs xl:flex">
          {[
            { id: "dashboard", label: "Overview", icon: BookOpen },
            { id: "teammates", label: "Teammates", icon: Users },
            { id: "projects", label: "Projects", icon: FolderKanban },
            { id: "opportunities", label: "Opportunities", icon: Compass },
            { id: "collaborations", label: "Requests", icon: Bell },
            { id: "profile", label: "Profile", icon: User }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setCurrentPage(tab.id as StudentPage)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? "bg-study-lavender text-study-plum font-semibold"
                    : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Pill & Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-medium text-stone-800">{student?.name || usn}</span>
            <span className="text-[10px] text-stone-400">{student?.branch} • Year {student?.year}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            aria-label="Sign out"
            className="text-stone-500 hover:text-stone-900 hover:bg-[#eee9e1] text-xs rounded-full h-8 px-3"
          >
            <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </header>

      {/* Mobile Nav */}
      <nav aria-label="Student navigation" className="sticky top-[61px] z-30 flex items-center gap-1 overflow-x-auto border-b border-stone-200 bg-white px-3 py-2 text-xs xl:hidden">
        {[
          { id: "dashboard", label: "Overview" },
          { id: "teammates", label: "Teammates" },
          { id: "projects", label: "Projects" },
          { id: "opportunities", label: "Opportunities" },
          { id: "collaborations", label: "Requests" },
          { id: "profile", label: "Profile" }
        ].map(tab => (
          <button
            key={tab.id}
            aria-current={currentPage === tab.id ? "page" : undefined}
            onClick={() => setCurrentPage(tab.id as StudentPage)}
            className={`px-3 py-1 rounded-full whitespace-nowrap text-xs font-medium ${
              currentPage === tab.id ? "bg-study-lavender text-study-plum" : "text-stone-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-7 md:py-9">
        {loading && currentPage === "dashboard" ? (
          <div className="space-y-6">
            <div className="h-36 bg-white rounded-3xl animate-pulse border border-stone-200/70" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-44 bg-white rounded-3xl animate-pulse border border-stone-200/70" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* VIEW 1: DASHBOARD OVERVIEW */}
            {currentPage === "dashboard" && dashboardData && (
              <div className="space-y-8">
                <div className="relative overflow-hidden rounded-3xl border border-study-sage bg-study-sage p-5 sm:p-8">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-24 size-64 rotate-12 rounded-[3rem] border border-white/60 bg-white/35" />
                  <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div className="space-y-2">
                      <h1 className="study-heading text-study-fern">
                        {student?.name ? `Hi, ${student.name.split(" ")[0]}` : "Your study space"}
                      </h1>
                      {student?.is_looking_for_teammates && <p className="text-sm text-study-fern">Open to teammates</p>}
                    </div>

                    {/* Minimalist Profile Completion Widget */}
                    <div className="flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-white/80 bg-white/75 px-4 py-3">
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-stone-200 stroke-current"
                            strokeWidth="3"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-[#594269] stroke-current transition-all duration-1000"
                            strokeWidth="3"
                            strokeDasharray={`${dashboardData.profile_completion_percentage}, 100`}
                            strokeLinecap="round"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute font-semibold text-xs text-stone-800">
                          {dashboardData.profile_completion_percentage}%
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-stone-800">Profile complete</div>
                        <button
                          onClick={() => setCurrentPage("profile")}
                          className="text-[11px] text-[#594269] hover:underline flex items-center gap-1 font-medium pt-0.5"
                        >
                          Edit profile <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Actionable AI Insights */}
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#725884]" />
                      Suggested next steps
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(dashboardData.ai_insights || []).map((ins: any, i: number) => (
                      <Card key={i} className="flex flex-col justify-between gap-0 rounded-2xl border-stone-200/70 bg-study-lavender p-4 shadow-none even:bg-study-peach [&:nth-child(3)]:bg-study-sage">
                        <div className="space-y-2">
                          <h3 className="font-serif font-medium text-sm text-stone-900">{ins.title}</h3>
                          <details className="group">
                            <summary className="text-[11px] text-stone-400 cursor-pointer list-none select-none">
                              Details ▾
                            </summary>
                            <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">{ins.message}</p>
                          </details>
                        </div>
                        <div className="pt-3 border-t border-stone-100 mt-3">
                          <button
                            onClick={() => {
                              if (ins.action_target.includes("teammates")) setCurrentPage("teammates");
                              else if (ins.action_target.includes("projects")) setCurrentPage("projects");
                              else if (ins.action_target.includes("opportunities")) setCurrentPage("opportunities");
                              else setCurrentPage("profile");
                            }}
                            className="text-xs font-medium text-[#594269] hover:text-[#463451] flex items-center gap-1"
                          >
                            <span>{ins.action_text}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* 3. Teammate Matches Carousel (NO GPA SHOWN TO PEERS!) */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#6E8B74]" />
                        Teammate Synergies
                      </h2>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentPage("teammates")}
                      className="text-xs text-[#594269] hover:bg-[#ece5f3] rounded-full h-8"
                    >
                      Browse all peers <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>

                  {/* Interactive 2D Match Proximity Map (Closer = Better Match) */}
                  {(dashboardData.teammate_matches || []).length > 0 && (
                    <Card className="bg-white border-stone-200/80 rounded-2xl p-4 shadow-xs mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="text-xs font-medium text-stone-800">
                            AI Match Proximity Map
                          </span>
                          <p className="text-[11px] text-stone-400">
                            Dots closer to you are stronger matches • Hover for name, click to view profile
                          </p>
                        </div>
                        {hoveredPeer && (
                          <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-[11px]">
                            {hoveredPeer.student.name} • {hoveredPeer.compatibility_score}% Match
                          </Badge>
                        )}
                      </div>

                      <div className="relative w-full h-64 bg-[#f8f5ef] rounded-xl border border-stone-200/80 overflow-hidden flex items-center justify-center">
                        <svg className="w-full h-full" viewBox="-55 -55 110 110">
                          {/* Concentric proximity rings */}
                          <circle cx="0" cy="0" r="16" fill="none" stroke="#E7E5E4" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
                          <circle cx="0" cy="0" r="30" fill="none" stroke="#E7E5E4" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
                          <circle cx="0" cy="0" r="44" fill="none" stroke="#E7E5E4" strokeWidth="0.5" strokeDasharray="1.5 1.5" />

                          {/* Center node: You */}
                          <circle cx="0" cy="0" r="4.2" fill="#594269" stroke="#FFFFFF" strokeWidth="1" />
                          <text x="0" y="8" textAnchor="middle" fontSize="3.5" fill="#78716C" fontWeight="600">
                            You
                          </text>

                          {/* Peer nodes: closer = higher compatibility_score */}
                          {(dashboardData.teammate_matches || []).map((match: any, idx: number, arr: any[]) => {
                            const score = Math.max(40, Math.min(99, match.compatibility_score || 70));
                            const radius = 10 + ((100 - score) / 60) * 34; // 99% -> ~10, 40% -> ~44
                            const angle = (idx / Math.max(1, arr.length)) * 2 * Math.PI - Math.PI / 4;
                            const px = Math.cos(angle) * radius;
                            const py = Math.sin(angle) * radius;
                            const isHovered = hoveredPeer?.student?.usn === match.student?.usn;

                            return (
                              <g
                                key={match.student.usn}
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredPeer(match)}
                                onMouseLeave={() => setHoveredPeer(null)}
                                onClick={() => setSelectedPeer(match)}
                              >
                                <line
                                  x1="0"
                                  y1="0"
                                  x2={px}
                                  y2={py}
                                  stroke={isHovered ? "#375746" : "#E7E5E4"}
                                  strokeWidth={isHovered ? "0.6" : "0.35"}
                                />
                                <circle
                                  cx={px}
                                  cy={py}
                                  r={isHovered ? "4" : "3"}
                                  fill={isHovered ? "#594269" : "#375746"}
                                  stroke="#FFFFFF"
                                  strokeWidth="0.8"
                                />
                                <text
                                  x={px}
                                  y={py + 6.5}
                                  textAnchor="middle"
                                  fontSize="3.2"
                                  fill="#44403C"
                                  fontWeight={isHovered ? "700" : "500"}
                                >
                                  {match.student.name.split(" ")[0]}
                                </text>
                                <title>{`${match.student.name} (${match.student.branch}) — ${match.compatibility_score}% Match`}</title>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    </Card>
                  )}

                  {/* Peer Profile Modal (Click-to-view, NO GPA shown) */}
                  {selectedPeer && (
                    <div
                      className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4"
                      onClick={() => setSelectedPeer(null)}
                    >
                      <Card
                        className="bg-white border-stone-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-xs mb-1.5">
                              {selectedPeer.compatibility_score}% Compatibility
                            </Badge>
                            <h3 className="font-serif text-xl font-bold text-stone-900">
                              {selectedPeer.student.name}
                            </h3>
                            <p className="text-xs text-stone-500">
                              {selectedPeer.student.branch} • Year {selectedPeer.student.year}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPeer(null)}
                            className="text-stone-400 hover:text-stone-700 h-8 px-2"
                          >
                            ✕
                          </Button>
                        </div>

                        {selectedPeer.student.bio && (
                          <p className="text-xs text-stone-600 leading-relaxed">
                            {selectedPeer.student.bio}
                          </p>
                        )}

                        <div>
                          <div className="text-[11px] font-semibold uppercase text-stone-400 mb-1.5">
                            Technical Skills
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(selectedPeer.student.tech_skills || []).slice(0, 8).map((sk: string, i: number) => (
                              <Badge key={i} variant="secondary" className="bg-[#f8f5ef] text-stone-700 border border-stone-200 text-[11px]">
                                {sk}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {(selectedPeer.complementary_skills || []).length > 0 && (
                          <div>
                            <div className="text-[11px] font-semibold uppercase text-[#594269] mb-1.5">
                              Complementary Strengths
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedPeer.complementary_skills.slice(0, 5).map((sk: string, i: number) => (
                                <Badge key={i} className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] text-[11px]">
                                  +{sk}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="pt-2 flex gap-2">
                          <Button
                            onClick={() => {
                              setSelectedPeer(null);
                              setCurrentPage("teammates");
                            }}
                            className="w-full bg-[#594269] hover:bg-[#A35942] text-white text-xs rounded-xl"
                          >
                            Open in Teammate Synergies
                          </Button>
                        </div>
                      </Card>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {(dashboardData.teammate_matches || []).map((match: any) => {
                      const mStudent = match.student;
                      return (
                        <Card
                          key={mStudent.usn}
                          className="bg-white border-stone-200/80 rounded-2xl shadow-xs hover:border-stone-300 transition-all flex flex-col justify-between p-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-[11px] font-semibold">
                                {match.compatibility_score}% Synergy
                              </Badge>
                              <span className="text-[11px] text-stone-400 font-sans">{mStudent.branch}</span>
                            </div>

                            <div>
                              <h3 className="font-serif text-base font-medium text-stone-900">
                                {mStudent.name}
                              </h3>
                              <p className="text-[11px] text-stone-400 mt-0.5">
                                Year {mStudent.year} • Section {mStudent.section || "A"}
                              </p>
                            </div>

                            {/* Complementary Skills Badge */}
                            {(match.complementary_skills || []).length > 0 && (
                              <div className="p-2.5 rounded-xl bg-[#f8f5ef] border border-stone-200/60">
                                <span className="text-[10px] font-medium text-[#7C6F5A] flex items-center gap-1">
                                  <Layers className="w-3 h-3" /> Complementary:
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {match.complementary_skills.slice(0, 2).map((sk: string, i: number) => (
                                    <Badge key={i} className="text-[10px] bg-[#ece5f3] text-[#594269] border-[#ded1e8] font-normal">
                                      +{sk}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            <details className="group">
                              <summary className="text-[11px] font-medium text-[#594269] cursor-pointer list-none flex items-center gap-1 select-none">
                                <span>Why this match?</span>
                                <span className="text-[10px] group-open:rotate-180 transition-transform">▾</span>
                              </summary>
                              <p className="text-[11px] text-stone-500 mt-1.5 leading-relaxed">
                                {match.match_reasons?.[0] || "Compatible technical foundation"}
                              </p>
                            </details>
                          </div>

                          <div className="pt-3 border-t border-stone-100 mt-3">
                            <Button
                              size="sm"
                              onClick={() => setCurrentPage("teammates")}
                              className="w-full bg-[#f8f5ef] hover:bg-[#F3EFE9] text-stone-800 border border-stone-200/70 text-xs rounded-xl h-8 font-medium shadow-none"
                            >
                              View Synergy & Invite
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Projects & Opportunities Clean Study Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Recommended Projects */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-medium text-stone-900 flex items-center gap-2">
                        <FolderKanban className="w-4 h-4 text-[#7C6F5A]" />
                        Active Project Openings
                      </h3>
                      <button
                        onClick={() => setCurrentPage("projects")}
                        className="text-xs text-[#594269] hover:underline font-medium"
                      >
                        Explore all projects →
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(dashboardData.recommended_projects || []).map((proj: any) => (
                        <div
                          key={proj.project_id}
                          className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:border-stone-300 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <Badge className="bg-[#ece5f3] text-[#594269] border-[#dfd3e8] text-[10px] font-normal">
                              {proj.domain}
                            </Badge>
                            <span className="text-[#375746] font-medium text-xs">
                              {proj.open_positions} open slots
                            </span>
                          </div>
                          <div className="font-serif font-medium text-sm text-stone-900">{proj.title}</div>
                          <details className="group">
                            <summary className="text-[11px] text-stone-500 cursor-pointer list-none select-none">
                              Details ▾
                            </summary>
                          </details>
                          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-400">
                            <span>Lead: {proj.owner_name}</span>
                            <button
                              onClick={() => setCurrentPage("projects")}
                              className="text-stone-700 hover:text-stone-900 font-medium"
                            >
                              Learn more →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Curated Opportunities */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-medium text-stone-900 flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#5A6B7C]" />
                        Upcoming Hackathons & Deadlines
                      </h3>
                      <button
                        onClick={() => setCurrentPage("opportunities")}
                        className="text-xs text-[#594269] hover:underline font-medium"
                      >
                        All opportunities →
                      </button>
                    </div>

                    <div className="space-y-3">
                      {(dashboardData.recommended_opportunities || []).map((opp: any) => (
                        <div
                          key={opp.opportunity_id}
                          className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:border-stone-300 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <Badge className="bg-[#EFF2F5] text-[#4F6070] border-[#DCE2E8] text-[10px] font-normal uppercase">
                              {opp.type.replace("_", " ")}
                            </Badge>
                            <span className="text-stone-400 text-xs">{opp.organization}</span>
                          </div>
                          <div className="font-serif font-medium text-sm text-stone-900">{opp.title}</div>
                          <details className="group">
                            <summary className="text-[11px] text-stone-500 cursor-pointer list-none select-none">
                              Details ▾
                            </summary>
                          </details>
                          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-400">
                            <span className="text-[#594269]">
                              Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : "Ongoing"}
                            </span>
                            <button
                              onClick={() => setCurrentPage("opportunities")}
                              className="text-stone-700 hover:text-stone-900 font-medium"
                            >
                              View details →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4.5 Personalized Learning & Skill-Gap Roadmap */}
                {(dashboardData.learning_roadmap || []).length > 0 && (
                  <Card className="bg-white border-stone-200/80 rounded-2xl p-5 shadow-xs">
                    <CardHeader className="p-0 pb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="font-serif text-base font-medium text-stone-900 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#594269]" />
                            AI Personalized Learning & Skill-Gap Roadmap
                          </CardTitle>
                        </div>
                        <Badge className="bg-[#FAF5F0] text-[#594269] border-[#E8D5C4] text-[10px] font-medium">
                          AI Skill Gap
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(dashboardData.learning_roadmap || []).map((item: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#f8f5ef] border border-stone-200/80 flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-semibold text-sm text-stone-900">
                                {item.skill}
                              </span>
                              <span className="text-[11px] font-medium text-[#375746]">
                                Unlocks {item.demand_count} match{item.demand_count > 1 ? "es" : ""}
                              </span>
                            </div>
                            <div className="mt-2 space-y-1">
                              {(item.unlocked_items || []).map((u: any, uIdx: number) => (
                                <div key={uIdx} className="text-[11px] text-stone-500 truncate">
                                  • {u.type}: <span className="text-stone-700">{u.title}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-stone-200/70">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                              Peers on Campus with {item.skill}
                            </div>
                            {(item.peer_mentors || []).length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {item.peer_mentors.map((pm: any) => (
                                  <button
                                    key={pm.usn}
                                    onClick={() => setCurrentPage("teammates")}
                                    className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700 hover:border-[#594269] hover:text-[#594269] transition-colors"
                                  >
                                    {pm.name} ({pm.branch})
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[11px] text-stone-400">Emerging skill on campus</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* 5. Incoming Requests & Active Squads */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Requests */}
                  <Card className="bg-white border-stone-200/80 rounded-2xl p-5 shadow-xs">
                    <CardHeader className="p-0 pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="font-serif text-base font-medium text-stone-900 flex items-center gap-2">
                          <Bell className="w-4 h-4 text-[#725884]" />
                          Collaboration Requests
                        </CardTitle>
                        <Badge className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] text-xs font-normal">
                          {dashboardData.collaborations?.received_requests?.length || 0}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 space-y-3 pt-2">
                      {(!dashboardData.collaborations?.received_requests || dashboardData.collaborations.received_requests.length === 0) ? (
                        <p className="text-xs text-stone-400 py-3 text-center">No pending collaboration invitations.</p>
                      ) : (
                        dashboardData.collaborations.received_requests.map((req: any) => (
                          <div key={req.request_id} className="p-3.5 rounded-xl bg-[#f8f5ef] border border-stone-200/70 flex items-center justify-between text-xs">
                            <div>
                              <div className="font-medium text-stone-900">{req.sender_name} ({req.sender_branch})</div>
                              <div className="text-stone-500 mt-0.5">{req.message}</div>
                            </div>
                            {req.status === "pending" ? (
                              <div className="flex gap-1.5 shrink-0 ml-3">
                                <Button
                                  size="sm"
                                  onClick={() => handleRespondRequest(req.request_id, "accepted")}
                                  className="bg-stone-900 hover:bg-stone-800 text-white text-xs h-7 px-3 rounded-lg"
                                >
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRespondRequest(req.request_id, "rejected")}
                                  className="border-stone-200 text-stone-600 text-xs h-7 px-2.5 rounded-lg"
                                >
                                  Decline
                                </Button>
                              </div>
                            ) : (
                              <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-[10px]">
                                {req.status}
                              </Badge>
                            )}
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  {/* Active Collaborations */}
                  <Card className="bg-white border-stone-200/80 rounded-2xl p-5 shadow-xs">
                    <CardHeader className="p-0 pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="font-serif text-base font-medium text-stone-900 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-[#6E8B74]" />
                          Active Team Collaborations
                        </CardTitle>
                        <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-xs font-normal">
                          {dashboardData.collaborations?.active?.length || 0} Active
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 space-y-3 pt-2">
                      {(!dashboardData.collaborations?.active || dashboardData.collaborations.active.length === 0) ? (
                        <p className="text-xs text-stone-400 py-3 text-center">No active team collaborations yet.</p>
                      ) : (
                        dashboardData.collaborations.active.map((col: any) => (
                          <div key={col.request_id} className="p-3 rounded-xl bg-[#f8f5ef] border border-stone-200/70 flex items-center justify-between text-xs">
                            <div>
                              <div className="font-medium text-stone-900">{col.partner_name}</div>
                              <div className="text-stone-500">{col.project_title || "Direct Collaboration"}</div>
                            </div>
                            <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-[10px]">
                              Collaborating
                            </Badge>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* VIEW 2: FIND TEAMMATES */}
            {currentPage === "teammates" && <FindTeammates usn={usn} />}

            {/* VIEW 3: PROJECTS DISCOVERY */}
            {currentPage === "projects" && <StudentProjects usn={usn} />}

            {/* VIEW 4: OPPORTUNITIES PORTAL */}
            {currentPage === "opportunities" && <OpportunitiesPortal usn={usn} />}

            {/* VIEW 5: COLLABORATION REQUESTS */}
            {currentPage === "collaborations" && (
              <div className="space-y-6 max-w-4xl">
                <div>
                  <h2 className="study-heading text-stone-900">Requests</h2>
                </div>

                <div className="space-y-4">
                  {(dashboardData?.collaborations?.received_requests || []).map((req: any) => (
                    <Card key={req.request_id} className="bg-white border-stone-200/80 rounded-2xl p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <div className="font-serif font-medium text-sm text-stone-900">
                            {req.sender_name} ({req.sender_branch} Year {req.sender_year})
                          </div>
                          <div className="text-stone-500 mt-1">{req.message}</div>
                          {req.project_title && (
                            <div className="text-[#594269] mt-1 font-medium">Project: {req.project_title}</div>
                          )}
                        </div>
                        {req.status === "pending" ? (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleRespondRequest(req.request_id, "accepted")}
                              className="bg-stone-900 hover:bg-stone-800 text-white text-xs rounded-xl"
                            >
                              Accept Invitation
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRespondRequest(req.request_id, "rejected")}
                              className="border-stone-200 text-stone-600 text-xs rounded-xl"
                            >
                              Decline
                            </Button>
                          </div>
                        ) : (
                          <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-[10px] capitalize">
                            {req.status}
                          </Badge>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 6: MY PROFILE */}
            {currentPage === "profile" && <StudentProfile usn={usn} />}
          </>
        )}
      </main>

      {/* Aesthetic Minimal Footer */}
      <footer className="px-8 py-5 border-t border-stone-200/60 bg-white/40 text-center text-xs text-stone-400">
        CampusConnect • Focused on peer synergy & academic discovery
      </footer>
    </div>
  );
}
