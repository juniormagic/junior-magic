"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { CardPreview } from "./card-preview";
import { SymbolPicker } from "../editor/symbol-picker";
import type { Card as FlashCard } from "@/lib/types";

interface Props {
  index: number;
  card: Omit<FlashCard, "deck_id" | "created_at">;
  onUpdate: (idx: number, field: keyof FlashCard, value: string) => void;
  onRemove: () => void;
  onBlur?: () => void;
  canRemove: boolean;
}

export function CardEditorItem({ index, card, onUpdate, onRemove, onBlur, canRemove }: Props) {
  const [showExtra, setShowExtra] = useState(false);
  const frontRef = useRef<HTMLTextAreaElement>(null);
  const backRef = useRef<HTMLTextAreaElement>(null);
  const [activeField, setActiveField] = useState<"front" | "back">("front");

  function insertSymbol(sym: string) {
    const ref = activeField === "front" ? frontRef : backRef;
    const ta = ref.current;
    if (!ta) return;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const newVal = ta.value.slice(0, start) + sym + ta.value.slice(end);
    onUpdate(index, activeField, newVal);
    // restore cursor after React re-render
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + sym.length, start + sym.length);
    });
  }

  return (
    <Card className="border-2">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">Card {index + 1}</span>
        <div className="flex items-center gap-1">
          <SymbolPicker onInsert={insertSymbol} />
          {canRemove && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onRemove}
              className="text-destructive hover:text-destructive h-8 w-8"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Front */}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Front</Label>
          <Tabs defaultValue="edit" className="w-full">
            <TabsList className="h-7 text-xs mb-1">
              <TabsTrigger value="edit" className="h-6 text-xs px-2">Edit</TabsTrigger>
              <TabsTrigger value="preview" className="h-6 text-xs px-2">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="mt-0">
              <Textarea
                ref={frontRef}
                placeholder="Front of card — supports LaTeX: $E = mc^2$ or $$\int_a^b f(x)\,dx$$"
                value={card.front}
                onChange={(e) => onUpdate(index, "front", e.target.value)}
                onFocus={() => setActiveField("front")}
                onBlur={onBlur}
                rows={3}
                className="font-mono text-sm resize-y"
              />
            </TabsContent>
            <TabsContent value="preview" className="mt-0">
              <div className="min-h-[72px] border rounded-md p-3 bg-muted/30">
                <CardPreview content={card.front} />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Back */}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Back</Label>
          <Tabs defaultValue="edit" className="w-full">
            <TabsList className="h-7 text-xs mb-1">
              <TabsTrigger value="edit" className="h-6 text-xs px-2">Edit</TabsTrigger>
              <TabsTrigger value="preview" className="h-6 text-xs px-2">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="mt-0">
              <Textarea
                ref={backRef}
                placeholder="Back of card — answer, definition, or explanation"
                value={card.back}
                onChange={(e) => onUpdate(index, "back", e.target.value)}
                onFocus={() => setActiveField("back")}
                onBlur={onBlur}
                rows={3}
                className="font-mono text-sm resize-y"
              />
            </TabsContent>
            <TabsContent value="preview" className="mt-0">
              <div className="min-h-[72px] border rounded-md p-3 bg-muted/30">
                <CardPreview content={card.back} />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Hint/Notes toggle */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 text-xs text-muted-foreground gap-1"
          onClick={() => setShowExtra(!showExtra)}
        >
          {showExtra ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          {showExtra ? "Hide" : "Add"} hint &amp; notes
        </Button>

        {showExtra && (
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Hint (optional)</Label>
              <Input
                placeholder="A clue shown during study"
                value={card.hint ?? ""}
                onChange={(e) => onUpdate(index, "hint", e.target.value)}
                onBlur={onBlur}
                className="text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Notes (optional)</Label>
              <Textarea
                placeholder="Extra context, shown after rating"
                value={card.notes ?? ""}
                onChange={(e) => onUpdate(index, "notes", e.target.value)}
                onBlur={onBlur}
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
