"use client";

import { useState, useCallback } from "react";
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
import { Plus, Loader2, Trash2, Save } from "lucide-react";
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
  const supabase = createClient();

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
          i === idx ? { ...c, [field]: value || null } : c
        )
      );
    },
    []
  );

  async function handleSave() {
    if (!title.trim()) {
      toast.error("Deck title is required");
      return;
    }
    const validCards = cards.filter((c) => c.front.trim() && c.back.trim());
    if (validCards.length === 0) {
      toast.error("Add at least one card with front and back content");
      return;
    }

    setSaving(true);
    try {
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
            front: c.front.trim(),
            back: c.back.trim(),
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

        // Upsert cards: delete removed, upsert existing/new
        const existingIds = initialCards.map((c) => c.id);
        const currentIds = validCards
          .filter((c) => existingIds.includes(c.id))
          .map((c) => c.id);
        const toDelete = existingIds.filter((id) => !currentIds.includes(id));

        if (toDelete.length > 0) {
          await supabase.from("cards").delete().in("id", toDelete);
        }

        for (let i = 0; i < validCards.length; i++) {
          const c = validCards[i];
          if (existingIds.includes(c.id)) {
            await supabase
              .from("cards")
              .update({
                front: c.front.trim(),
                back: c.back.trim(),
                hint: c.hint?.trim() || null,
                notes: c.notes?.trim() || null,
                position: i,
              })
              .eq("id", c.id);
          } else {
            await supabase.from("cards").insert({
              id: c.id,
              deck_id: deckId!,
              front: c.front.trim(),
              back: c.back.trim(),
              hint: c.hint?.trim() || null,
              notes: c.notes?.trim() || null,
              position: i,
            });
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

  return (
    <div className="space-y-8">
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Cards ({cards.filter((c) => c.front || c.back).length})
          </h2>
          <Button onClick={addCard} variant="outline" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Add card
          </Button>
        </div>

        <div className="space-y-4">
          {cards.map((card, idx) => (
            <CardEditorItem
              key={card.id}
              index={idx}
              card={card}
              onUpdate={updateCard}
              onRemove={() => removeCard(idx)}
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
    </div>
  );
}
