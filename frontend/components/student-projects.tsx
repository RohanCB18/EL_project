"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FolderKanban,
  Search,
  Plus,
  Github,
  Globe,
  Users,
  CheckCircle2,
  Bookmark,
  Send,
  Eye,
  Trash2
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import {
  fetchProjects,
  fetchProjectById,
  createProject,
  deleteProject,
  requestJoinProject
} from "@/lib/projects";
import { toggleSavedItem, respondToCollaborationRequest } from "@/lib/matchmaking";
import { createProjectDiscoveryIndex } from "@/features/project-discovery/ranking";
import { RelevanceCharts, ScoreBar } from "@/features/project-discovery/relevance-charts";

export default function StudentProjects({ usn }: { usn: string }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"discover" | "my_projects" | "saved">("discover");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDomain, setFilterDomain] = useState("");
  const [rankByTopic, setRankByTopic] = useState(false);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalProject, setDetailModalProject] = useState<any>(null);
  const detailRequest = useRef(0);
  const [joinModalProject, setJoinModalProject] = useState<any>(null);
  const [joinMessage, setJoinMessage] = useState("");
  const [savedProjectIds, setSavedProjectIds] = useState<Set<number>>(new Set());

  // Form states for new project
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newProblemStatement, setNewProblemStatement] = useState("");
  const [newObjectives, setNewObjectives] = useState("");
  const [newDomain, setNewDomain] = useState("AI/ML");
  const [newTechStack, setNewTechStack] = useState("");
  const [newRequiredSkills, setNewRequiredSkills] = useState("");
  const [newDifficulty, setNewDifficulty] = useState("Intermediate");
  const [newOpenPositions, setNewOpenPositions] = useState(2);
  const [newGithub, setNewGithub] = useState("");
  const [newDeployment, setNewDeployment] = useState("");
  const [newDocs, setNewDocs] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchProjects();
      setProjects(data || []);
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleOpenDetail = async (projectId: number) => {
    const request = ++detailRequest.current;
    try {
      const full = await fetchProjectById(projectId);
      if (request === detailRequest.current) setDetailModalProject(full);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const stackArr = newTechStack.split(",").map(s => s.trim()).filter(Boolean);
      const skillsArr = newRequiredSkills.split(",").map(s => s.trim()).filter(Boolean);
      const objArr = newObjectives.split("\n").map(s => s.trim()).filter(Boolean);

      await createProject({
        title: newTitle,
        description: newDescription,
        problem_statement: newProblemStatement,
        objectives: objArr,
        domain: newDomain,
        tech_stack: stackArr,
        required_skills: skillsArr,
        difficulty: newDifficulty,
        status: "open",
        owner_id: usn,
        team_members: [usn],
        open_positions: newOpenPositions,
        github_url: newGithub,
        deployment_url: newDeployment,
        documentation_url: newDocs
      });

      alert("Academic project created successfully!");
      setCreateModalOpen(false);
      resetForm();
      loadProjects();
    } catch (err) {
      console.error(err);
      alert("Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewTitle("");
    setNewDescription("");
    setNewProblemStatement("");
    setNewObjectives("");
    setNewTechStack("");
    setNewRequiredSkills("");
    setNewGithub("");
    setNewDeployment("");
    setNewDocs("");
  };

  const handleSendJoinRequest = async () => {
    if (!joinModalProject) return;
    try {
      await requestJoinProject(joinModalProject.project_id, usn, joinMessage);
      alert("Join request successfully submitted to the project lead!");
      setJoinModalProject(null);
      setJoinMessage("");
    } catch (err) {
      console.error(err);
      alert("Failed to send join request");
    }
  };

  const handleToggleSave = async (projectId: number) => {
    try {
      const res = await toggleSavedItem(usn, "project", projectId);
      setSavedProjectIds(prev => {
        const next = new Set(prev);
        if (res.saved) next.add(projectId);
        else next.delete(projectId);
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await deleteProject(projectId);
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplicantDecision = async (requestId: number, decision: "accepted" | "rejected") => {
    try {
      await respondToCollaborationRequest(requestId, decision);
      alert(`Applicant ${decision === "accepted" ? "accepted into project squad" : "declined"}.`);
      if (detailModalProject) {
        handleOpenDetail(detailModalProject.project_id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const discoveryIndex = useMemo(() => createProjectDiscoveryIndex(projects), [projects]);
  const topicSearch = activeTab === "discover" && rankByTopic;
  const searchText = searchQuery.trim();
  const visibleProjects = projects.filter(p => {
    if (filterDomain && !p.domain?.toLowerCase().includes(filterDomain.toLowerCase())) return false;
    if (activeTab === "my_projects" && p.owner_id !== usn) return false;
    if (activeTab === "saved" && !savedProjectIds.has(p.project_id)) return false;
    if (topicSearch || !searchText) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.domain?.toLowerCase().includes(q) ||
      (p.tech_stack || []).some((t: string) => t.toLowerCase().includes(q))
    );
  });
  const topicMatches = topicSearch && searchText
    ? discoveryIndex.search(searchText, visibleProjects)
    : null;
  const displayedProjects = topicMatches ?? visibleProjects.map(project => ({ project, matchedTerms: [] as string[] }));
  const relatedProjects = detailModalProject
    ? discoveryIndex.related(detailModalProject.project_id)
    : [];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="space-y-4 rounded-3xl border border-stone-200/70 bg-study-lavender p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="study-heading text-stone-900">Projects</h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setCreateModalOpen(true)}
              className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 rounded-full px-4 h-9 shadow-xs font-medium"
            >
              <Plus className="w-4 h-4" />
              New project
            </Button>
          </div>
        </div>

        {/* Tab Selection & Search */}
        <div className="pt-2 flex flex-col md:flex-row gap-3 items-center">
          <div className="flex items-center gap-1 bg-[#f8f5ef] p-1 rounded-full border border-stone-200/70 text-xs">
            <button
              onClick={() => setActiveTab("discover")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "discover" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setActiveTab("my_projects")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "my_projects" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              My Projects
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "saved" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Saved ({savedProjectIds.size})
            </button>
          </div>

          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              aria-label={topicSearch ? "Search projects by topic" : "Search projects by keyword"}
              placeholder={topicSearch ? "Try traffic detection with YOLO" : "Search by title, domain, or tech stack"}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-[#f8f5ef] border-stone-200 text-stone-800 placeholder:text-stone-400 rounded-xl"
            />
          </div>

          <select
            aria-label="Project domain"
            value={filterDomain}
            onChange={e => setFilterDomain(e.target.value)}
            className="bg-[#f8f5ef] border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-700 outline-none h-9"
          >
            <option value="">All Domains</option>
            <option value="AI/ML">AI / Machine Learning</option>
            <option value="Generative AI & NLP">Generative AI & NLP</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="IoT">IoT & Embedded</option>
            <option value="Blockchain">Blockchain</option>
            <option value="Web Development">Web Development</option>
          </select>
        </div>
        {activeTab === "discover" && (
          <label className="flex w-fit items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              checked={rankByTopic}
              onChange={event => setRankByTopic(event.target.checked)}
              className="h-4 w-4 accent-stone-800"
            />
            Rank by topic
          </label>
        )}
      </div>

      {!loading && topicMatches && <RelevanceCharts matches={topicMatches} />}

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 rounded-3xl bg-white animate-pulse border border-stone-200/70" />
          ))}
        </div>
      ) : displayedProjects.length === 0 ? (
        <Card className="bg-white border-stone-200/80 rounded-3xl text-center py-12 shadow-xs">
          <CardContent>
            <FolderKanban className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-base font-medium text-stone-900">No projects found</h3>
            <p className="text-xs text-stone-500 mt-1">
              {topicSearch && searchText
                ? "Try a different skill or topic, or clear the domain filter."
                : "Try clearing your filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayedProjects.map(({ project: proj, matchedTerms }) => {
            const isOwner = proj.owner_id === usn;
            const isSaved = savedProjectIds.has(proj.project_id);

            return (
              <Card
                key={proj.project_id}
                className="flex flex-col justify-between rounded-3xl border-stone-200 bg-white p-5 shadow-none transition-colors hover:border-study-plum/50 sm:p-6"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <Badge className="bg-[#ece5f3] text-[#594269] border-[#dfd3e8] text-xs font-normal">
                          {proj.domain}
                        </Badge>
                        <Badge variant="outline" className="text-xs text-stone-400 border-stone-200 bg-[#f8f5ef]">
                          {proj.difficulty}
                        </Badge>
                        {isOwner && (
                          <Badge className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] text-[10px]">
                            My Project
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-serif text-lg font-medium text-stone-900">
                        {proj.title}
                      </h3>
                      <div className="text-xs text-stone-400 mt-0.5">
                        Lead: {proj.owner_name || proj.owner_id} {proj.owner_branch ? `(${proj.owner_branch})` : ""}
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleSave(proj.project_id)}
                      className={`p-2 rounded-xl border transition-all ${
                        isSaved
                          ? "bg-[#ece5f3] text-[#594269] border-[#ded1e8]"
                          : "bg-[#f8f5ef] text-stone-400 border-stone-200 hover:text-stone-800"
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="line-clamp-2 text-sm leading-relaxed text-stone-600">
                    {proj.description}
                  </p>
                  {matchedTerms.length > 0 && (
                    <p className="text-xs text-stone-600">Matching terms: {matchedTerms.join(", ")}</p>
                  )}

                  {/* Tech stack badges */}
                  <div>
                    <span className="text-[11px] font-medium uppercase text-stone-400 tracking-wider">Tech Stack:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {(proj.tech_stack || []).map((t: string, i: number) => (
                        <Badge key={i} variant="secondary" className="bg-[#f8f5ef] text-stone-700 border border-stone-200/80 text-xs font-normal">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Open positions info */}
                  <div className="flex items-center justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-stone-400" />
                      <span>{Array.isArray(proj.team_members) ? proj.team_members.length : 1} Members</span>
                    </div>
                    {proj.open_positions > 0 ? (
                      <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] text-xs font-normal">
                        {proj.open_positions} Positions Open
                      </Badge>
                    ) : (
                      <span className="text-stone-400 text-xs">Team Filled</span>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenDetail(proj.project_id)}
                    className="text-stone-600 hover:text-stone-900 text-xs gap-1.5 rounded-xl h-8 px-2.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </Button>

                  <div className="flex items-center gap-2">
                    {isOwner ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProject(proj.project_id)}
                        className="text-stone-400 hover:text-red-600 text-xs h-8 px-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        disabled={proj.open_positions === 0}
                        onClick={() => {
                          setJoinModalProject(proj);
                          setJoinMessage(`Hi! I'm interested in joining ${proj.title}.`);
                        }}
                        className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 rounded-xl h-8 px-3 font-medium shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Apply to Join
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail Modal (NO GPA DISPLAYED TO PEERS!) */}
      {detailModalProject && (
        <Dialog open={!!detailModalProject} onOpenChange={open => {
          if (!open) {
            detailRequest.current++;
            setDetailModalProject(null);
          }
        }}>
          <DialogContent className="bg-white border-stone-200 text-stone-800 rounded-3xl max-w-2xl max-h-[85vh] overflow-y-auto p-6">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="font-serif text-xl font-medium text-stone-900">{detailModalProject.title}</DialogTitle>
                  <DialogDescription className="text-xs text-stone-500 mt-0.5">
                    Domain: {detailModalProject.domain} • Lead: {detailModalProject.owner_name} ({detailModalProject.owner_id})
                  </DialogDescription>
                </div>
                <Badge className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] font-normal text-xs">
                  {detailModalProject.difficulty}
                </Badge>
              </div>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs leading-relaxed">
              <div>
                <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Overview:</span>
                <p className="text-stone-700 mt-1">{detailModalProject.description}</p>
              </div>

              {detailModalProject.problem_statement && (
                <div className="p-3.5 rounded-2xl bg-[#f8f5ef] border border-stone-200/70">
                  <span className="font-semibold text-stone-800 uppercase tracking-wider text-[11px]">Problem Statement:</span>
                  <p className="text-stone-600 mt-1">{detailModalProject.problem_statement}</p>
                </div>
              )}

              {/* Objectives */}
              {detailModalProject.objectives && Array.isArray(detailModalProject.objectives) && detailModalProject.objectives.length > 0 && (
                <div>
                  <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Objectives:</span>
                  <ul className="mt-1 space-y-1">
                    {detailModalProject.objectives.map((obj: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-stone-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#375746] shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedProjects.length > 0 && (
                <section aria-labelledby="related-projects-heading" className="space-y-2 border-t border-stone-100 pt-3">
                  <h3 id="related-projects-heading" className="font-semibold text-stone-800">Related projects</h3>
                  <p className="text-stone-600">Cosine similarity to this project on a scale from 0 to 1.</p>
                  <ul className="grid gap-2">
                    {relatedProjects.map(({ project, score, matchedTerms }) => (
                      <li key={project.project_id}>
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(project.project_id)}
                          className="w-full rounded-xl border border-stone-200 bg-[#f8f5ef] px-3 py-2 text-left hover:border-stone-400"
                        >
                          <ScoreBar label={project.title} value={score} kind="similarity" />
                          <span className="mt-1 block text-stone-600">In common: {matchedTerms.join(", ")}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Squad Members (NO GPA DISPLAYED!) */}
              <div>
                <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Current Team Members:</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1.5">
                  {(detailModalProject.member_details || []).map((m: any) => (
                    <div key={m.usn} className="p-2.5 rounded-xl bg-[#f8f5ef] border border-stone-200/70 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-stone-900">{m.name}</div>
                        <div className="text-[11px] text-stone-400">{m.branch} Year {m.year} • {m.usn}</div>
                      </div>
                      {m.usn === detailModalProject.owner_id && (
                        <Badge className="bg-[#ece5f3] text-[#594269] border-[#dfd3e8] text-[10px]">Lead</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Owner View: Pending Join Requests */}
              {detailModalProject.owner_id === usn && (detailModalProject.pending_requests || []).length > 0 && (
                <div className="pt-2 border-t border-stone-100">
                  <span className="font-semibold text-[#594269] uppercase tracking-wider text-[11px]">
                    Pending Join Requests ({detailModalProject.pending_requests.length})
                  </span>
                  <div className="space-y-2 mt-2">
                    {detailModalProject.pending_requests.map((req: any) => (
                      <div key={req.request_id} className="p-3 rounded-xl bg-[#f8f5ef] border border-stone-200/70 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-stone-900">{req.applicant_name} ({req.sender_usn})</div>
                          <div className="text-stone-500 text-[11px] mt-0.5">{req.message}</div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApplicantDecision(req.request_id, "accepted")}
                            className="bg-stone-900 hover:bg-stone-800 text-white text-xs h-7 px-3 rounded-lg"
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApplicantDecision(req.request_id, "rejected")}
                            className="border-stone-200 text-stone-600 text-xs h-7 px-2.5 rounded-lg"
                          >
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* External Links */}
              <div className="flex gap-4 pt-2 border-t border-stone-100">
                {detailModalProject.github_url && (
                  <a
                    href={detailModalProject.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900"
                  >
                    <Github className="w-4 h-4" />
                    <span>Repository</span>
                  </a>
                )}
                {detailModalProject.deployment_url && (
                  <a
                    href={detailModalProject.deployment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#594269] hover:underline"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Live Showcase</span>
                  </a>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Join Request Dialog */}
      {joinModalProject && (
        <Dialog open={!!joinModalProject} onOpenChange={() => setJoinModalProject(null)}>
          <DialogContent className="bg-white border-stone-200 text-stone-800 rounded-3xl max-w-md p-6">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg font-medium text-stone-900">Join {joinModalProject.title}</DialogTitle>
              <DialogDescription className="text-xs text-stone-500">
                Introduce yourself to the project lead and share what you hope to contribute.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div>
                <Label className="text-xs text-stone-600 font-medium">Message</Label>
                <textarea
                  rows={4}
                  value={joinMessage}
                  onChange={e => setJoinMessage(e.target.value)}
                  className="w-full mt-1.5 bg-[#f8f5ef] border border-stone-200 rounded-xl p-3 text-xs text-stone-800 outline-none focus:border-stone-400"
                  placeholder="Outline your technical skills and interest..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setJoinModalProject(null)} className="text-stone-500 text-xs rounded-xl">
                  Cancel
                </Button>
                <Button onClick={handleSendJoinRequest} className="bg-stone-900 hover:bg-stone-800 text-white text-xs rounded-xl font-medium">
                  Submit Join Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Upload New Project Dialog */}
      {createModalOpen && (
        <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
          <DialogContent className="bg-white border-stone-200 text-stone-800 rounded-3xl max-w-2xl max-h-[85vh] overflow-y-auto p-6">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl font-medium text-stone-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#594269]" />
                Launch Academic Project
              </DialogTitle>
              <DialogDescription className="text-xs text-stone-500">
                Publish your capstone or Experiential Learning project to find motivated teammates.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateProject} className="space-y-4 py-2 text-xs">
              <div>
                <Label className="text-stone-600 font-medium">Project Title</Label>
                <Input
                  required
                  placeholder="e.g. Autonomous Drone Visual Inspection System"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-stone-600 font-medium">Primary Domain</Label>
                  <select
                    value={newDomain}
                    onChange={e => setNewDomain(e.target.value)}
                    className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
                  >
                    <option value="AI/ML">AI / Machine Learning</option>
                    <option value="Generative AI & NLP">Generative AI & NLP</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="IoT">IoT & Embedded</option>
                    <option value="Blockchain">Blockchain</option>
                    <option value="Web Development">Web Development</option>
                  </select>
                </div>

                <div>
                  <Label className="text-stone-600 font-medium">Difficulty</Label>
                  <select
                    value={newDifficulty}
                    onChange={e => setNewDifficulty(e.target.value)}
                    className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <Label className="text-stone-600 font-medium">Open Positions</Label>
                  <Input
                    type="number"
                    min={1}
                    max={6}
                    value={newOpenPositions}
                    onChange={e => setNewOpenPositions(parseInt(e.target.value, 10))}
                    className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <Label className="text-stone-600 font-medium">Description</Label>
                <textarea
                  required
                  rows={3}
                  placeholder="Overview of what the project aims to explore or construct..."
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none focus:border-stone-400"
                />
              </div>

              <div>
                <Label className="text-stone-600 font-medium">Problem Statement</Label>
                <textarea
                  rows={2}
                  placeholder="What core challenge are you addressing?"
                  value={newProblemStatement}
                  onChange={e => setNewProblemStatement(e.target.value)}
                  className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none focus:border-stone-400"
                />
              </div>

              <div>
                <Label className="text-stone-600 font-medium">Project Objectives (One per line)</Label>
                <textarea
                  rows={3}
                  placeholder="Deploy real-time inference on edge node&#10;Build modern frontend interface&#10;Field test on campus"
                  value={newObjectives}
                  onChange={e => setNewObjectives(e.target.value)}
                  className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none focus:border-stone-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="text-stone-600 font-medium">Technical Stack (Comma separated)</Label>
                  <Input
                    placeholder="PyTorch, FastAPI, Next.js, Docker"
                    value={newTechStack}
                    onChange={e => setNewTechStack(e.target.value)}
                    className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-stone-600 font-medium">Required Skills from Teammates</Label>
                  <Input
                    placeholder="Computer Vision, Edge AI, UI/UX"
                    value={newRequiredSkills}
                    onChange={e => setNewRequiredSkills(e.target.value)}
                    className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="text-stone-600 font-medium">GitHub Repository URL</Label>
                  <Input
                    placeholder="https://github.com/..."
                    value={newGithub}
                    onChange={e => setNewGithub(e.target.value)}
                    className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-stone-600 font-medium">Live Showcase / Demo URL</Label>
                  <Input
                    placeholder="https://..."
                    value={newDeployment}
                    onChange={e => setNewDeployment(e.target.value)}
                    className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <Button variant="ghost" type="button" onClick={() => setCreateModalOpen(false)} className="text-stone-500 text-xs rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="bg-stone-900 hover:bg-stone-800 text-white text-xs rounded-xl font-medium">
                  {submitting ? "Publishing..." : "Publish Project"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
