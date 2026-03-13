import { useState, useEffect, useCallback } from "react";
import { useListMentors } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  ShieldCheck, Plus, Trash2, Loader2, Lock,
  CheckCircle, AlertCircle, FileText, BookOpen,
  Users, RefreshCw, Check, X, MessageSquare, ArrowRight
} from "lucide-react";
import { format } from "date-fns";

const ADMIN_SECRET = "studyshare-admin-2024";

type PendingResource = {
  id: number;
  title: string;
  description: string;
  subject: string;
  level: string;
  type: string;
  uploaderName: string | null;
  createdAt: string;
};

type Tab = "resources" | "mentors" | "messages";

type Conversation = {
  id: number;
  description: string;
  messageCount: number;
  latestMessage: {
    content: string;
    senderName: string | null;
    createdAt: string;
  } | null;
};

export default function Admin() {
  const { data: mentorData, refetch: refetchMentors } = useListMentors();
  const mentors = mentorData?.mentors ?? [];

  const [authed, setAuthed] = useState(false);
  const [secretInput, setSecretInput] = useState("");
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("resources");

  // Pending resources state
  const [pending, setPending] = useState<PendingResource[]>([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [approvedIds, setApprovedIds] = useState<Set<number>>(new Set());

  // Mentor form state
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [subjectsRaw, setSubjectsRaw] = useState("");
  const [levelsRaw, setLevelsRaw] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  // Messages state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);

  const fetchConversations = useCallback(async () => {
    setLoadingConvs(true);
    try {
      const res = await fetch("/api/channels/dm/inbox", {
        credentials: "include",
        headers: { "x-admin-secret": ADMIN_SECRET },
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setConversations(data.conversations ?? []);
    } catch {
      setConversations([]);
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  useEffect(() => {
    if (authed && activeTab === "messages") fetchConversations();
  }, [authed, activeTab, fetchConversations]);

  const fetchPending = useCallback(async () => {
    setLoadingPending(true);
    try {
      const res = await fetch("/api/resources/pending", {
        credentials: "include",
        headers: { "x-admin-secret": ADMIN_SECRET },
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPending(data.resources ?? []);
    } catch {
      setPending([]);
    } finally {
      setLoadingPending(false);
    }
  }, []);

  useEffect(() => {
    if (authed) fetchPending();
  }, [authed, fetchPending]);

  const handleAuth = () => {
    if (secretInput === ADMIN_SECRET) {
      setAuthed(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleApprove = async (id: number) => {
    setApprovingId(id);
    try {
      const res = await fetch(`/api/resources/${id}/approve`, {
        method: "POST",
        credentials: "include",
        headers: { "x-admin-secret": ADMIN_SECRET, "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed");
      setApprovedIds(prev => new Set([...prev, id]));
      setPending(prev => prev.filter(r => r.id !== id));
    } catch {
      alert("Approval failed. Please try again.");
    } finally {
      setApprovingId(null);
    }
  };

  const handleAddMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) { setErrorMsg("Name is required."); return; }
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/mentors", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", "x-admin-secret": ADMIN_SECRET },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio: bio.trim() || null,
          subjects: subjectsRaw.split(",").map(s => s.trim()).filter(Boolean),
          levels: levelsRaw.split(",").map(s => s.trim()).filter(Boolean),
          isAnonymous,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed");
      }
      setSuccessMsg(`Mentor "${displayName.trim()}" added!`);
      setDisplayName(""); setBio(""); setSubjectsRaw(""); setLevelsRaw(""); setIsAnonymous(false);
      refetchMentors();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove mentor "${name}"?`)) return;
    setDeleting(id);
    try {
      await fetch(`/api/mentors/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "x-admin-secret": ADMIN_SECRET },
      });
      refetchMentors();
    } finally {
      setDeleting(null);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Card className="w-full max-w-sm p-8 rounded-3xl shadow-xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground mb-1">Admin Access</h1>
            <p className="text-muted-foreground text-sm">Enter the admin secret to continue.</p>
          </div>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Admin secret"
              value={secretInput}
              onChange={e => setSecretInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
              className="rounded-xl text-center"
            />
            {authError && <p className="text-sm text-destructive">Incorrect secret. Try again.</p>}
            <Button onClick={handleAuth} className="w-full rounded-xl font-bold">
              <ShieldCheck className="w-4 h-4 mr-2" /> Unlock Admin Panel
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: typeof FileText; count?: number }[] = [
    { key: "resources", label: "Pending Notes",   icon: FileText,       count: pending.length },
    { key: "messages",  label: "Student Messages", icon: MessageSquare, count: conversations.length },
    { key: "mentors",   label: "Manage Mentors",  icon: Users,          count: mentors.length },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-foreground mb-1">Admin Panel</h1>
          <p className="text-muted-foreground">Review student uploads and manage mentor profiles.</p>
        </div>
        <Badge className="bg-green-100 text-green-700 border-green-200 font-bold px-3 py-1.5">
          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Admin
        </Badge>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-muted rounded-2xl w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === tab.key
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.count !== undefined && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-black ${
                tab.count > 0 ? "bg-primary/15 text-primary" : "bg-muted-foreground/20 text-muted-foreground"
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Pending Resources Tab */}
      {activeTab === "resources" && (
        <Card className="p-6 rounded-[2rem] shadow-lg border-border/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" /> Student Uploaded Notes
            </h2>
            <Button variant="outline" size="sm" onClick={fetchPending} disabled={loadingPending} className="rounded-xl gap-2">
              <RefreshCw className={`w-4 h-4 ${loadingPending ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>

          {loadingPending ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-3">
              <Loader2 className="w-6 h-6 animate-spin" /> Loading pending notes...
            </div>
          ) : pending.length === 0 ? (
            <div className="text-center py-14 text-muted-foreground">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <p className="font-semibold text-lg">All caught up!</p>
              <p className="text-sm mt-1">No notes are waiting for review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map(r => (
                <div key={r.id} className="flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h3 className="font-bold text-foreground">{r.title}</h3>
                      <Badge variant="outline" className="text-xs capitalize">{r.type?.replace("-", " ")}</Badge>
                      <Badge className="bg-primary/10 text-primary border-0 text-xs">{r.subject}</Badge>
                      <Badge variant="outline" className="text-xs">{r.level}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{r.description}</p>
                    <p className="text-xs text-muted-foreground">
                      Uploaded by <span className="font-semibold text-foreground">{r.uploaderName ?? "Anonymous"}</span>
                      {r.createdAt && ` · ${new Date(r.createdAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex sm:flex-col gap-2 shrink-0 self-start sm:self-center">
                    <Button
                      onClick={() => handleApprove(r.id)}
                      disabled={approvingId === r.id}
                      className="rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold gap-1.5 h-9 px-4"
                    >
                      {approvingId === r.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <><Check className="w-4 h-4" /> Approve</>
                      }
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Messages Tab */}
      {activeTab === "messages" && (
        <Card className="p-6 rounded-[2rem] shadow-lg border-border/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" /> Student Conversations
            </h2>
            <Button variant="outline" size="sm" onClick={fetchConversations} disabled={loadingConvs} className="rounded-xl gap-2">
              <RefreshCw className={`w-4 h-4 ${loadingConvs ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>

          {loadingConvs ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-3">
              <Loader2 className="w-6 h-6 animate-spin" /> Loading conversations...
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-14 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-lg">No messages yet</p>
              <p className="text-sm mt-1">When students message mentors, conversations appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {conversations.map(c => (
                <div key={c.id} className="flex items-start gap-4 p-5 rounded-2xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground mb-0.5">{c.description}</p>
                    {c.latestMessage ? (
                      <>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          <span className="font-semibold text-foreground">{c.latestMessage.senderName ?? "Someone"}: </span>
                          {c.latestMessage.content}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1">
                          {format(new Date(c.latestMessage.createdAt), "dd MMM yyyy, HH:mm")} · {c.messageCount} message{c.messageCount !== 1 ? "s" : ""}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">No messages yet</p>
                    )}
                  </div>
                  <Link href={`/channels/${c.id}`}>
                    <Button variant="outline" size="sm" className="rounded-xl shrink-0 gap-1.5">
                      Open <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Mentors Tab */}
      {activeTab === "mentors" && (
        <div className="space-y-6">
          {/* Add Mentor */}
          <Card className="p-6 rounded-[2rem] shadow-lg border-border/50">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Add New Mentor
            </h2>
            <form onSubmit={handleAddMentor} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="m-name">Full Name <span className="text-destructive">*</span></Label>
                  <Input id="m-name" placeholder="e.g. Dr. Nguyen Van An" value={displayName} onChange={e => setDisplayName(e.target.value)} className="rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-subjects">Subjects <span className="text-muted-foreground text-xs">(comma-separated)</span></Label>
                  <Input id="m-subjects" placeholder="e.g. Mathematics, Physics" value={subjectsRaw} onChange={e => setSubjectsRaw(e.target.value)} className="rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="m-levels">Levels <span className="text-muted-foreground text-xs">(comma-separated)</span></Label>
                  <Input id="m-levels" placeholder="e.g. Grade 11, IGCSE" value={levelsRaw} onChange={e => setLevelsRaw(e.target.value)} className="rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-bio">Bio / Description</Label>
                  <Input id="m-bio" placeholder="Short description of the mentor" value={bio} onChange={e => setBio(e.target.value)} className="rounded-xl" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input id="m-anon" type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="w-4 h-4 rounded accent-primary" />
                <Label htmlFor="m-anon" className="cursor-pointer">Show as Anonymous Mentor</Label>
              </div>
              {successMsg && (
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm font-medium">
                  <CheckCircle className="w-4 h-4 shrink-0" /> {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl px-4 py-3 text-sm font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                </div>
              )}
              <Button type="submit" disabled={submitting} className="rounded-xl font-bold px-8">
                {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</> : <><Plus className="w-4 h-4 mr-2" />Add Mentor</>}
              </Button>
            </form>
          </Card>

          {/* Current Mentors */}
          <Card className="p-6 rounded-[2rem] shadow-lg border-border/50">
            <h2 className="text-xl font-bold mb-6">Current Mentors ({mentors.length})</h2>
            {mentors.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No mentors yet. Add one above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {mentors.map(m => (
                  <div key={m.id} className="flex items-start gap-4 p-4 rounded-2xl bg-muted/40 border border-border/50">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                      {m.isAnonymous ? "?" : m.displayName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="font-bold text-foreground">{m.isAnonymous ? "Anonymous Mentor" : m.displayName}</p>
                        {m.isAnonymous && <Badge variant="outline" className="text-xs">Anonymous</Badge>}
                      </div>
                      {m.bio && <p className="text-sm text-muted-foreground mb-2">{m.bio}</p>}
                      <div className="flex flex-wrap gap-1.5">
                        {m.subjects.map(s => <Badge key={s} className="bg-primary/10 text-primary border-0 text-xs">{s}</Badge>)}
                        {m.levels.map(l => <Badge key={l} variant="outline" className="text-xs">{l}</Badge>)}
                      </div>
                    </div>
                    <Button
                      variant="ghost" size="icon"
                      disabled={deleting === m.id}
                      onClick={() => handleDelete(m.id, m.displayName)}
                      className="shrink-0 text-destructive hover:bg-destructive/10 rounded-xl"
                    >
                      {deleting === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
