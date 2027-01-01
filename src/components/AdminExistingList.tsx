"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Search, Trash2, X } from "lucide-react";

export interface AdminManagedItem {
  id: string;
  title: string;
  subtitle?: string;
  badges?: string[];
  imageUrl?: string | null;
}

interface AdminExistingListProps {
  heading: string;
  items: AdminManagedItem[];
  editingId?: string | null;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  emptyText?: string;
  searchable?: boolean;
}

export function AdminExistingList({
  heading,
  items,
  editingId,
  onEdit,
  onDelete,
  emptyText = "No items in this section yet.",
  searchable = true,
}: AdminExistingListProps) {
  const [query, setQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        (it.subtitle || "").toLowerCase().includes(q) ||
        (it.badges || []).some((b) => b.toLowerCase().includes(q))
    );
  }, [items, query]);

  return (
    <div className="mt-8 border-t pt-6" style={{ borderColor: "var(--border-dark)" }}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-black" style={{ color: "var(--ink)" }}>
          {heading} ({items.length})
        </h3>

        {searchable && items.length > 2 && (
          <div
            className="font-sans-ui flex items-center gap-2 border px-3 py-1.5 text-xs"
            style={{ backgroundColor: "var(--paper)", borderColor: "var(--border-dark)" }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--muted)" }} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter existing items…"
              aria-label="Filter existing items"
              className="w-48 bg-transparent outline-none sm:w-64"
              style={{ color: "var(--ink)" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="cursor-pointer p-0.5"
                aria-label="Clear filter"
              >
                <X className="h-3 w-3" style={{ color: "var(--muted)" }} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p
          className="font-sans-ui border px-4 py-4 text-xs"
          style={{
            backgroundColor: "var(--paper)",
            borderColor: "var(--border)",
            color: "var(--muted)",
          }}
        >
          {emptyText}
        </p>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            const isConfirming = confirmDeleteId === item.id;
            return (
              <div
                key={item.id}
                className="font-sans-ui flex flex-col gap-3 border p-3 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  backgroundColor: isEditing ? "var(--gold-pale)" : "var(--paper)",
                  borderColor: isEditing ? "var(--gold)" : "var(--border)",
                }}
              >
                <div className="flex min-w-0 items-start gap-3">
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-12 w-16 shrink-0 border object-cover"
                      style={{ borderColor: "var(--border-dark)" }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    {item.badges && item.badges.length > 0 && (
                      <div className="mb-1 flex flex-wrap gap-1.5">
                        {item.badges.map((b, i) => (
                          <span
                            key={`${item.id}-b-${i}`}
                            className="px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase"
                            style={{
                              backgroundColor: "var(--cream)",
                              color: "var(--red)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    )}
                    <p
                      className="truncate text-xs font-bold sm:text-sm"
                      style={{ color: "var(--ink)" }}
                    >
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p
                        className="mt-0.5 truncate text-[11px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(item.id)}
                    className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-[11px] font-bold uppercase cursor-pointer"
                    style={{
                      backgroundColor: isEditing ? "var(--ink)" : "var(--cream)",
                      borderColor: "var(--ink)",
                      color: isEditing ? "#ffffff" : "var(--ink)",
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                    {isEditing ? "Editing" : "Edit"}
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-bold uppercase text-white cursor-pointer"
                        style={{ backgroundColor: "var(--red)" }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="border px-2 py-1.5 text-[11px] font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-[11px] font-bold uppercase cursor-pointer"
                      style={{
                        borderColor: "var(--border-dark)",
                        color: "var(--red)",
                        backgroundColor: "var(--cream)",
                      }}
                      title="Delete post"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
