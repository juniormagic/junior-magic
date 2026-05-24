"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { CardEditorItem } from "./card-editor-item";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Loader2, Trash2, Save, Upload, Download, Check } from "lucide-react";
import { toast } from "sonner";
import type { Card as FlashCard, Deck } from "@/lib/types";

const SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science",
  "Engineering", "Medicine", "History", "Languages", "Economics", "Other",
];

interface Props {
  mode: "create" | "edit";
  userId: string;
  deck?: Deck;
  initialCards?: FlashCard[];
}

export function DeckEditor({ mode, userId, deck, initialCards = [] }: Props) {
  const router = useRouter();

  const [title, setTitle] = useState(deck?.title ?? "");
  const [description, setDescription] = useState(deck?.description ?? "");
  const [subject, setSubject] = useState(deck?.subject ?? "");
  const [isPublic, setIsPublic] = useState(deck?.visibility === "public");
  const [cards, setCards] = useState<Omit<FlashCard, "deck_id" | "created_at">[]>(
    initialCards.length > 0
      ? initialCards
      : [{ id: crypto.randomUUID(), front: "", back: "", hint: null, notes: null, position: 0 }]
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // --- Autosave state ---
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  // --- Import/export state ---
  const [importOpen, setImportOpen] = useState(false);
  const [importPreview, setImportPreview] = useState<{ front: string; back: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Autosave refs ---
  // Always holds the latest component state so the interval never sees stale values
  const stateRef = useRef({ title, description, subject, isPublic, cards });
  // Tracks which card IDs exist in the database (starts with the loaded initialCards)
  const savedCardIdsRef = useRef(new Set(initialCards.map((c) => c.id)));
  const isSavingRef = useRef(false);
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Always holds the latest performAutoSave so the setInterval closure never goes stale
  const performAutoSaveRef = useRef<() => Promise<void>>(async () => {});

  // Keep stateRef in sync with the latest render values
  useEffect(() => {
    stateRef.current = { title, description, subject, isPublic, cards };
  });

  // ── Autosave ──────────────────────────────────────────────────────────────

  async function performAutoSave() {
    if (mode !== "edit" || !deck?.id) return;
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      const supabase = createClient();
      const { title: t, description: d, subject: s, isPublic: p, cards: c } = stateRef.current;
      if (!t.trim()) return;

      const validCards = c.filter(
        (card) => (card.front ?? "").trim() && (card.back ?? "").trim()
      );

      setAutoSaveStatus("saving");

      const { error: deckErr } = await supabase
        .from("decks")
        .update({
          title: t.trim(),
          description: d.trim() || null,
          subject: s || null,
          visibility: p ? "public" : "private",
        })
        .eq("id", deck.id);
      if (deckErr) throw deckErr;

      // Delete cards that were removed
      const currentIds = new Set(validCards.map((card) => card.id));
      const toDelete = [...savedCardIdsRef.current].filter((id) => !currentIds.has(id));
      if (toDelete.length > 0) {
        const { error: delErr } = await supabase.from("cards").delete().in("id", toDelete);
        if (delErr) throw delErr;
        toDelete.forEach((id) => savedCardIdsRef.current.delete(id));
      }

      // Upsert remaining valid cards
      for (let i = 0; i < validCards.length; i++) {
        const card = validCards[i];
        if (savedCardIdsRef.current.has(card.id)) {
          const { error: updErr } = await supabase
            .from("cards")
            .update({
              front: (card.front ?? "").trim(),
              back: (card.back ?? "").trim(),
              hint: card.hint?.trim() || null,
              notes: card.notes?.trim() || null,
              position: i,
            })
            .eq("id", card.id);
          if (updErr) throw updErr;
        } else {
          const { error: insErr } = await supabase.from("cards").insert({
            id: card.id,
            deck_id: deck.id,
            front: (card.front ?? "").trim(),
            back: (card.back ?? "").trim(),
            hint: card.hint?.trim() || null,
            notes: card.notes?.trim() || null,
            position: i,
          });
          if (insErr) throw insErr;
          savedCardIdsRef.current.add(card.id);
        }
      }

      setAutoSaveStatus("saved");
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => setAutoSaveStatus("idle"), 3000);
    } catch (err) {
      console.error("Autosave failed:", err);
      setAutoSaveStatus("idle");
    } finally {
      isSavingRef.current = false;
    }
  }

  // Keep the ref up to date so the interval always calls the latest closure
  useEffect(() => {
    performAutoSaveRef.current = performAutoSave;
  });

  // 10-second interval (edit mode only)
  useEffect(() => {
    if (mode !== "edit") return;
    const id = setInterval(() => performAutoSaveRef.current(), 10000);
    return () => clearInterval(id);
  }, [mode]);

  // Stable blur callback for CardEditorItem (delegates via ref so it's never stale)
  const handleBlurSave = useCallback(() => {
    performAutoSaveRef.current();
  }, []);

  // Cleanup saved-status timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  // ── Card mutations ────────────────────────────────────────────────────────

  const addCard = useCallback(() => {
    setCards((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        front: "",
        back: "",
        hint: null,
        notes: null,
        position: prev.length,
      },
    ]);
  }, []);

  const removeCard = useCallback((idx: number) => {
    setCards((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const updateCard = useCallback(
    (idx: number, field: keyof FlashCard, value: string) => {
      setCards((prev) =>
        prev.map((c, i) =>
          i === idx
            ? {
                ...c,
                [field]:
                  field === "hint" || field === "notes" ? value || null : value,
              }
            : c
        )
      );
    },
    []
  );

  // ── Export ────────────────────────────────────────────────────────────────

  function handleExport() {
    const validCards = cards.filter((c) => c.front.trim() && c.back.trim());
    if (validCards.length === 0) {
      toast.error("No cards to export");
      return;
    }
    const content = validCards
      .map((c) => `${c.front.trim()} ! ${c.back.trim()}`)
      .join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.trim() || "deck"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── Import ────────────────────────────────────────────────────────────────

  function handleImportFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = (ev.target?.result as string) ?? "";
      const parsed = text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && line.includes("!"))
        .map((line) => {
          const idx = line.indexOf("!");
          return { front: line.slice(0, idx).trim(), back: line.slice(idx + 1).trim() };
        })
        .filter((card) => card.front && card.back);
      if (parsed.length === 0) {
        toast.error('No valid cards found. Expected format: "front ! back"');
        return;
      }
      setImportPreview(parsed);
      setImportOpen(true);
    };
    reader.readAsText(file);
    // Reset so the same file can be re-imported if needed
    e.target.value = "";
  }

  function handleImportConfirm() {
    const count = importPreview.length;
    setCards((prev) => [
      ...prev,
      ...importPreview.map((p, i) => ({
        id: crypto.randomUUID(),
        front: p.front,
        back: p.back,
        hint: null as string | null,
        notes: null as string | null,
        position: prev.length + i,
      })),
    ]);
    setImportOpen(false);
    setImportPreview([]);
    toast.success(`Imported ${count} card${count !== 1 ? "s" : ""}`);
  }

  // ── Manual save ───────────────────────────────────────────────────────────

  async function handleSave() {
    if (!title.trim()) {
      toast.error("Deck title is required");
      return;
    }
    const validCards = cards.filter(
      (c) => (c.front ?? "").trim() && (c.back ?? "").trim()
    );
    if (validCards.length === 0) {
      toast.error("Add at least one card with front and back content");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      let deckId = deck?.id;

      if (mode === "create") {
        const { data: newDeck, error: deckErr } = await supabase
          .from("decks")
          .insert({
            owner_id: userId,
            title: title.trim(),
            description: description.trim() || null,
            subject: subject || null,
            visibility: isPublic ? "public" : "private",
          })
          .select()
          .single();

        if (deckErr) throw deckErr;
        deckId = newDeck.id;

        const { error: cardErr } = await supabase.from("cards").insert(
          validCards.map((c, i) => ({
            deck_id: deckId,
            front: (c.front ?? "").trim(),
            back: (c.back ?? "").trim(),
            hint: c.hint?.trim() || null,
            notes: c.notes?.trim() || null,
            position: i,
          }))
        );
        if (cardErr) throw cardErr;
      } else {
        // Update deck metadata
        const { error: deckErr } = await supabase
          .from("decks")
          .update({
            title: title.trim(),
            description: description.trim() || null,
            subject: subject || null,
            visibility: isPublic ? "public" : "private",
          })
          .eq("id", deckId!);
        if (deckErr) throw deckErr;

        // Delete cards removed from the editor (use savedCardIdsRef to know what's in DB)
        const currentIds = new Set(validCards.map((c) => c.id));
        const toDelete = [...savedCardIdsRef.current].filter((id) => !currentIds.has(id));
        if (toDelete.length > 0) {
          const { error: delErr } = await supabase
            .from("cards")
            .delete()
            .in("id", toDelete);
          if (delErr) throw delErr;
          toDelete.forEach((id) => savedCardIdsRef.current.delete(id));
        }

        // Upsert all valid cards (handles both existing and newly added)
        for (let i = 0; i < validCards.length; i++) {
          const c = validCards[i];
          if (savedCardIdsRef.current.has(c.id)) {
            const { error: updErr } = await supabase
              .from("cards")
              .update({
                front: (c.front ?? "").trim(),
                back: (c.back ?? "").trim(),
                hint: c.hint?.trim() || null,
                notes: c.notes?.trim() || null,
                position: i,
              })
              .eq("id", c.id);
            if (updErr) throw updErr;
          } else {
            const { error: insErr } = await supabase.from("cards").insert({
              id: c.id,
              deck_id: deckId!,
              front: (c.front ?? "").trim(),
              back: (c.back ?? "").trim(),
              hint: c.hint?.trim() || null,
              notes: c.notes?.trim() || null,
              position: i,
            });
            if (insErr) throw insErr;
            savedCardIdsRef.current.add(c.id);
          }
        }
      }

      toast.success(mode === "create" ? "Deck created!" : "Deck saved!");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save deck");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deck?.id) return;
    if (!confirm("Delete this deck and all its cards? This cannot be undone.")) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from("decks").delete().eq("id", deck.id);
    setDeleting(false);
    if (error) {
      toast.error("Failed to delete deck");
      return;
    }
    toast.success("Deck deleted");
    router.push("/dashboard");
    router.refresh();
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8">
      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,text/plain"
        className="hidden"
        onChange={handleImportFileChange}
      />

      {/* Autosave status indicator (edit mode only) */}
      {mode === "edit" && autoSaveStatus !== "idle" && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs shadow-md">
          {autoSaveStatus === "saving" ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">Saving...</span>
            </>
          ) : (
            <>
              <Check className="h-3 w-3 text-green-500" />
              <span>Saved</span>
            </>
          )}
        </div>
      )}

      {/* Deck metadata */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Calculus II"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What is this deck about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Subject</Label>
              <Select value={subject} onValueChange={(v) => setSubject(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Visibility</Label>
              <div className="flex items-center gap-3 pt-2">
                <Switch
                  id="public"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
                <Label htmlFor="public" className="cursor-pointer">
                  {isPublic ? "Public" : "Private"}
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-semibold">
            Cards ({cards.filter((c) => c.front || c.back).length})
          </h2>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleExport}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              Import
            </Button>
            <Button onClick={addCard} variant="outline" size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Add card
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {cards.map((card, idx) => (
            <CardEditorItem
              key={card.id}
              index={idx}
              card={card}
              onUpdate={updateCard}
              onRemove={() => removeCard(idx)}
              onBlur={mode === "edit" ? handleBlurSave : undefined}
              canRemove={cards.length > 1}
            />
          ))}
        </div>

        <Button onClick={addCard} variant="outline" className="w-full gap-2">
          <Plus className="w-4 h-4" />
          Add card
        </Button>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <div>
          {mode === "edit" && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="gap-2"
            >
              {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
              <Trash2 className="w-4 h-4" />
              Delete deck
            </Button>
          )}
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {mode === "create" ? "Create deck" : "Save changes"}
        </Button>
      </div>

      {/* Import preview dialog */}
      <Dialog open={importOpen} onOpenChange={(open) => { setImportOpen(open); if (!open) setImportPreview([]); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Import cards</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {importPreview.length} card{importPreview.length !== 1 ? "s" : ""} will be added to this deck.
            </p>
            <ScrollArea className="h-64 rounded-md border p-3">
              <div className="space-y-2">
                {importPreview.map((card, i) => (
                  <div key={i} className="border-b pb-2 text-sm last:border-0 last:pb-0">
                    <p className="font-medium">{card.front}</p>
                    <p className="text-muted-foreground">{card.back}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button onClick={handleImportConfirm}>
              Add {importPreview.length} card{importPreview.length !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
