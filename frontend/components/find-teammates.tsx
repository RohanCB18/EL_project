"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Users,
  Search,
  Sparkles,
  Send,
  Bookmark,
  Eye,
  Github,
  Linkedin,
  Layers,
  Clock,
  Compass,
  Award
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { fetchStudentMatches, sendCollaborationRequest, toggleSavedItem } from "@/lib/matchmaking";
import { fetchProjects } from "@/lib/projects";

export default function FindTeammates({ usn }: { usn: string }) {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileModalStudent, setProfileModalStudent] = useState<any>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBranch, setFilterBranch] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [minScore, setMinScore] = useState(60);

  // Collaboration request modal
  const [collabModalOpen, setCollabModalOpen] = useState(false);
  const [collabTarget, setCollabTarget] = useState<any>(null);
  const [collabMessage, setCollabMessage] = useState("");
  const [myProjects, setMyProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [sendingRequest, setSendingRequest] = useState(false);
  const [savedUsns, setSavedUsns] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadMatches();
    loadMyProjects();
  }, [usn, filterBranch, filterYear, minScore]);

  const loadMatches = async () => {
    try {
      setLoading(true);
      const data = await fetchStudentMatches(usn, {
        branch: filterBranch || undefined,
        year: filterYear || undefined,
        min_score: minScore
      });
      setMatches(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load teammate matches:", err);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMyProjects = async () => {
    try {
      const data = await fetchProjects({ owner_id: usn });
      setMyProjects(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const openCollabModal = (target: any) => {
    setCollabTarget(target);
    setCollabMessage(
      `Hi ${target.name}, I came across your profile on CampusConnect! Our skills are highly complementary and I'd love to collaborate on upcoming hackathons and projects.`
    );
    setSelectedProjectId(myProjects[0]?.project_id ? String(myProjects[0].project_id) : "");
    setCollabModalOpen(true);
  };

  const handleSendRequest = async () => {
    if (!collabTarget) return;
    try {
      setSendingRequest(true);
      await sendCollaborationRequest({
        sender_usn: usn,
        receiver_usn: collabTarget.usn,
        project_id: selectedProjectId ? parseInt(selectedProjectId, 10) : null,
        type: selectedProjectId ? "project_join_request" : "teammate_invite",
        message: collabMessage,
        compatibility_score: collabTarget.compatibility_score || 85.0
      });

      alert(`Collaboration invitation sent to ${collabTarget.name}!`);
      setCollabModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to send collaboration request");
    } finally {
      setSendingRequest(false);
    }
  };

  const handleToggleBookmark = async (targetUsn: string) => {
    try {
      const res = await toggleSavedItem(usn, "student", targetUsn);
      setSavedUsns(prev => {
        const next = new Set(prev);
        if (res.saved) next.add(targetUsn);
        else next.delete(targetUsn);
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMatches = matches.filter(m => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const s = m.student;
    return (
      s.name?.toLowerCase().includes(q) ||
      s.usn?.toLowerCase().includes(q) ||
      (s.tech_skills || []).some((sk: string) => sk.toLowerCase().includes(q)) ||
      (s.domain_interests || []).some((d: string) => d.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Aesthetic Banner */}
      <div className="space-y-4 rounded-3xl border border-stone-200/70 bg-study-sage p-5 sm:p-7">
        <div>
          <h1 className="study-heading text-study-fern">Find teammates</h1>
        </div>

        {/* Minimalist Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              aria-label="Search teammates"
              placeholder="Search by name or skill"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-[#f8f5ef] border-stone-200 text-stone-800 placeholder:text-stone-400 rounded-xl"
            />
          </div>

          <div>
            <select
              aria-label="Student branch"
              value={filterBranch}
              onChange={e => setFilterBranch(e.target.value)}
              className="w-full bg-[#f8f5ef] border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-700 outline-none h-9"
            >
              <option value="">All Branches</option>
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

          <div className="flex items-center gap-2 px-3 py-1 bg-[#f8f5ef] border border-stone-200 rounded-xl text-xs text-stone-600">
            <span className="whitespace-nowrap font-medium text-stone-500">Min {minScore}%:</span>
            <input
              type="range"
              aria-label="Minimum compatibility"
              min="50"
              max="95"
              value={minScore}
              onChange={e => setMinScore(parseInt(e.target.value, 10))}
              className="w-full accent-stone-700"
            />
          </div>
        </div>
      </div>

      {/* Teammate Matches Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 rounded-3xl bg-white animate-pulse border border-stone-200/70" />
          ))}
        </div>
      ) : filteredMatches.length === 0 ? (
        <Card className="bg-white border-stone-200/80 rounded-3xl text-center py-12 shadow-xs">
          <CardContent>
            <Users className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-base font-medium text-stone-900">No matching peers found</h3>
            <p className="text-xs text-stone-500 mt-1">Try lowering the minimum match score.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMatches.map(match => {
            const student = match.student;
            const score = match.compatibility_score;
            const isBookmarked = savedUsns.has(student.usn);

            return (
              <Card
                key={student.usn}
                className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs hover:border-stone-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-serif font-medium text-lg text-stone-900">
                          {student.name}
                        </span>
                        <Badge variant="outline" className="text-xs font-mono text-stone-400 border-stone-200 bg-[#f8f5ef]">
                          {student.usn}
                        </Badge>
                      </div>
                      <div className="text-xs text-stone-500">
                        {student.branch} Department • Year {student.year} • Section {student.section || "A"}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#e4eddf] border border-[#d2e0cc] text-[#375746] font-semibold text-xs">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{score}% Synergy</span>
                      </div>
                    </div>
                  </div>

                  {/* Why match rationale */}
                  {(match.match_reasons || []).length > 0 && (
                    <div className="p-3 rounded-2xl bg-[#f8f5ef] border border-stone-200/70 text-xs text-stone-600 leading-relaxed">
                      <span className="font-semibold text-stone-800">Why matched: </span>
                      {match.match_reasons.join(" • ")}
                    </div>
                  )}

                  {/* Complementary Skills Highlight */}
                  {(match.complementary_skills || []).length > 0 && (
                    <div className="p-3 rounded-2xl bg-[#ece5f3]/60 border border-[#ded1e8]/80">
                      <span className="text-[10px] font-semibold text-[#594269] uppercase tracking-wider flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5" />
                        Brings Complementary Skills:
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {match.complementary_skills.map((sk: string, i: number) => (
                          <Badge key={i} className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] text-xs font-normal">
                            +{sk}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Shared Foundation Skills */}
                  <div>
                    <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider">Shared Foundation:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {(match.shared_skills || []).slice(0, 5).map((sk: string, i: number) => (
                        <Badge key={i} variant="secondary" className="bg-[#f8f5ef] text-stone-700 border border-stone-200/80 text-xs font-normal">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Metadata: Work style only (NO GPA DISPLAYED!) */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-stone-500 pt-2 border-t border-stone-100">
                    <div>
                      <span>Approach: </span>
                      <span className="text-stone-800 font-medium capitalize">
                        {(student.project_completion_approach || "consistent_work").replace("_", " ")}
                      </span>
                    </div>
                    <div>
                      <span>Commitment: </span>
                      <span className="text-stone-800 font-medium capitalize">
                        {(student.commitment_preference || "available").replace("_", " ")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setProfileModalStudent(student)}
                    className="text-stone-600 hover:text-stone-900 text-xs gap-1.5 rounded-xl h-8 px-2.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Portfolio
                  </Button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleBookmark(student.usn)}
                      className={`p-2 rounded-xl border transition-all ${
                        isBookmarked
                          ? "bg-[#ece5f3] text-[#594269] border-[#ded1e8]"
                          : "bg-[#f8f5ef] text-stone-400 border-stone-200 hover:text-stone-800"
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>

                    <Button
                      size="sm"
                      onClick={() => openCollabModal({ ...student, compatibility_score: score })}
                      className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 rounded-xl h-8 px-3 font-medium shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Invite
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Collaboration Invitation Modal */}
      {collabModalOpen && collabTarget && (
        <Dialog open={collabModalOpen} onOpenChange={setCollabModalOpen}>
          <DialogContent className="bg-white border-stone-200 text-stone-800 rounded-3xl max-w-lg p-6">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-[#594269]" />
                Invite {collabTarget.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-stone-500">
                {collabTarget.branch} Department • Year {collabTarget.year} • {collabTarget.compatibility_score}% Synergy
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {myProjects.length > 0 && (
                <div>
                  <label className="text-xs text-stone-600 font-medium">Tie to an open project (Optional)</label>
                  <select
                    value={selectedProjectId}
                    onChange={e => setSelectedProjectId(e.target.value)}
                    className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-800 outline-none"
                  >
                    <option value="">General Project Teammate Invitation</option>
                    {myProjects.map(p => (
                      <option key={p.project_id} value={p.project_id}>
                        {p.title} ({p.open_positions} open slots)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs text-stone-600 font-medium">Personal Note</label>
                <textarea
                  rows={4}
                  value={collabMessage}
                  onChange={e => setCollabMessage(e.target.value)}
                  className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-3 text-xs text-stone-800 outline-none focus:border-stone-400"
                  placeholder="Outline the project goals and why you'd like to collaborate..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="ghost"
                  onClick={() => setCollabModalOpen(false)}
                  className="text-stone-500 text-xs rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSendRequest}
                  disabled={sendingRequest}
                  className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 rounded-xl font-medium"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingRequest ? "Sending..." : "Send Invitation"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Peer Profile Modal (STRICTLY NO GPA SHOWN!) */}
      {profileModalStudent && (
        <Dialog open={!!profileModalStudent} onOpenChange={() => setProfileModalStudent(null)}>
          <DialogContent className="bg-white border-stone-200 text-stone-800 rounded-3xl max-w-xl max-h-[85vh] overflow-y-auto p-6">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="font-serif text-xl font-medium text-stone-900">{profileModalStudent.name}</DialogTitle>
                  <DialogDescription className="text-xs text-stone-500 mt-0.5">
                    {profileModalStudent.usn} • {profileModalStudent.branch} • Year {profileModalStudent.year}
                  </DialogDescription>
                </div>
                <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] font-normal text-xs">
                  Section {profileModalStudent.section || "A"}
                </Badge>
              </div>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs leading-relaxed">
              {profileModalStudent.bio && (
                <div className="p-3.5 rounded-2xl bg-[#f8f5ef] border border-stone-200/70 text-stone-600">
                  {profileModalStudent.bio}
                </div>
              )}

              {/* Working Dynamics (NO GPA / EL MARKS DISPLAYED!) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[#f8f5ef] border border-stone-200/70">
                  <span className="text-stone-400">Work Approach</span>
                  <div className="text-xs font-semibold text-stone-900 mt-0.5 capitalize">
                    {(profileModalStudent.project_completion_approach || "consistent_work").replace("_", " ")}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-[#f8f5ef] border border-stone-200/70">
                  <span className="text-stone-400">Availability</span>
                  <div className="text-xs font-semibold text-stone-900 mt-0.5">
                    {profileModalStudent.availability_hours_per_week || 15} hours / week
                  </div>
                </div>
              </div>

              {/* Technical Stack */}
              <div>
                <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Technical Stack:</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {(profileModalStudent.tech_skills || []).map((sk: string, i: number) => (
                    <Badge key={i} className="bg-[#ece5f3] text-[#594269] border-[#dfd3e8] font-normal">
                      {sk}
                    </Badge>
                  ))}
                  {(profileModalStudent.programming_languages || []).map((l: string, i: number) => (
                    <Badge key={i} variant="outline" className="bg-[#f8f5ef] text-stone-700 border-stone-200 font-normal">
                      {l}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Domain Interests */}
              {(profileModalStudent.domain_interests || []).length > 0 && (
                <div>
                  <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Focus Domains:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {profileModalStudent.domain_interests.map((d: string, i: number) => (
                      <Badge key={i} className="bg-[#ece5f3] text-[#594269] border-[#ded1e8] font-normal">
                        {d}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Past Projects */}
              {profileModalStudent.past_projects && Array.isArray(profileModalStudent.past_projects) && profileModalStudent.past_projects.length > 0 && (
                <div>
                  <span className="font-medium text-stone-500 uppercase tracking-wider text-[11px]">Previous Projects:</span>
                  <div className="space-y-2 mt-2">
                    {profileModalStudent.past_projects.map((proj: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-2xl bg-[#f8f5ef] border border-stone-200/70">
                        <div className="font-medium text-stone-900">{proj.title}</div>
                        <div className="text-stone-500 mt-0.5">{proj.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* External Links */}
              <div className="flex gap-4 pt-2 border-t border-stone-100">
                {profileModalStudent.github_url && (
                  <a
                    href={profileModalStudent.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {profileModalStudent.linkedin_url && (
                  <a
                    href={profileModalStudent.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#594269] hover:underline"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
