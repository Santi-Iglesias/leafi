import { describe, expect, it } from "vitest";
import {
  addFavorite,
  deleteFavorite,
  formatMessage,
  updateFavorite,
  type FavoriteMessage,
  type MessageToken,
} from "@/lib/voiceBoard";

describe("favorites", () => {
  it("saves a message as a favorite and rejects empty messages", () => {
    expect(addFavorite([], [])).toEqual({ ok: false, reason: "empty" });

    const tokens: MessageToken[] = [
      { type: "builtin", id: "want" },
      { type: "builtin", id: "food" },
    ];
    const saved = addFavorite([], tokens, "fav-1");

    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(saved.favorites).toEqual([{ id: "fav-1", tokens }]);
  });

  it("prevents duplicate favorites for built-in, custom, and mixed messages", () => {
    const firstTokens: MessageToken[] = [
      { type: "builtin", id: "want" },
      { type: "custom", text: "Mate" },
    ];
    const first = addFavorite([], firstTokens, "fav-1");
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const duplicateCaseAndSpace: MessageToken[] = [
      { type: "builtin", id: "want" },
      { type: "custom", text: "  mate  " },
    ];
    expect(addFavorite(first.favorites, duplicateCaseAndSpace)).toEqual({
      ok: false,
      reason: "duplicate",
    });

    const differentOrder: MessageToken[] = [
      { type: "custom", text: "Mate" },
      { type: "builtin", id: "want" },
    ];
    const second = addFavorite(first.favorites, differentOrder, "fav-2");
    expect(second.ok).toBe(true);
  });

  it("edits an existing favorite, rejects duplicates against others, and allows saving unchanged", () => {
    const favorites: FavoriteMessage[] = [
      {
        id: "fav-1",
        tokens: [
          { type: "builtin", id: "want" },
          { type: "builtin", id: "sleep" },
        ],
      },
      {
        id: "fav-2",
        tokens: [
          { type: "builtin", id: "want" },
          { type: "builtin", id: "rest" },
        ],
      },
    ];

    expect(updateFavorite(favorites, "fav-1", [])).toEqual({
      ok: false,
      reason: "empty",
    });

    expect(
      updateFavorite(favorites, "missing", [{ type: "builtin", id: "yes" }]),
    ).toEqual({
      ok: false,
      reason: "not_found",
    });

    const unchanged = updateFavorite(favorites, "fav-1", [
      { type: "builtin", id: "want" },
      { type: "builtin", id: "sleep" },
    ]);
    expect(unchanged.ok).toBe(true);

    const conflict = updateFavorite(favorites, "fav-1", [
      { type: "builtin", id: "want" },
      { type: "builtin", id: "rest" },
    ]);
    expect(conflict).toEqual({ ok: false, reason: "duplicate" });

    const edited = updateFavorite(favorites, "fav-1", [
      { type: "builtin", id: "want" },
      { type: "builtin", id: "blanket" },
    ]);
    expect(edited.ok).toBe(true);
    if (!edited.ok) return;
    expect(formatMessage(edited.favorite.tokens, "es")).toBe("Quiero manta");
    expect(formatMessage(edited.favorite.tokens, "en")).toBe("I want blanket");
  });

  it("deletes a favorite by ID", () => {
    const favorites: FavoriteMessage[] = [
      { id: "fav-1", tokens: [{ type: "builtin", id: "yes" }] },
      { id: "fav-2", tokens: [{ type: "builtin", id: "no" }] },
    ];

    expect(deleteFavorite(favorites, "fav-1")).toEqual([
      { id: "fav-2", tokens: [{ type: "builtin", id: "no" }] },
    ]);
  });

  it("resolves saved favorites in both Spanish and English without breaking", () => {
    const saved = addFavorite(
      [],
      [
        { type: "builtin", id: "dontWant" },
        { type: "builtin", id: "medicine" },
        { type: "custom", text: "ahora" },
      ],
      "fav-1",
    );
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;

    expect(formatMessage(saved.favorite.tokens, "es")).toBe(
      "No quiero remedio ahora",
    );
    expect(formatMessage(saved.favorite.tokens, "en")).toBe(
      "I don't want medicine ahora",
    );
  });
});
