const urls = import.meta.glob(
  [
    "./art/*.webp",
    "!./art/{standing-three-quarter,workroom,tap,sleep,stride*,turn*,airborne,crouch,land,chair,desk,brass-lamp,filing-cabinet,binders,flowers,seated-*,evidence-board}.webp",
  ],
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;
export const art = (name: string) =>
  urls["./art/" + name.split("/").pop() + ".webp"];
