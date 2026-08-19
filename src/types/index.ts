// src/types/index.ts

// ----------------------------------------------------------------------------
// Unions / enums
// ----------------------------------------------------------------------------

export type Plan = 'free' | 'pro' | 'business';

export type QuestionType =
  | 'text'
  | 'number'
  | 'single_choice'
  | 'multi_choice'
  | 'single_visual'
  | 'multi_visual'
  | 'counter';

export type PricingType = 'none' | 'fixed' | 'per_unit' | 'coefficient';

export type QuoteStatus = 'sent' | 'expired';

export type BillingInterval = 'month' | 'year';

// ----------------------------------------------------------------------------
// 1. Profiles
// ----------------------------------------------------------------------------

export interface Profile {
  id: string;
  slug: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  phone: string | null;
  email_pro: string | null;
  city: string | null;
  intervention_zone: string | null;
  siret: string | null;
  website_url: string | null;
  logo_url: string | null;
  avatar_url: string | null;
  welcome_message: string | null;
  plan: Plan;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
}

// Champs nécessaires à la création d'un profil (après inscription)
export type NewProfile = Pick<
  Profile,
  'id' | 'slug' | 'first_name' | 'last_name'
>;

// ----------------------------------------------------------------------------
// 2. Secteurs
// ----------------------------------------------------------------------------

