# Fix landing page sidebar (stop moving)

## Goal

Make the sidebar on the landing page behave like a normal sidebar (scroll with the page, not sticky/fixed viewport height).

## Change

- `src/routes/index.tsx:54` - change aside className from:
  `className="flex h-screen w-60 shrink-0 flex-col border-r bg-sidebar sticky top-0"`
  to:
  `className="flex w-60 shrink-0 flex-col border-r bg-sidebar"`

## Validation

- Load `/` and scroll the page - sidebar scrolls normally with content.

## Notes

- Only touch the landing page (`src/routes/index.tsx`). No other files.
