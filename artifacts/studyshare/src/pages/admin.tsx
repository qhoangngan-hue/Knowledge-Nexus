import { useState } from "react";
import { useListMentors } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Plus, Trash2, Loader2, Lock, CheckCircle, AlertCircle, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const ADMIN_SECRET = "studyshare-admin-2024";

export default function Admin() {
  const queryClient = useQueryClient();
  const { data, refetch } = useListMentors();
  const mentors = data?.mentors ?? [];

  const [authed, setAuthed] = useState(false);
  const [secretInput, setSecretInput] = useState("");
  const [authError, setAuthError] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [subjectsRaw, setSubjectsRaw] = useState("");
  const [levelsRaw, setLevelsRaw] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleAuth = () => {
    if (secretInput === ADMIN_SECRET) {
      setAuthed(true);
      setAuthError(false);
    } else {
      setAuthError(true);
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
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": ADMIN_SECRET,
        },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio: bio.trim() || null,
          subjects: subjectsRaw.split(",").map(s => s.trim()).filter(Boolean),
          levels: levelsRaw.split(",").map(s => s.trim()).filter(Boolean),
          isAnonymous,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create mentor");
      }
      setSuccessMsg(`Mentor "${displayName.trim()}" added successfully!`);
      setDisplayName(""); setBio(""); setSubjectsRaw(""); setLevelsRaw(""); setIsAnonymous(false);
      refetch();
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
      refetch();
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
            {authError && (
              <p className="text-sm text-destructive">Incorrect secret. Try again.</p>
            )}
            <Button onClick={handleAuth} className="w-full rounded-xl font-bold">
              <ShieldCheck className="w-4 h-4 mr-2" /> Unlock Admin Panel
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-foreground mb-1">Admin Panel</h1>
          <p className="text-muted-foreground">Manage mentor profiles shown on the Mentors page.</p>
        </div>
        <Badge className="bg-green-100 text-green-700 border-green-200 font-bold px-3 py-1.5">
          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Admin
        </Badge>
      </div>

      {/* Add Mentor Form */}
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
              <Input id="m-levels" placeholder="e.g. Grade 11, Grade 12, IGCSE" value={levelsRaw} onChange={e => setLevelsRaw(e.target.value)} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="m-bio">Bio / Description</Label>
              <Input id="m-bio" placeholder="Short description of the mentor" value={bio} onChange={e => setBio(e.target.value)} className="rounded-xl" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="m-anon"
              type="checkbox"
              checked={isAnonymous}
              onChange={e => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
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
            {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...</> : <><Plus className="w-4 h-4 mr-2" /> Add Mentor</>}
          </Button>
        </form>
      </Card>

      {/* Current Mentors */}
      <Card className="p-6 rounded-[2rem] shadow-lg border-border/50">
        <h2 className="text-xl font-bold mb-6">Current Mentors ({mentors.length})</h2>
        {mentors.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No mentors yet. Add one above!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mentors.map((m) => (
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
                    {m.subjects.map(s => (
                      <Badge key={s} className="bg-primary/10 text-primary border-0 text-xs">{s}</Badge>
                    ))}
                    {m.levels.map(l => (
                      <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={deleting === m.id}
                  onClick={() => handleDelete(m.id, m.displayName)}
                  className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl"
                >
                  {deleting === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
