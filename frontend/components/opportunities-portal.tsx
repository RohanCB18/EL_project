"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Compass,
  Search,
  Building,
  Award,
  ExternalLink,
  Bookmark,
  CheckCircle,
  Clock,
  MapPin,
  Sparkles
} from "lucide-react";
import { fetchOpportunities, applyToOpportunity, fetchStudentApplications } from "@/lib/opportunities";
import { toggleSavedItem } from "@/lib/matchmaking";

interface Opportunity {
  opportunity_id: number;
  title: string;
  type: string;
  organization: string;
  description: string;
  eligibility: string;
  eligible_branches: string[];
  eligible_years: number[];
  required_skills: string[];
  domains: string[];
  deadline: string;
  application_link: string;
  location: string;
  stipend_or_prize: string;
  reasons?: string[];
  match_score?: number;
}

export default function OpportunitiesPortal({ usn }: { usn: string }) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [appliedIds, setAppliedIds] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<"all" | "applied" | "saved">("all");

  const categories = [
    { id: "all", label: "All Opportunities" },
    { id: "hackathon", label: "Hackathons" },
    { id: "internship", label: "Internships" },
    { id: "research_program", label: "Research Programs" },
    { id: "coding_competition", label: "Competitions" },
    { id: "innovation_challenge", label: "Innovation" },
    { id: "workshop", label: "Workshops" },
    { id: "scholarship", label: "Scholarships" },
  ];

  useEffect(() => {
    loadData();
  }, [selectedType, usn]);

  const loadData = async () => {
    try {
      setLoading(true);
      const filters = selectedType !== "all" ? { type: selectedType } : {};
      const data = await fetchOpportunities(filters);
      setOpportunities(data);

      if (usn) {
        const apps = await fetchStudentApplications(usn);
        setAppliedIds(new Set(apps.map((a: any) => a.opportunity_id)));
      }
    } catch (err) {
      console.error("Failed to load opportunities:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (oppId: number) => {
    try {
      await applyToOpportunity(oppId, usn, "Applied via CampusConnect portal");
      setAppliedIds(prev => new Set([...prev, oppId]));
      alert("Application logged! Opening official portal in a new tab...");
      const opp = opportunities.find(o => o.opportunity_id === oppId);
      if (opp?.application_link) {
        window.open(opp.application_link, "_blank");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to track application");
    }
  };

  const handleToggleSave = async (oppId: number) => {
    try {
      const res = await toggleSavedItem(usn, "opportunity", oppId);
      setSavedIds(prev => {
        const next = new Set(prev);
        if (res.saved) next.add(oppId);
        else next.delete(oppId);
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const formatDaysLeft = (deadlineStr: string) => {
    if (!deadlineStr) return "Ongoing";
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return "Past deadline";
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "1 day left";
    return `${diffDays} days left`;
  };

  const filteredOpportunities = opportunities.filter(opp => {
    if (activeTab === "applied" && !appliedIds.has(opp.opportunity_id)) return false;
    if (activeTab === "saved" && !savedIds.has(opp.opportunity_id)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        (opp.required_skills || []).some(s => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Aesthetic Banner */}
      <div className="space-y-4 rounded-3xl border border-stone-200/70 bg-study-peach p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="study-heading text-stone-900">Opportunities</h1>
          </div>

          <div className="flex items-center gap-2 bg-[#f8f5ef] p-1 rounded-full border border-stone-200/70 text-xs">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "all" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              All ({opportunities.length})
            </button>
            <button
              onClick={() => setActiveTab("applied")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "applied" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Applied ({appliedIds.size})
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "saved" ? "bg-white text-stone-900 shadow-xs font-semibold" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Saved ({savedIds.size})
            </button>
          </div>
        </div>

        {/* Search & Category Pills */}
        <div className="pt-2 flex flex-col md:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              aria-label="Search opportunities"
              placeholder="Search by keyword or skill"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-[#f8f5ef] border-stone-200 text-stone-800 placeholder:text-stone-400 rounded-xl"
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedType(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                selectedType === cat.id
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-[#f8f5ef] text-stone-600 hover:bg-[#eee9e1] border border-stone-200/60"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Opportunities */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 rounded-3xl bg-white animate-pulse border border-stone-200/70" />
          ))}
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <Card className="bg-white border-stone-200/80 rounded-3xl text-center py-12 shadow-xs">
          <CardContent>
            <Compass className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-base font-medium text-stone-900">No opportunities found</h3>
            <p className="text-xs text-stone-500 mt-1">Try another keyword or category.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredOpportunities.map(opp => {
            const isApplied = appliedIds.has(opp.opportunity_id);
            const isSaved = savedIds.has(opp.opportunity_id);
            const daysLeft = formatDaysLeft(opp.deadline);
            const isUrgent = daysLeft.includes("day") || daysLeft.includes("today");

            return (
              <Card
                key={opp.opportunity_id}
                className="bg-white border-stone-200/80 rounded-3xl p-6 shadow-xs hover:border-stone-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <Badge variant="outline" className="text-xs uppercase tracking-wider text-[#6B6155] border-stone-200 bg-[#f8f5ef]">
                          {opp.type.replace("_", " ")}
                        </Badge>
                        <span className="flex items-center text-xs text-stone-400">
                          <Building className="w-3 h-3 mr-1 text-stone-400" />
                          {opp.organization}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-medium text-stone-900">
                        {opp.title}
                      </h3>
                    </div>

                    <button
                      onClick={() => handleToggleSave(opp.opportunity_id)}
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
                    {opp.description}
                  </p>

                  {/* Required skills */}
                  <div>
                    <span className="text-[11px] font-medium uppercase text-stone-400 tracking-wider">Required Skills:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {(opp.required_skills || []).map((sk, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-[#f8f5ef] text-stone-700 border border-stone-200/80 text-xs font-normal">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Location & Prize */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-stone-500 pt-2 border-t border-stone-100">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      <span className="truncate">{opp.location}</span>
                    </div>
                    {opp.stipend_or_prize && (
                      <div className="flex items-center gap-1.5 text-[#375746] font-medium">
                        <Award className="w-3.5 h-3.5" />
                        <span className="truncate">{opp.stipend_or_prize}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Deadline & Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-4">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span className={`text-xs font-medium ${isUrgent ? "text-[#594269]" : "text-stone-400"}`}>
                      {daysLeft}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isApplied ? (
                      <Badge className="bg-[#e4eddf] text-[#375746] border-[#d2e0cc] gap-1 px-3 py-1 font-normal text-xs">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Applied
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleApply(opp.opportunity_id)}
                        className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 rounded-xl h-8 px-3 font-medium shadow-xs"
                      >
                        Apply / Register
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
