# Admin Models & Pricing Page - Sorting, Search, Filtering

## Goal

Enhance `/src/routes/_app/admin.models.tsx` (admin pricing page at /admin/models) to support sorting by provider/company, alphabetical ordering, sorting by pricing, and search.

## Current State

- Table of `model_routes` ordered by `sort_order` then `alias` (server-side in query at line ~40)
- Columns: Model, Upstream, Cost in/out per 1M, Margin, Price in/out per 1M, Public, Active, Actions
- No search or client-side sorting UI

## Implementation Plan

### 1. Add imports

Add `useMemo` from react, and icons `Search`, `ArrowUp`, `ArrowDown`, `ArrowUpDown` from lucide-react.

### 2. Add state

Add `search` (string), `sortKey` ('provider' | 'name' | 'costIn' | 'costOut' | 'priceIn' | 'priceOut' | 'margin' | 'sortOrder'), `sortDir` ('asc' | 'desc').

### 3. Compute filtered and sorted rows

Create `useMemo` that:

- Filters by search across: display_name, alias, provider_label, upstream provider name, upstream_model (case-insensitive)
- Sorts by selected key with direction; for provider sort by provider label/name then by model name for stability; for pricing sort by numeric values

### 4. Update UI

- Add search input above table
- Make column headers clickable to toggle sort (show arrow indicator)
- Show "X results" count
- Render `rows` instead of `data`
- Keep all existing functionality (add/edit/delete/toggles)

## Files to Modify

- `src/routes/_app/admin.models.tsx`

## Notes

- Keep existing query that fetches from Supabase (admin context via client)
- Use `pricePerMillion` for customer price sorting
- Preserve existing form/edit/save logic unchanged
