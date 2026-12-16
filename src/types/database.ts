/**
 * Convenience re-exports for app code.
 * - Domain constants: src/types/domain.ts
 * - Generated DB types: src/types/supabase.ts
 */
import type { Tables } from './supabase'

export { HANGOVER_LABELS, HANGOVER_RATINGS, type HangoverRating } from './domain'

export type Game = Tables<'games'>

/** Ingredient line on a cocktail (jsonb column; shape enforced in app validators). */
export type CocktailIngredient = { item: string; amount: string }

/** cocktails.ingredients is jsonb in Postgres; treat as typed lines in app code. */
export type Cocktail = Omit<Tables<'cocktails'>, 'ingredients'> & {
  ingredients: CocktailIngredient[] | null
}