export interface PreconfiguredSector {
  id: string;
  name: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProSector {
  id: string;
  profile_id: string;
  preconfigured_sector_id: string | null;
  custom_sector_name: string | null;
  is_active: boolean;
  position: number;
  created_at: string;
}

export interface ProSectorListRow {
  id: string;
  custom_sector_name: string | null;
  is_active: boolean;
  position: number;
  preconfigured_sector_id: string | null;
  preconfigured_sectors: { name: string } | null;
}

export type NewProSector = Pick<
  ProSector,
  'profile_id' | 'preconfigured_sector_id' | 'custom_sector_name' | 'position'
>;

// ----------------------------------------------------------------------------
// 3. Questions
// ----------------------------------------------------------------------------

export interface PreconfiguredQuestion {
  id: string;
  preconfigured_sector_id: string;
  label: string;
  type: QuestionType;
  unit: string | null;
  is_required: boolean;
  is_hidden_by_default: boolean;
  position: number;
  pricing_type: PricingType;
  amount: number | null;
  unit_label: string | null;
  created_at: string;
}

export interface ProQuestion {
  id: string;
  pro_sector_id: string;
  label: string;
  type: QuestionType;
  unit: string | null;
  is_required: boolean;
  position: number;
  pricing_type: PricingType;
  amount: number | null;
  unit_label: string | null;
  created_at: string;
}

export type NewProQuestion = Pick<
  ProQuestion,
  'pro_sector_id' | 'label' | 'type' | 'unit' | 'is_required' | 'position'
>;

// ----------------------------------------------------------------------------
// 4. Options de réponse
// ----------------------------------------------------------------------------

export interface PreconfiguredQuestionOption {
  id: string;
  question_id: string;
  label: string;
  image_url: string | null;
  position: number;
}

export interface ProQuestionOption {
  id: string;
  question_id: string;
  label: string;
  image_url: string | null;
  position: number;
}

export type NewProQuestionOption = Pick<
  ProQuestionOption,
  'question_id' | 'label' | 'image_url' | 'position'
>;

// ----------------------------------------------------------------------------
// 5. Tarification des options
// ----------------------------------------------------------------------------

export interface PreconfiguredOptionPricing {
  id: string;
  profile_id: string;
  option_id: string;
  pricing_type: PricingType;
  amount: number | null;
  coefficient: number | null;
  unit_label: string | null;
}

export interface ProOptionPricing {
  id: string;
  profile_id: string;
  option_id: string;
  pricing_type: PricingType;
  amount: number | null;
  coefficient: number | null;
  unit_label: string | null;
}

// ----------------------------------------------------------------------------
// 6. Overrides de questions préconfigurées
// ----------------------------------------------------------------------------

export interface ProQuestionOverride {
  id: string;
  profile_id: string;
  preconfigured_question_id: string;
  is_hidden: boolean;
  position_override: number | null;
}

// ----------------------------------------------------------------------------
// 7. Devis
// ----------------------------------------------------------------------------

export interface Quote {
  id: string;
  profile_id: string;
  pro_sector_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  amount_min: number;
  amount_max: number;
  status: QuoteStatus;
  pdf_url: string | null;
  expires_at: string;
  created_at: string;
}

export interface QuoteAnswer {
  id: string;
  quote_id: string;
  preconfigured_question_id: string | null;
  pro_question_id: string | null;
  answer_text: string | null;
  answer_number: number | null;
  created_at: string;
}

export interface QuoteAnswerOption {
  id: string;
  quote_answer_id: string;
  preconfigured_option_id: string | null;
  pro_option_id: string | null;
}

// ----------------------------------------------------------------------------
// 8. Abonnements
// ----------------------------------------------------------------------------

export interface Subscription {
  id: string;
  profile_id: string;
  stripe_subscription_id: string;
  stripe_price_id: string;
  plan: Plan;
  billing_interval: BillingInterval;
  status: string; // statuts Stripe (active, past_due, canceled...) — pas verrouillé en union pour rester flexible
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------------------------
// 9. Server Action
//    - Résultat structuré retourné par toutes les Server Actions de mutation.
//      Évite les ty/catch dispersés côté client : on lit juste `success` / `error`
//      techniques (message déjà formulé en français)
//    - Utilisé pour toutes les mutations (Secteurs, Questionnaires, Tarifs...).
//      Permet au composant client d'afficher une erreur sans exposer les détails
//      techniques (message déjà formulé en français)
// ----------------------------------------------------------------------------
export interface ActionResult {
  success: boolean;
  error?: string;
}

// ----------------------------------------------------------------------------
// 10. Types de requêtes composées (jointures) — pas des tables  1:1,
// mais des formes réutilisées à plusieurs endroits de l'app
// ----------------------------------------------------------------------------

// Ligne "devis" affichée dans une liste (dashboard/accueil ET dashboard/devis),
// avec le nom du secteur résolu (préconfiguré ou custom)
export interface RecentQuoteRow {
  id: string;
  first_name: string;
  last_name: string;
  amount_min: number;
  amount_max: number;
  status: QuoteStatus;
  created_at: string;
  pro_sectors: {
    custom_sector_name: string | null;
    preconfigured_sectors: { name: string } | null;
  } | null;
}

// ----------------------------------------------------------------------------
// 11. Questions fusionnées (dashboard Questionnaires)
//    - Vue unifiée d'une question préconfigurée (+ son override éventuel)
//     et d'une question custom, pour affichage/tri/drag & drop dans une
//     seule liste par secteur.
// ----------------------------------------------------------------------------

export type QuestionSource = 'preconfigured' | 'custom';

export interface MergedQuestion {
  id: string; // preconfigured_question_id ou pro_question_id selon la `source`
  source: QuestionSource;
  label: string;
  type: QuestionType;
  unit: string | null;
  is_required: boolean;
  position: number; // position effective (override si préconfigurée, sinon position propre)
  is_hidden: boolean; // toujours false pour une question custom (pas de notion de masquage)
}

// Mise à jour de position à écrire en base après un drag & drop.
// `source` indique la table cible : pro_question_overrides.position_override
// (préconfigurée) ou pro_questions.position (custom)
export interface ReorderUpdate {
  id: string;
  source: QuestionSource;
  position: number;
}

// ----------------------------------------------------------------------------
// 12. Input — création/édition d'une question custom 
// ----------------------------------------------------------------------------
export interface QuestionOptionInput {
  label: string
}

export interface CustomQuestionInput {
  label: string;
  type: QuestionType;
  unit: string | null;
  is_required: boolean;
  options?: QuestionOptionInput[] // requis seulement pour les types à choix
}