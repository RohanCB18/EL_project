"use client";

import { SkillMap, type AxisLoadings } from "@/features/skill-map/skill-map";
import { SimulationLab } from "@/features/simulation/simulation-lab";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Users,
  Sparkles,
  FolderKanban,
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  Search,
  BarChart3,
  Network,
  Cpu,
  ShieldCheck,
  Send,
  LogOut,
  Layers,
  FlaskConical,
  GraduationCap
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  fetchAdminOverview,
  fetchAdminClusters,
  recomputeClusters,
  formIntelligentTeams,
  saveFinalizedTeam,
  fetchSavedTeams,
  fetchSkillAnalytics,
  fetchEcosystemAnalytics,
  fetchCampusAiInsights,
  fetchEmergingCommunities,
  fetchAdminStudents,
  postAnnouncement
} from "@/lib/admin";

const CHART_COLORS = [
  "#594269", // terracotta
  "#375746", // sage green
  "#D97706", // warm amber
  "#4f617f", // classic cobalt
  "#7C3AED", // iris purple
  "#059669", // emerald
  "#DB2777", // rose
  "#0891B2"  // cyan
];

type AdminTab =
  | "overview"
  | "clustering"
  | "simulation"
  | "group_formation"
  | "skill_analytics"
  | "ecosystem"
  | "ai_insights"
  | "communities"
  | "students"
  | "announcements";

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);

  // Data states
  const [overview, setOverview] = useState<any>(null);
  const [clusters, setClusters] = useState<any[]>([]);
  const [explainedVariance, setExplainedVariance] = useState<[number, number]>([0, 0]);
  const [axisLoadings, setAxisLoadings] = useState<AxisLoadings>([[], []]);
  const [skillAnalytics, setSkillAnalytics] = useState<any>(null);
  const [ecosystem, setEcosystem] = useState<any>(null);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [communities, setCommunities] = useState<any[]>([]);
  const [bridgeStudents, setBridgeStudents] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [savedTeams, setSavedTeams] = useState<any[]>([]);

  // Team formation form states
  const [formationDomain, setFormationDomain] = useState("AI/ML");
  const [teamSize, setTeamSize] = useState(4);
  const [minCompat, setMinCompat] = useState(75);
  const [generatedTeams, setGeneratedTeams] = useState<any[]>([]);
  const [generatingTeams, setGeneratingTeams] = useState(false);

  // Student search filter
  const [studentSearch, setStudentSearch] = useState("");

  // Announcement form
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [announcementCategory, setAnnouncementCategory] = useState("general");

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [
        overviewData,
        clusterData,
        skillData,
        ecoData,
        insightsData,
        commData,
        studentData,
        teamsData
      ] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminClusters(),
        fetchSkillAnalytics(),
        fetchEcosystemAnalytics(),
        fetchCampusAiInsights(),
        fetchEmergingCommunities(),
        fetchAdminStudents(),
        fetchSavedTeams()
      ]);

      setOverview(overviewData);
      setClusters(clusterData.clusters || []);
      setExplainedVariance(clusterData.explained_variance ?? [0, 0]);
      setAxisLoadings(clusterData.axis_loadings ?? [[], []]);
      setSkillAnalytics(skillData);
      setEcosystem(ecoData);
      setAiInsights(insightsData);
      setCommunities(commData.communities || []);
      setBridgeStudents(commData.bridge_students || []);
      setStudents(studentData);
      setSavedTeams(teamsData);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecluster = async (k: number = 6) => {
    try {
      setLoading(true);
      const res = await recomputeClusters(k);
      setClusters(res.clusters || []);
      setExplainedVariance(res.explained_variance ?? [0, 0]);
      setAxisLoadings(res.axis_loadings ?? [[], []]);
    } catch (err) {
      console.error("Recluster failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTeams = async () => {
    try {
      setGeneratingTeams(true);
      const res = await formIntelligentTeams({
        domain: formationDomain,
        teamSize,
        minCompatibility: minCompat
      });
      if (res.success) {
        setGeneratedTeams(res.teams || []);
      } else {
        alert(res.message || "Could not form teams with current filters");
      }
    } catch (err) {
      console.error("Team generation error:", err);
    } finally {
      setGeneratingTeams(false);
    }
  };

  const handleSaveTeam = async (team: any) => {
    try {
      await saveFinalizedTeam(team);
      alert(`Team "${team.team_name}" finalized and saved successfully!`);
      const updated = await fetchSavedTeams();
      setSavedTeams(updated);
    } catch (err) {
      console.error("Failed to save team:", err);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementContent) return;
    try {
      await postAnnouncement(announcementTitle, announcementContent, announcementCategory);
      setAnnouncementTitle("");
      setAnnouncementContent("");
      alert("Campus announcement broadcasted successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to publish announcement");
    }
  };

  const tooltipStyle = {
    backgroundColor: "#FFFFFF",
    borderColor: "#E7E5E4",
    borderRadius: 10,
    color: "#292524",
    fontSize: 12,
    boxShadow: "0 4px 12px -2px rgba(0, 0, 0, 0.08)"
  };

  return (
    <div className="study-canvas flex min-h-screen flex-col text-stone-800">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-study-plum text-white">
            <BrainCircuit className="size-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-tight font-bold text-stone-900 text-lg">
                CampusConnect
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="border-stone-300 text-stone-600 hover:text-stone-900 hover:bg-[#f0ebe7] text-xs gap-1.5 rounded-xl"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <nav aria-label="Admin navigation" className="flex w-full shrink-0 gap-1 overflow-x-auto border-b border-stone-200 bg-white/85 p-3 md:block md:w-52 md:space-y-1 md:overflow-visible md:border-b-0 md:border-r md:p-4">

          {[
            { id: "overview", label: "Overview", icon: BarChart3 },
            { id: "clustering", label: "Clusters", icon: Network },
            { id: "simulation", label: "Simulation Lab", icon: FlaskConical },
            { id: "group_formation", label: "Teams", icon: Users },
            { id: "skill_analytics", label: "Skills", icon: Cpu },
            { id: "ecosystem", label: "Projects", icon: FolderKanban },
            { id: "ai_insights", label: "Insights", icon: Lightbulb },
            { id: "communities", label: "Communities", icon: Sparkles },
            { id: "students", label: "Students", icon: ShieldCheck },
            { id: "announcements", label: "Announcements", icon: Send }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-medium transition-colors md:w-full ${
                  isActive
                    ? "bg-study-lavender text-study-plum font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon className="size-4 text-study-plum" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Dynamic Content Area */}
        <main className="w-full min-w-0 max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === "simulation" ? <SimulationLab /> : loading ? (
            <div className="space-y-4">
              <div className="h-12 bg-stone-200/60 rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-32 bg-stone-200/60 rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* ================= TAB 1: OVERVIEW ================= */}
              {activeTab === "overview" && overview && (
                <div className="space-y-6">
                  <div>
                    <h2 className="study-heading text-stone-900">
                      Campus overview
                    </h2>
                  </div>

                  {/* Top Key Metric Cards */}
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 [&>[data-slot=card]]:bg-study-lavender [&>[data-slot=card]:nth-child(2)]:bg-study-peach [&>[data-slot=card]:nth-child(3)]:bg-study-sage [&>[data-slot=card]:nth-child(4)]:bg-white">
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-stone-500 font-medium">Registered Students</span>
                          <Users className="w-4 h-4 text-[#594269]" />
                        </div>
                        <div className="text-2xl font-serif font-bold text-stone-900 mt-2">
                          {overview.metrics.total_registered_students}
                        </div>
                        <div className="text-xs text-[#375746] mt-1 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{overview.metrics.active_students} active for matching</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-stone-500 font-medium">Seeking Teammates</span>
                          <Sparkles className="w-4 h-4 text-amber-500" />
                        </div>
                        <div className="text-2xl font-serif font-bold text-amber-600 mt-2">
                          {overview.metrics.students_seeking_teammates}
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                          {Math.round(
                            (overview.metrics.students_seeking_teammates /
                              (overview.metrics.total_registered_students || 1)) *
                              100
                          )}
                          % of student body
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-stone-500 font-medium">Projects & Openings</span>
                          <FolderKanban className="w-4 h-4 text-[#4f617f]" />
                        </div>
                        <div className="text-2xl font-serif font-bold text-stone-900 mt-2">
                          {overview.metrics.total_projects}
                        </div>
                        <div className="text-xs text-[#4f617f] mt-1 font-medium">
                          {overview.metrics.total_unfilled_positions} open team slots
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-stone-500 font-medium">Active Collaborations</span>
                          <TrendingUp className="w-4 h-4 text-[#375746]" />
                        </div>
                        <div className="text-2xl font-serif font-bold text-[#375746] mt-2">
                          {overview.metrics.active_collaborations}
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                          {overview.metrics.pending_collaboration_requests} pending requests
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Secondary Metrics & Academic Proximity */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-stone-700">
                          Profile Completeness
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-serif font-bold text-[#594269]">
                          {overview.metrics.profile_completion_rate}%
                        </div>
                        <div className="w-full bg-[#EFE9E0] h-2 rounded-full mt-3 overflow-hidden">
                          <div
                            className="bg-[#594269] h-full rounded-full transition-all"
                            style={{ width: `${overview.metrics.profile_completion_rate}%` }}
                          />
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                          Students with verified technical stacks, bios, and project portfolios.
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-stone-700">
                          Average Academic CGPA
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-serif font-bold text-stone-800">
                          {overview.metrics.average_cgpa}
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                          Overall institutional CGPA across registered undergraduate engineering departments.
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-stone-700">
                          Average Experiential Learning Marks
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-serif font-bold text-[#375746]">
                          {overview.metrics.average_el_marks} / 100
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                          Average institutional score across Experiential Learning project evaluations.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Visual Analytics Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Branch Distribution */}
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Students by department
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={overview.branch_distribution || []}>
                              <XAxis dataKey="branch" stroke="#786b74" fontSize={11} />
                              <YAxis stroke="#786b74" fontSize={11} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="count" fill="#594269" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Popular Technical Domains */}
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Popular domains
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={(overview.popular_domains || []).slice(0, 6)} layout="vertical">
                              <XAxis type="number" stroke="#786b74" fontSize={11} />
                              <YAxis dataKey="name" type="category" stroke="#786b74" fontSize={11} width={120} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="count" fill="#375746" radius={[0, 6, 6, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* AIML Cluster Size & Seeking-Teams Breakdown + Cluster Avg CGPA */}
                  {clusters.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                        <CardHeader>
                          <CardTitle className="text-base font-serif font-semibold text-stone-900">
                            Students by cluster
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={clusters}>
                                <XAxis dataKey="dominant_domain" stroke="#786b74" fontSize={11} />
                                <YAxis stroke="#786b74" fontSize={11} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="student_count" name="Total Students" fill="#594269" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="seeking_collaborators_count" name="Seeking Teams" fill="#D97706" radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                        <CardHeader>
                          <CardTitle className="text-base font-serif font-semibold text-stone-900">
                            Average CGPA by cluster
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={clusters}>
                                <XAxis dataKey="dominant_domain" stroke="#786b74" fontSize={11} />
                                <YAxis stroke="#786b74" fontSize={11} domain={[6, 10]} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="avg_cgpa" name="Avg CGPA" fill="#375746" radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl md:col-span-2">
                        <CardHeader>
                          <CardTitle className="text-base font-serif font-semibold text-stone-900">
                            Cluster sizes
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={clusters}
                                  dataKey="student_count"
                                  nameKey="name"
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={55}
                                  outerRadius={90}
                                  paddingAngle={3}
                                >
                                  {clusters.map((_: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* ================= TAB 2: AI CLUSTERING ================= */}
              {activeTab === "clustering" && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                        Student skill map
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleRecluster(6)}
                        className="bg-study-plum text-white text-xs gap-1.5 rounded-xl shadow-xs hover:bg-stone-800"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Recompute clusters
                      </Button>
                    </div>
                  </div>

                  <SkillMap clusters={clusters} variance={explainedVariance} axisLoadings={axisLoadings} />
                </div>
              )}

              {/* ================= TAB 3: INTELLIGENT GROUP FORMATION ================= */}
              {activeTab === "group_formation" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Intelligent Student Group Formation
                    </h2>
                  </div>

                  {/* Formation Controls Card */}
                  <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                      <div>
                        <Label className="text-xs text-stone-600 font-medium">Target Project Domain</Label>
                        <select
                          value={formationDomain}
                          onChange={e => setFormationDomain(e.target.value)}
                          className="w-full mt-1.5 bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:border-[#594269] outline-none"
                        >
                          <option value="AI/ML">AI / Machine Learning</option>
                          <option value="Generative AI & NLP">Generative AI & NLP</option>
                          <option value="Cybersecurity">Cybersecurity & Defense</option>
                          <option value="Cloud Computing">Cloud & DevOps Systems</option>
                          <option value="IoT">IoT & Smart Embedded Nodes</option>
                          <option value="Blockchain">Blockchain & Web3 dApps</option>
                          <option value="Web Development">Full Stack Web Engineering</option>
                        </select>
                      </div>

                      <div>
                        <Label className="text-xs text-stone-600 font-medium">Squad Size (Students)</Label>
                        <select
                          value={teamSize}
                          onChange={e => setTeamSize(parseInt(e.target.value, 10))}
                          className="w-full mt-1.5 bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:border-[#594269] outline-none"
                        >
                          <option value="2">2 Members (Pairs)</option>
                          <option value="3">3 Members (Trios)</option>
                          <option value="4">4 Members (Standard Capstone)</option>
                          <option value="5">5 Members (Extended Project)</option>
                          <option value="6">6 Members (Hackathon Delegation)</option>
                        </select>
                      </div>

                      <div>
                        <Label className="text-xs text-stone-600 font-medium">
                          Minimum Compatibility ({minCompat}%)
                        </Label>
                        <input
                          type="range"
                          min="60"
                          max="95"
                          value={minCompat}
                          onChange={e => setMinCompat(parseInt(e.target.value, 10))}
                          className="w-full mt-3 accent-[#594269]"
                        />
                      </div>

                      <div className="flex items-end">
                        <Button
                          onClick={handleGenerateTeams}
                          disabled={generatingTeams}
                          className="w-full bg-[#594269] hover:bg-[#A35942] text-white text-xs gap-1.5 rounded-xl shadow-xs h-10"
                        >
                          <Sparkles className="w-4 h-4" />
                          {generatingTeams ? "Synthesizing Teams..." : "Generate AI Balanced Teams"}
                        </Button>
                      </div>
                    </div>
                  </Card>

                  {/* Generated Teams Grid */}
                  {generatedTeams.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-serif font-bold text-stone-900">Suggested teams</h3>
                        <Badge className="bg-[#375746]/10 text-[#375746] border-[#375746]/20">
                          {generatedTeams.length} Squads Assembled
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {generatedTeams.map((team, idx) => (
                          <Card
                            key={idx}
                            className="bg-white border-stone-200/80 shadow-xs rounded-2xl flex flex-col justify-between"
                          >
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <Badge className="bg-[#594269]/10 text-[#594269] border-[#594269]/20 text-xs">
                                  {team.domain}
                                </Badge>
                                <span className="text-xs font-bold text-[#375746]">
                                  {team.compatibility_score}% Compatibility
                                </span>
                              </div>
                              <CardTitle className="text-lg font-serif font-bold text-stone-900 mt-1">
                                {team.team_name}
                              </CardTitle>
                              <CardDescription className="text-xs text-stone-600 mt-1 leading-relaxed">
                                {team.rationale}
                              </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-4">
                              {/* Member roles */}
                              <div className="space-y-2">
                                {(team.members || []).map((m: any, mIdx: number) => (
                                  <div
                                    key={mIdx}
                                    className="p-2.5 rounded-xl bg-[#f8f5ef] border border-stone-200/70 flex items-center justify-between text-xs"
                                  >
                                    <div>
                                      <span className="font-semibold text-stone-900">{m.name}</span>
                                      <span className="text-stone-500 ml-1.5">
                                        ({m.branch} Yr {m.year})
                                      </span>
                                      <div className="text-[11px] text-[#594269] mt-0.5">{m.role}</div>
                                    </div>
                                    <div className="text-right">
                                      <span className="text-[11px] text-stone-500">{m.key_contribution}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Skill coverage */}
                              <div>
                                <span className="text-[11px] font-semibold text-stone-500 uppercase">
                                  Combined Skill Coverage:
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {(team.skill_coverage || []).map((sk: string, i: number) => (
                                    <Badge
                                      key={i}
                                      variant="secondary"
                                      className="bg-[#f0ebe7] text-stone-700 text-[10px] border-none"
                                    >
                                      {sk}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                                <span className="text-xs text-stone-500">Avg CGPA: {team.avg_cgpa}</span>
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveTeam(team)}
                                  className="bg-[#375746] hover:bg-[#3F5E44] text-white text-xs gap-1 rounded-xl shadow-xs"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Finalize & Save Squad
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Previously Finalized Teams */}
                  {savedTeams.length > 0 && (
                    <div className="pt-6 border-t border-stone-200 space-y-4">
                      <h3 className="text-lg font-serif font-bold text-stone-900">
                        Finalized Campus Squads ({savedTeams.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {savedTeams.map((st, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <Badge className="bg-[#375746]/10 text-[#375746] border-[#375746]/20">
                                Finalized
                              </Badge>
                              <span className="text-stone-500">{st.domain}</span>
                            </div>
                            <div className="font-serif font-bold text-stone-900 text-sm mt-2">
                              {st.team_name}
                            </div>
                            <div className="text-xs text-stone-500 mt-1 line-clamp-2">
                              {st.rationale}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ================= TAB 4: SKILL GAP ANALYTICS ================= */}
              {activeTab === "skill_analytics" && skillAnalytics && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Campus Technical Skill Analytics & Gap Intelligence
                    </h2>
                  </div>

                  {/* Actionable Skill Gaps Alerts */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-stone-600 uppercase tracking-wider">
                      Detected Skill Gaps & Institutional Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(skillAnalytics.skill_gaps || []).map((gap: any, i: number) => (
                        <Card key={i} className="bg-white border-amber-200 shadow-xs rounded-2xl">
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                              <Badge className="bg-amber-100 text-amber-800 border-amber-200 uppercase text-[10px]">
                                {gap.severity} Priority Gap
                              </Badge>
                              <AlertTriangle className="w-4 h-4 text-amber-500" />
                            </div>
                            <CardTitle className="text-base font-serif font-bold text-stone-900 mt-1.5">
                              {gap.skill}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2.5 text-xs text-stone-600">
                            <details className="group">
                              <summary className="text-[11px] font-medium text-[#594269] cursor-pointer list-none select-none">
                                View Insight & Action ▾
                              </summary>
                              <div className="mt-2 space-y-2">
                                <p>{gap.insight}</p>
                                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900">
                                  <span className="font-semibold text-amber-950">Recommendation: </span>
                                  {gap.recommendation}
                                </div>
                              </div>
                            </details>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Languages & Frameworks Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Programming Language Prevalence
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={skillAnalytics.top_languages || []}>
                              <XAxis dataKey="name" stroke="#786b74" fontSize={11} />
                              <YAxis stroke="#786b74" fontSize={11} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="percentage" fill="#594269" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Top Technical Skills & Frameworks
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={(skillAnalytics.top_skills || []).slice(0, 8)}
                              layout="vertical"
                            >
                              <XAxis type="number" stroke="#786b74" fontSize={11} />
                              <YAxis
                                dataKey="name"
                                type="category"
                                stroke="#786b74"
                                fontSize={11}
                                width={110}
                              />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="percentage" fill="#375746" radius={[0, 6, 6, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Skill Supply vs. Demand Comparison */}
                  {(skillAnalytics.top_skills || []).length > 0 && (
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Campus Skill Supply vs. Project & Opportunity Demand
                        </CardTitle>
                        <CardDescription className="text-xs text-stone-500">
                          Compare requested skills with student supply.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={(skillAnalytics.top_skills || []).slice(0, 8).map((sk: any) => ({
                                name: sk.name,
                                supply: sk.percentage || 0,
                                demand: Math.min(100, (sk.demand_count || 1) * 18)
                              }))}
                            >
                              <XAxis dataKey="name" stroke="#786b74" fontSize={11} />
                              <YAxis stroke="#786b74" fontSize={11} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="supply" name="Student Supply (%)" fill="#375746" radius={[6, 6, 0, 0]} />
                              <Bar dataKey="demand" name="Project/Opp Demand Index" fill="#594269" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Rare & Emerging Skills */}
                  <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                    <CardHeader>
                      <CardTitle className="text-base font-serif font-semibold text-stone-900">
                        Rare & Underrepresented Technical Skills
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {(skillAnalytics.rare_skills || []).map((sk: any, i: number) => (
                          <div
                            key={i}
                            className="px-3 py-1.5 rounded-xl bg-[#f8f5ef] border border-stone-200 flex items-center gap-2 text-xs"
                          >
                            <span className="text-stone-800 font-medium">{sk.name}</span>
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-white text-stone-600 border-stone-300"
                            >
                              {sk.student_count} student
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* ================= TAB 5: ECOSYSTEM ANALYTICS ================= */}
              {activeTab === "ecosystem" && ecosystem && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Project & Opportunity Ecosystem Analytics
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Projects by Domain */}
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Projects by Domain
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ecosystem.projects_by_domain || []}>
                              <XAxis dataKey="domain" stroke="#786b74" fontSize={11} />
                              <YAxis stroke="#786b74" fontSize={11} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="count" fill="#4f617f" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Opportunities by Type */}
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <CardTitle className="text-base font-serif font-semibold text-stone-900">
                          Opportunities by Category
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={ecosystem.opportunities_by_type || []}
                              layout="vertical"
                            >
                              <XAxis type="number" stroke="#786b74" fontSize={11} />
                              <YAxis
                                dataKey="type"
                                type="category"
                                stroke="#786b74"
                                fontSize={11}
                                width={120}
                              />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="count" fill="#059669" radius={[0, 6, 6, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Projects Needing Teammates */}
                  <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                    <CardHeader>
                      <CardTitle className="text-base font-serif font-semibold text-stone-900">
                        Projects Needing Teammates
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(ecosystem.projects_needing_teammates || []).map((p: any) => (
                          <div
                            key={p.project_id}
                            className="p-4 rounded-2xl bg-[#f8f5ef] border border-stone-200/80"
                          >
                            <div className="flex items-center justify-between">
                              <Badge className="bg-[#594269]/10 text-[#594269] border-[#594269]/20 text-xs">
                                {p.domain}
                              </Badge>
                              <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                                {p.open_positions} Positions Open
                              </Badge>
                            </div>
                            <h4 className="font-serif font-bold text-stone-900 text-sm mt-2">{p.title}</h4>
                            <p className="text-xs text-stone-600 mt-1 line-clamp-2">{p.description}</p>
                            <div className="flex flex-wrap gap-1 mt-3">
                              {(p.required_skills || []).map((sk: string, i: number) => (
                                <Badge
                                  key={i}
                                  variant="outline"
                                  className="text-[10px] bg-white text-stone-700 border-stone-200"
                                >
                                  {sk}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* ================= TAB 6: AI CAMPUS INSIGHTS ================= */}
              {activeTab === "ai_insights" && aiInsights && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      AI-Generated Campus Insights
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(aiInsights.insights || []).map((ins: any) => (
                      <Card
                        key={ins.id}
                        className="bg-white border-stone-200/80 shadow-xs rounded-2xl"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <Badge className="bg-[#594269]/10 text-[#594269] border-[#594269]/20 text-xs font-medium">
                              {ins.badge}
                            </Badge>
                            <Lightbulb className="w-4 h-4 text-amber-500" />
                          </div>
                          <CardTitle className="text-base font-serif font-bold text-stone-900 mt-2">
                            {ins.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs leading-relaxed">
                          <details className="group">
                            <summary className="text-[11px] font-medium text-[#594269] cursor-pointer list-none select-none">
                              View Analysis & Next Step ▾
                            </summary>
                            <div className="mt-2 space-y-2.5">
                              <p className="text-stone-600">{ins.description}</p>
                              <div className="p-3 rounded-xl bg-[#f8f5ef] border border-stone-200 text-stone-700">
                                <span className="font-semibold text-stone-900">Actionable Next Step: </span>
                                {ins.actionable_recommendation}
                              </div>
                            </div>
                          </details>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Cross-Cluster Bridge Students */}
                  {bridgeStudents.length > 0 && (
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-base font-serif font-semibold text-stone-900">
                              Cross-Cluster Bridge Students
                            </CardTitle>
                          </div>
                          <Badge className="bg-[#594269]/10 text-[#594269] border-[#594269]/20 text-xs">
                            AI Bridge Detection
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {bridgeStudents.map((bs: any) => (
                            <div
                              key={bs.usn}
                              className="p-4 rounded-xl bg-[#f8f5ef] border border-stone-200/80 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm text-stone-900">{bs.name}</span>
                                <span className="text-xs font-bold text-[#375746]">
                                  {bs.bridge_score}% Bridge
                                </span>
                              </div>
                              <div className="text-xs text-stone-500">
                                {bs.branch} • Year {bs.year}
                              </div>
                              <div className="text-[11px] text-stone-700 pt-1 border-t border-stone-200/60">
                                Bridges <span className="font-semibold text-[#594269]">{bs.primary_cluster}</span> &{" "}
                                <span className="font-semibold text-[#375746]">{bs.secondary_cluster}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* ================= TAB 7: EMERGING COMMUNITIES ================= */}
              {activeTab === "communities" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Emerging Communities & Cross-Discipline Guilds
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {communities.map((comm: any) => (
                      <Card
                        key={comm.id}
                        className="bg-white border-stone-200/80 shadow-xs rounded-2xl flex flex-col justify-between"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <Badge className="bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/20 text-xs">
                              {comm.lead_domain}
                            </Badge>
                            <span className="text-xs font-bold text-[#375746]">
                              {comm.confidence_score}% Confidence
                            </span>
                          </div>
                          <CardTitle className="text-base font-serif font-bold text-stone-900 mt-2">
                            {comm.name}
                          </CardTitle>
                          <CardDescription className="text-xs text-stone-600 mt-1">
                            {comm.description}
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-3 pt-0">
                          <details className="group">
                            <summary className="text-[11px] font-medium text-[#594269] cursor-pointer list-none select-none">
                              View Champions & Action ▾
                            </summary>
                            <div className="mt-2.5 space-y-3">
                              <div>
                                <span className="text-[11px] font-semibold text-stone-500 uppercase">
                                  Core Champions:
                                </span>
                                <div className="mt-1 space-y-1">
                                  {(comm.key_members || []).map((km: string, idx: number) => (
                                    <div
                                      key={idx}
                                      className="text-xs text-stone-700 flex items-center gap-1.5"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#594269]" />
                                      <span>{km}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="p-2.5 rounded-xl bg-[#f8f5ef] border border-stone-200 text-xs text-stone-600">
                                <span className="text-stone-900 font-medium">Administrative Action: </span>
                                {comm.suggested_action}
                              </div>
                            </div>
                          </details>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Cross-Cluster Bridge Students */}
                  {bridgeStudents.length > 0 && (
                    <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-base font-serif font-semibold text-stone-900">
                              Cross-Cluster Bridge Students
                            </CardTitle>
                          </div>
                          <Badge className="bg-[#594269]/10 text-[#594269] border-[#594269]/20 text-xs">
                            AI Bridge Detection
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {bridgeStudents.map((bs: any) => (
                            <div
                              key={bs.usn}
                              className="p-4 rounded-xl bg-[#f8f5ef] border border-stone-200/80 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm text-stone-900">{bs.name}</span>
                                <span className="text-xs font-bold text-[#375746]">
                                  {bs.bridge_score}% Bridge
                                </span>
                              </div>
                              <div className="text-xs text-stone-500">
                                {bs.branch} • Year {bs.year}
                              </div>
                              <div className="text-[11px] text-stone-700 pt-1 border-t border-stone-200/60">
                                Bridges <span className="font-semibold text-[#594269]">{bs.primary_cluster}</span> &{" "}
                                <span className="font-semibold text-[#375746]">{bs.secondary_cluster}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* ================= TAB 8: STUDENTS REGISTRY ================= */}
              {activeTab === "students" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Student Population Registry
                    </h2>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <Input
                        placeholder="Search student by name, USN, or skills..."
                        value={studentSearch}
                        onChange={e => setStudentSearch(e.target.value)}
                        className="pl-9 bg-white border-stone-300 text-stone-900 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Student Table */}
                  <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#f0ebe7] text-stone-600 border-b border-stone-200">
                          <tr>
                            <th className="px-4 py-3 font-semibold">Student Name / USN</th>
                            <th className="px-4 py-3 font-semibold">Dept / Year</th>
                            <th className="px-4 py-3 font-semibold">CGPA</th>
                            <th className="px-4 py-3 font-semibold">EL Marks</th>
                            <th className="px-4 py-3 font-semibold">Technical Skills</th>
                            <th className="px-4 py-3 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {students
                            .filter(s => {
                              if (!studentSearch.trim()) return true;
                              const q = studentSearch.toLowerCase();
                              return (
                                s.name?.toLowerCase().includes(q) ||
                                s.usn?.toLowerCase().includes(q) ||
                                (s.tech_skills || []).some((sk: string) => sk.toLowerCase().includes(q))
                              );
                            })
                            .map(student => (
                              <tr key={student.usn} className="hover:bg-[#f8f5ef] transition-colors">
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-stone-900">{student.name}</div>
                                  <div className="text-[11px] text-stone-500 font-mono">{student.usn}</div>
                                </td>
                                <td className="px-4 py-3 text-stone-600">
                                  {student.branch} • Year {student.year}
                                </td>
                                <td className="px-4 py-3 text-stone-900 font-semibold">
                                  {student.cgpa}
                                </td>
                                <td className="px-4 py-3 text-[#375746] font-semibold">
                                  {student.average_el_marks}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex flex-wrap gap-1 max-w-xs">
                                    {(student.tech_skills || []).slice(0, 3).map((sk: string, i: number) => (
                                      <Badge
                                        key={i}
                                        variant="outline"
                                        className="text-[10px] bg-white border-stone-200 text-stone-700"
                                      >
                                        {sk}
                                      </Badge>
                                    ))}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  {student.is_looking_for_teammates ? (
                                    <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px]">
                                      Seeking Teammates
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="secondary"
                                      className="bg-[#f0ebe7] text-stone-500 text-[10px] border-none"
                                    >
                                      Team Formed
                                    </Badge>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}

              {/* ================= TAB 9: ANNOUNCEMENTS ================= */}
              {activeTab === "announcements" && (
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h2 className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                      Campus Announcements Broadcast
                    </h2>
                  </div>

                  <Card className="bg-white border-stone-200/80 shadow-xs rounded-2xl p-6">
                    <form onSubmit={handlePostAnnouncement} className="space-y-4">
                      <div>
                        <Label className="text-xs text-stone-600 font-medium">Announcement Title</Label>
                        <Input
                          placeholder="e.g. Smart India Hackathon internal nominations open"
                          value={announcementTitle}
                          onChange={e => setAnnouncementTitle(e.target.value)}
                          className="mt-1.5 bg-white border-stone-300 text-stone-900 rounded-xl"
                          required
                        />
                      </div>

                      <div>
                        <Label className="text-xs text-stone-600 font-medium">Category</Label>
                        <select
                          value={announcementCategory}
                          onChange={e => setAnnouncementCategory(e.target.value)}
                          className="w-full mt-1.5 bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:border-[#594269] outline-none"
                        >
                          <option value="general">General Notice</option>
                          <option value="hackathons">Hackathons & Competitions</option>
                          <option value="projects">Experiential Learning Projects</option>
                          <option value="workshops">Workshops & Seminars</option>
                        </select>
                      </div>

                      <div>
                        <Label className="text-xs text-stone-600 font-medium">Message Content</Label>
                        <textarea
                          rows={4}
                          placeholder="Write the full announcement message..."
                          value={announcementContent}
                          onChange={e => setAnnouncementContent(e.target.value)}
                          className="w-full mt-1.5 bg-white border border-stone-300 rounded-xl p-3 text-xs text-stone-900 focus:border-[#594269] outline-none"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-[#594269] hover:bg-[#A35942] text-white text-xs gap-1.5 rounded-xl shadow-xs"
                      >
                        <Send className="w-4 h-4" />
                        Broadcast Announcement to All Students
                      </Button>
                    </form>
                  </Card>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
