"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  User,
  GraduationCap,
  Code2,
  Award,
  Clock,
  Github,
  Linkedin,
  Save,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  Plus,
  Trash2,
  Lock
} from "lucide-react";
import { fetchStudentProfile, upsertStudentProfile } from "@/lib/student";
import { updateStudentSettings } from "@/lib/matchmaking";

export default function StudentProfile({ usn }: { usn: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Profile Form States
  const [name, setName] = useState("");
  const [rvceEmail, setRvceEmail] = useState("");
  const [branch, setBranch] = useState("CSE");
  const [year, setYear] = useState("3");
  const [section, setSection] = useState("A");
  const [cgpa, setCgpa] = useState("");
  const [averageElMarks, setAverageElMarks] = useState("");
  const [gender, setGender] = useState("female");
  const [residence, setResidence] = useState("hostellite");

  // Work styles & preferences
  const [projectApproach, setProjectApproach] = useState("consistent_work");
  const [commitmentPref, setCommitmentPref] = useState("generally_available");
  const [availabilityHours, setAvailabilityHours] = useState(16);
  const [preferredTeamSize, setPreferredTeamSize] = useState(4);

  // Skills & Domains
  const [languagesStr, setLanguagesStr] = useState("");
  const [skillsStr, setSkillsStr] = useState("");
  const [domainsStr, setDomainsStr] = useState("");
  const [academicInterestsStr, setAcademicInterestsStr] = useState("");

  // Hackathons
  const [hackathonCount, setHackathonCount] = useState(0);
  const [hackathonLevel, setHackathonLevel] = useState("none");

  // Past projects
  const [pastProjects, setPastProjects] = useState<Array<{ title: string; description: string }>>([]);

  // Links & Bio
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [bio, setBio] = useState("");

  // Visibility toggles
  const [isVisible, setIsVisible] = useState(true);
  const [isLooking, setIsLooking] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [usn]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await fetchStudentProfile(usn);
      if (data) {
        setName(data.name || "");
        setRvceEmail(data.rvce_email || "");
        setBranch(data.branch || "CSE");
        setYear(String(data.year || 3));
        setSection(data.section || "A");
        setCgpa(data.cgpa ? String(data.cgpa) : "");
        setAverageElMarks(data.average_el_marks ? String(data.average_el_marks) : "");
        setGender(data.gender || "female");
        setResidence(data.residence || "hostellite");

        setProjectApproach(data.project_completion_approach || "consistent_work");
        setCommitmentPref(data.commitment_preference || "generally_available");
        setAvailabilityHours(data.availability_hours_per_week || 16);
        setPreferredTeamSize(data.preferred_team_size || 4);

        setLanguagesStr((data.programming_languages || []).join(", "));
        setSkillsStr((data.tech_skills || []).join(", "));
        setDomainsStr((data.domain_interests || []).join(", "));
        setAcademicInterestsStr((data.academic_interests || []).join(", "));

        setHackathonCount(data.hackathon_participation_count || 0);
        setHackathonLevel(data.hackathon_achievement_level || "none");

        setPastProjects(Array.isArray(data.past_projects) ? data.past_projects : []);
        setGithubUrl(data.github_url || "");
        setLinkedinUrl(data.linkedin_url || "");
        setBio(data.bio || "");
        setIsVisible(data.is_visible_for_matching ?? true);
        setIsLooking(data.is_looking_for_teammates ?? true);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSavedSuccess(false);

      const langs = languagesStr.split(",").map(s => s.trim()).filter(Boolean);
      const skills = skillsStr.split(",").map(s => s.trim()).filter(Boolean);
      const domains = domainsStr.split(",").map(s => s.trim()).filter(Boolean);
      const aca = academicInterestsStr.split(",").map(s => s.trim()).filter(Boolean);

      await upsertStudentProfile({
        usn,
        name,
        rvce_email: rvceEmail,
        branch,
        year: parseInt(year, 10),
        section,
        cgpa: cgpa ? parseFloat(cgpa) : null,
        average_el_marks: averageElMarks ? parseFloat(averageElMarks) : null,
        gender,
        residence,
        project_completion_approach: projectApproach,
        commitment_preference: commitmentPref,
        availability_hours_per_week: availabilityHours,
        preferred_team_size: preferredTeamSize,
        programming_languages: langs,
        tech_skills: skills,
        domain_interests: domains,
        academic_interests: aca,
        past_projects: pastProjects,
        hackathon_participation_count: hackathonCount,
        hackathon_achievement_level: hackathonLevel,
        github_url: githubUrl,
        linkedin_url: linkedinUrl,
        bio,
        is_looking_for_teammates: isLooking,
        is_visible_for_matching: isVisible
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      console.error(err);
      alert("Failed to save profile: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const addPastProject = () => {
    setPastProjects(prev => [...prev, { title: "", description: "" }]);
  };

  const updatePastProject = (index: number, field: "title" | "description", val: string) => {
    setPastProjects(prev => {
      const next = [...prev];
      next[index][field] = val;
      return next;
    });
  };

  const removePastProject = (index: number) => {
    setPastProjects(prev => prev.filter((_, i) => i !== index));
  };

  const handleToggleVisibility = async () => {
    const nextVal = !isVisible;
    setIsVisible(nextVal);
    await updateStudentSettings(usn, { is_visible_for_matching: nextVal });
  };

  const handleToggleLooking = async () => {
    const nextVal = !isLooking;
    setIsLooking(nextVal);
    await updateStudentSettings(usn, { is_looking_for_teammates: nextVal });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-20 bg-white rounded-3xl animate-pulse border border-stone-200/70" />
        <div className="h-96 bg-white rounded-3xl animate-pulse border border-stone-200/70" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-stone-200/70 bg-study-lavender p-5 sm:p-7 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-stone-400 font-mono border-stone-200 bg-[#f8f5ef]">
              {usn}
            </Badge>
          </div>
          <h1 className="study-heading text-stone-900">{name || "Profile"}</h1>
        </div>

        {/* Toggles */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleVisibility}
            className={`text-xs gap-1.5 rounded-full ${
              isVisible
                ? "bg-[#e4eddf] text-[#375746] border-[#d2e0cc] hover:bg-[#dce9d6]"
                : "bg-[#f8f5ef] text-stone-500 border-stone-200"
            }`}
          >
            {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {isVisible ? "Profile Visible" : "Profile Hidden"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleLooking}
            className={`text-xs gap-1.5 rounded-full ${
              isLooking
                ? "bg-[#ece5f3] text-[#594269] border-[#ded1e8] hover:bg-[#F5E5DF]"
                : "bg-[#f8f5ef] text-stone-500 border-stone-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isLooking ? "Seeking Teammates" : "Team Finalized"}
          </Button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-[#e4eddf] border border-[#d2e0cc] text-[#375746] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#375746]" />
          <span>Profile updated and synced with the CampusConnect matchmaking engine!</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Academic Identity */}
        <Card className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#594269]" />
              Academic Identity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <Label className="text-stone-600 font-medium">Full Name</Label>
              <Input
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">RVCE Email</Label>
              <Input
                required
                type="email"
                value={rvceEmail}
                onChange={e => setRvceEmail(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">USN</Label>
              <Input
                disabled
                value={usn}
                className="mt-1 bg-[#f0ebe7] border-stone-200 text-stone-400 font-mono rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Department</Label>
              <select
                value={branch}
                onChange={e => setBranch(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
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
              <Label className="text-stone-600 font-medium">Year</Label>
              <select
                value={year}
                onChange={e => setYear(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Section</Label>
              <Input
                value={section}
                onChange={e => setSection(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl uppercase"
              />
            </div>

            {/* CGPA with Privacy Lock Note */}
            <div>
              <div className="flex items-center justify-between">
                <Label className="text-stone-600 font-medium">Cumulative CGPA</Label>
                <span className="text-[10px] text-[#594269] flex items-center gap-1 font-medium">
                  <Lock className="w-2.5 h-2.5" /> Private
                </span>
              </div>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={e => setCgpa(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl font-medium"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                Never visible to other students.
              </span>
            </div>

            {/* Average EL Marks with Privacy Lock Note */}
            <div>
              <div className="flex items-center justify-between">
                <Label className="text-stone-600 font-medium">Average EL Marks</Label>
                <span className="text-[10px] text-[#594269] flex items-center gap-1 font-medium">
                  <Lock className="w-2.5 h-2.5" /> Private
                </span>
              </div>
              <Input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={averageElMarks}
                onChange={e => setAverageElMarks(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl font-medium"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                Used internally for matching proximity only.
              </span>
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Residence</Label>
              <select
                value={residence}
                onChange={e => setResidence(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
              >
                <option value="hostellite">Hostellite</option>
                <option value="day_scholar">Day Scholar</option>
                <option value="pg">PG / Nearby Flat</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Technical Skills & Domains */}
        <Card className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#6E8B74]" />
              Technical Stack & Domain Focus
            </CardTitle>
            <CardDescription className="text-xs text-stone-500">
              Separate skills with commas.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 space-y-4 text-xs">
            <div>
              <Label className="text-stone-600 font-medium">Programming Languages (Comma separated)</Label>
              <Input
                placeholder="Python, C++, TypeScript, Go, Rust, Java, SQL"
                value={languagesStr}
                onChange={e => setLanguagesStr(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Technical Frameworks & Tools (Comma separated)</Label>
              <Input
                placeholder="PyTorch, React, Next.js, FastAPI, Docker, ROS, Kubernetes, LangChain"
                value={skillsStr}
                onChange={e => setSkillsStr(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Domain Interests (Comma separated)</Label>
              <Input
                placeholder="AI/ML, Computer Vision, Generative AI & NLP, Cybersecurity, IoT, Blockchain, Web Development"
                value={domainsStr}
                onChange={e => setDomainsStr(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Academic & Research Interests (Comma separated)</Label>
              <Input
                placeholder="Representation Learning, Neural SLAM, Zero-Knowledge Proofs, Distributed Consensus"
                value={academicInterestsStr}
                onChange={e => setAcademicInterestsStr(e.target.value)}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Work Style & Team Dynamics */}
        <Card className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7C6F5A]" />
              Study & Work Dynamics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <Label className="text-stone-600 font-medium">Approach</Label>
              <select
                value={projectApproach}
                onChange={e => setProjectApproach(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
              >
                <option value="consistent_work">Consistent Daily Progress</option>
                <option value="deadline_driven">Deadline-Driven Sprints</option>
                <option value="exploratory">Exploratory / Research Paced</option>
              </select>
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Commitment</Label>
              <select
                value={commitmentPref}
                onChange={e => setCommitmentPref(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
              >
                <option value="generally_available">Generally Available</option>
                <option value="technical_commitments">Balancing Lab / Clubs</option>
                <option value="extracurricular_commitments">Extracurricular Commitments</option>
                <option value="low_commitment">Coursework Focused</option>
              </select>
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Availability (Hrs / Wk)</Label>
              <Input
                type="number"
                min={5}
                max={40}
                value={availabilityHours}
                onChange={e => setAvailabilityHours(parseInt(e.target.value, 10))}
                className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
              />
            </div>

            <div>
              <Label className="text-stone-600 font-medium">Preferred Team Size</Label>
              <select
                value={preferredTeamSize}
                onChange={e => setPreferredTeamSize(parseInt(e.target.value, 10))}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
              >
                <option value="2">2 Members (Pairs)</option>
                <option value="3">3 Members (Small Squad)</option>
                <option value="4">4 Members (Standard Capstone)</option>
                <option value="6">6 Members (Large Hackathon)</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Hackathons & Past Projects */}
        <Card className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs">
          <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#725884]" />
                Hackathons & Previous Work
              </CardTitle>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPastProject}
              className="border-stone-200 text-stone-700 text-xs gap-1 rounded-full h-8"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Project
            </Button>
          </CardHeader>
          <CardContent className="p-0 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-stone-600 font-medium">Hackathon Participations</Label>
                <Input
                  type="number"
                  min={0}
                  value={hackathonCount}
                  onChange={e => setHackathonCount(parseInt(e.target.value, 10))}
                  className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                />
              </div>

              <div>
                <Label className="text-stone-600 font-medium">Highest Achievement</Label>
                <select
                  value={hackathonLevel}
                  onChange={e => setHackathonLevel(e.target.value)}
                  className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 outline-none"
                >
                  <option value="none">None Yet</option>
                  <option value="participant">Participant</option>
                  <option value="finalist">National / Regional Finalist</option>
                  <option value="winner">Winner / 1st Place</option>
                </select>
              </div>
            </div>

            {/* Past projects list */}
            <div className="space-y-3 pt-2">
              <Label className="text-stone-500 font-medium uppercase tracking-wider text-[11px]">Showcased Past Projects</Label>
              {pastProjects.map((proj, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-[#f8f5ef] border border-stone-200/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <Input
                      placeholder="Project Title (e.g. AI Attendance System)"
                      value={proj.title}
                      onChange={e => updatePastProject(idx, "title", e.target.value)}
                      className="bg-white border-stone-200 text-stone-900 font-medium text-xs rounded-xl"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removePastProject(idx)}
                      className="text-stone-400 hover:text-red-600 ml-2 h-8"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Brief description of implementation and deliverables..."
                    value={proj.description}
                    onChange={e => updatePastProject(idx, "description", e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl p-2 text-xs text-stone-900 outline-none focus:border-stone-400"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Section 5: Bio & Links */}
        <Card className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="font-serif text-lg font-medium text-stone-900 flex items-center gap-2">
              <User className="w-4 h-4 text-[#5A6B7C]" />
              Bio & Developer Profiles
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4 text-xs">
            <div>
              <Label className="text-stone-600 font-medium">Short Bio</Label>
              <textarea
                rows={3}
                placeholder="Share your interests, current projects, and what kind of teammates you enjoy collaborating with..."
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full mt-1 bg-[#f8f5ef] border border-stone-200 rounded-xl p-3 text-xs text-stone-900 outline-none focus:border-stone-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-stone-600 font-medium flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5" />
                  GitHub Profile
                </Label>
                <Input
                  placeholder="https://github.com/..."
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                />
              </div>

              <div>
                <Label className="text-stone-600 font-medium flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn Profile
                </Label>
                <Input
                  placeholder="https://linkedin.com/in/..."
                  value={linkedinUrl}
                  onChange={e => setLinkedinUrl(e.target.value)}
                  className="mt-1 bg-[#f8f5ef] border-stone-200 text-stone-900 rounded-xl"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-2 px-6 py-2.5 rounded-full font-medium shadow-xs h-10"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving Changes..." : "Save Profile Space"}
          </Button>
        </div>
      </form>
    </div>
  );
}
