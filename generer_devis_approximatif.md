# BatiDevis — Documentation du projet

## 1. Concept

**BatiDevis** est un SaaS en marque blanche qui permet à n'importe quel professionnel du bâtiment de proposer à ses clients un outil de devis approximatif en ligne, sans que le pro ait forcément un site web.

Inspiré de la fonctionnalité [Estimer mes travaux](https://devis.monsieurpeinture.com/client/estimations) de Monsieur Peinture, mais générique et accessible à tous les pros du bâtiment.

---

## 2. Le double public

### Le professionnel (client du SaaS)

- Choisit ses secteurs d'activité (peinture, maçonnerie, rénovation...) parmi une liste préconfigurée ou en ajoutant les siens
- Chaque secteur a son propre questionnaire intelligent avec des questions préconçues qu'il peut enrichir
- Renseigne ses prix/tarifs pour que le devis généré soit cohérent
- Personnalise l'expérience client (logo, couleurs, typo, URL custom)
- Personnalise le PDF de devis envoyé au client
- Intègre via un bouton sur son site OU en envoyant simplement un lien direct à son client

### Le client final

- Répond à un questionnaire en étapes (style funnel/wizard)
- Donne son email
- Reçoit un devis approximatif en PDF

---

## 3. Intégration du bouton

Le pro obtient dans son dashboard :

- **Un lien direct** à envoyer à ses clients (SMS, WhatsApp, email...)
- **Un code HTML** à copier-coller sur son site web
- **Un message pré-rédigé** à envoyer à son développeur/webmaster
- **Un QR Code** téléchargeable (à imprimer sur cartes de visite, devis papier...)

Le bouton = un simple lien `<a href="https://batiDevis.com/son-slug">` que le pro copie-colle ou transmet. Les tutoriels visuels par CMS (WordPress, Wix...) seront ajoutés après le MVP.

---

## 4. Stack technique

| Couche               | Technologie                                        | Raison                                            |
| -------------------- | -------------------------------------------------- | ------------------------------------------------- |
| Frontend             | Next.js 16.2.9 (App Router) + Tailwind v4 + Shadcn | Stack maîtrisée                                   |
| Auth + BDD + Storage | Supabase                                           | PostgreSQL + Auth + Storage out of the box        |
| Emails               | Resend (SMTP custom branché sur Supabase Auth)     | Simple, moderne, gratuit pour démarrer            |
| PDF                  | React PDF                                          | Génération côté serveur                           |
| Paiements            | Stripe                                             | Standard du SaaS                                  |
| Déploiement          | Vercel                                             | Natif Next.js, zéro config                        |
| i18n                 | next-intl                                          | Préparé dès le départ, FR uniquement au lancement |

---

## 5. Vision produit

- **Nom** : BatiDevis
- **Cible géographique** : France d'abord, international ensuite
- **Langue** : Français au lancement. L'i18n sera préparée dans le code dès le départ (next-intl) sans tout traduire — pas de refactoring plus tard
- **Associé** : un associé non-dev orienté design qui prend en charge les maquettes

---

## 6. Modèle d'accès

```markdown
Le pro s'inscrit
↓
Plan Free par défaut + 14j accès Business complet (sans carte bancaire)
↓
Au bout de 14j → retombe sur Free
→ Upgrade vers Pro ou Business s'il veut plus
```

---

## 7. Plan tarifaire

| Fonctionnalité               | Free                                | Pro               | Business          |
| ---------------------------- | ----------------------------------- | ----------------- | ----------------- |
| **Prix**                     | 0€/mois                             | 19€/mois          | 39€/mois          |
| **Essai**                    | 14j accès complet · Sans engagement | 14j accès complet | 14j accès complet |
| **Secteurs d'activité**      | 1                                   | 5                 | Illimité          |
| **Devis générés/mois**       | 10                                  | 50                | Illimité          |
| **Utilisateurs**             | 1                                   | 1                 | 3                 |
| **Questions préconfigurées** | ✅                                  | ✅                | ✅                |
| **Questions custom**         | ❌                                  | ✅                | ✅                |
| **Logo & couleurs**          | ❌                                  | ✅                | ✅                |
| **Typographie custom**       | ❌                                  | ✅                | ✅                |
| **URL personnalisée**        | ❌                                  | ✅                | ✅                |
| **Génération PDF**           | ✅                                  | ✅                | ✅                |
| **PDF personnalisé**         | ❌                                  | ✅                | ✅                |
| **Statistiques**             | ❌                                  | Basiques          | Avancées + export |
| **Lien de partage**          | ✅                                  | ✅                | ✅                |
| **Bouton intégrable**        | ✅                                  | ✅                | ✅                |
| **QR Code**                  | ✅                                  | ✅                | ✅                |
| **Mention "BatiDevis"**      | ✅                                  | ❌                | ❌                |
| **Support**                  | Email                               | Prioritaire 24h   | Dédié             |

> ⚠️ Le tableau tarifaire n'est pas définitif — notamment la section "Personnalisation page client" sera enrichie au fil du projet.
> API & webhooks : retirés du MVP, à ajouter plus tard quand des clients Business en auront besoin.

### Règles métier tarifaires

- Les 14j d'essai sont liés au **compte**, pas au plan — pas de nouvel essai lors d'un changement de plan
- Upgrade/Downgrade à volonté via Stripe (prorata automatique)
- Un secteur désactivé **compte** dans la limite — seule la suppression libère une place
- Remise annuelle prévue (% à définir lors de la monétisation avec Stripe)

---

## 8. Architecture technique

### Les 3 espaces de l'app

```markdown
BatiDevis
├── (marketing) → pages publiques du SaaS (accueil, pricing, login, register)
├── (dashboard) → espace privé du pro (protégé par auth)
└── [slug] → espace client public (page de devis personnalisée)
```

### Structure des routes Next.js (complète)

```markdown
app/
├── (marketing)/
│ ├── page.tsx → Accueil BatiDevis (/)
│ ├── fonctionnalites/page.tsx → Fonctionnalités
│ ├── pricing/page.tsx → Tarifs
│ ├── contact/page.tsx → Contact
│ ├── faq/page.tsx → FAQ complète
│ ├── guide/page.tsx → Guide (prévu, pas en navbar MVP)
│ ├── login/page.tsx → Connexion
│ │ └── forgot-password/page.tsx → Mot de passe oublié
│ ├── register/page.tsx → Inscription
│ ├── mentions-legales/page.tsx → Mentions légales
│ ├── cgu/page.tsx → CGU
│ └── politique-de-confidentialite/
│ page.tsx → Politique de confidentialité
│
├── (dashboard)/
│ ├── layout.tsx → vérifie que le pro est connecté
│ ├── dashboard/page.tsx → Accueil dashboard
│ ├── dashboard/secteurs/page.tsx → Secteurs d'activité
│ ├── dashboard/questionnaires/page.tsx → Questionnaires
│ ├── dashboard/tarifs/page.tsx → Tarifs
│ ├── dashboard/apparence/page.tsx → Apparence
│ ├── dashboard/integration/page.tsx → Intégration & Partage
│ ├── dashboard/devis/page.tsx → Devis générés
│ │ └── [id]/page.tsx → Détail d'un devis
│ ├── dashboard/statistiques/page.tsx → Statistiques
│ └── dashboard/parametres/page.tsx → Paramètres
│
└── [slug]/
├── page.tsx → Page d'accueil du pro
├── questionnaire/page.tsx → Tunnel de devis (step-by-step)
└── merci/page.tsx → Page de confirmation
```

### Le slug

URL unique de chaque pro (ex: `batiDevis.com/plomberie-dupont`). Next.js lit le slug, Supabase trouve le pro correspondant, et affiche sa page personnalisée.

Si le pro a un site perso (`plomberie-dupont.com`), il renseigne son URL dans les paramètres. Un bouton "Retour au site" apparaît alors sur sa page client `[slug]`.

### Lien entre secteurs, questionnaires et tarifs

```markdown
Secteur d'activité (ex: Peinture)
↓
Questionnaire (questions liées à ce secteur)
↓
Tarifs (prix liés à chaque réponse)
↓
Devis généré (fourchette min-max)
```

### Terminologie importante

- **Secteur préconfiguré** : secteur créé par BatiDevis, disponible pour tous les pros
- **Secteur custom** : secteur créé par le pro lui-même (Pro/Business uniquement)
- **Question préconfigurée** : question rédigée par BatiDevis, associée automatiquement à un secteur
- **Question custom** : question rédigée par le pro pour enrichir son questionnaire (Pro/Business uniquement)

### Moteur de calcul du devis

Pour chaque réponse possible, le pro configure :

- **Aucun impact prix** → question informative uniquement
- **Prix fixe** → ex: Salon = 200€
- **Prix au m²/unité** → ex: 15€/m²
- **Coefficient** → ex: +20% si "mauvais état des murs"

Le devis généré affiche une **fourchette min-max** calculée automatiquement.
L'estimation se calcule en **temps réel côté client** pendant le remplissage du questionnaire.

### Règles métier du moteur de calcul

- Le coefficient s'applique **en pourcentage sur le cumul total calculé jusque-là** — pas sur une seule question
- Les coefficients sont appliqués **en dernier**, après tous les prix fixes et prix au m²
- Les coefficients sont toujours **positifs** pour le MVP (pas de remise via coefficient)
- Le badge des types de tarif est toujours **`neutral`** — pas de couleur conditionnelle selon la valeur

### Types de réponse disponibles dans les questionnaires

- Texte libre
- Nombre (champ numérique + unité)
- Choix unique (boutons radio)
- Choix multiple (cases à cocher)
- Cartes visuelles (image + texte + compteur optionnel) — si une option a une image, toutes doivent en avoir
- Compteur quantité ([−] nombre [+])

### Rôle de Supabase

```markdown
Next.js (frontend + API routes)
↕
Supabase
├── Auth → inscription / connexion du pro
├── PostgreSQL → toutes les données (pros, devis, questionnaires...)
└── Storage → logos, photos uploads par les pros
```

---

## 9. Arborescence détaillée

### Espace Marketing

#### Navbar

```markdown
Logo | Fonctionnalités · Tarifs · Contact | Se connecter · Commencer gratuitement
```

> ⚠️ FAQ n'est PAS dans la navbar. Elle apparaît en section sur la page d'accueil avec un lien "voir toute la FAQ" → `/faq`.

#### Footer

```markdown
Logo + tagline
Produit : Fonctionnalités · Tarifs · FAQ · Guide
Entreprise : Contact · Mentions légales · CGU · Politique de confidentialité
```

#### Page d'accueil `/`

| #   | Section                                                                  |
| --- | ------------------------------------------------------------------------ |
| 1   | Header / Navbar                                                          |
| 2   | Hero (Titre · Sous-titre · 2 CTA · Visuel)                               |
| 3   | Barre de réassurance (Sans CB · 14j essai · Résiliation libre · Support) |
| 4   | Problème / Solution (3 douleurs → 3 solutions)                           |
| 5   | Comment ça marche (3 étapes + screenshot par étape)                      |
| 6   | Aperçu du produit (Screenshots dashboard + page client)                  |
| 7   | Fonctionnalités clés (4 à 6 cartes)                                      |
| 8   | Tarifs (aperçu 3 plans → lien /pricing)                                  |
| 9   | FAQ (5-6 questions → lien /faq)                                          |
| 10  | Témoignages (placeholder MVP)                                            |
| 11  | CTA final → /register                                                    |
| 12  | Footer                                                                   |

#### `/fonctionnalites`

| #   | Section                                                          |
| --- | ---------------------------------------------------------------- |
| 1   | Hero                                                             |
| 2-6 | Fonctionnalité 1 à 5 (texte + screenshot alternés gauche/droite) |
| 7   | CTA final → /register                                            |

#### `/pricing`

| #   | Section                                                        |
| --- | -------------------------------------------------------------- |
| 1   | Hero + bascule mensuel/annuel                                  |
| 2   | Tableau 3 plans (Free · Pro · Business) avec CTA essai gratuit |
| 3   | Mention discrète "+10 collaborateurs → Contactez-nous"         |
| 4   | FAQ Tarifs (5 questions)                                       |
| 5   | CTA final → /register                                          |

Sous chaque bouton CTA :

```markdown
Plan Free : ✓ Gratuit pour toujours · 14j d'accès Business complet
Plan Pro/Bus : ✓ 14j d'essai complet · Sans carte bancaire
```

#### `/contact`

| #   | Section                                                         |
| --- | --------------------------------------------------------------- |
| 1   | Hero                                                            |
| 2   | Mention client final ("Contactez directement le professionnel") |
| 3   | Formulaire (Nom · Email · Sujet liste déroulante · Message)     |
| 4   | Informations complémentaires (Email direct · Délai de réponse)  |

#### `/faq`

| #   | Section                                                                              |
| --- | ------------------------------------------------------------------------------------ |
| 1   | Hero                                                                                 |
| 2   | Questions par catégorie (Général · Tarifs · Fonctionnalités · Intégration · Support) |
| 3   | CTA → /contact                                                                       |

#### `/login`

| #   | Section                                                                                             |
| --- | --------------------------------------------------------------------------------------------------- |
| 1   | Logo (cliquable → /)                                                                                |
| 2   | Split screen gauche (Google · séparateur "ou" · Email · MDP · Mot de passe oublié · Lien /register) |
| 3   | Split screen droite (Visuel + tagline)                                                              |

#### `/forgot-password`

| #   | Section                                                       |
| --- | ------------------------------------------------------------- |
| 1   | Logo                                                          |
| 2   | Formulaire email · Retour /login                              |
| 3   | État succès (formulaire remplacé par message de confirmation) |

#### `/register`

| #   | Section                                                                                   |
| --- | ----------------------------------------------------------------------------------------- |
| 1   | Logo                                                                                      |
| 2   | Split screen gauche (Google · séparateur "ou" · Prénom · Nom · Email · MDP · Lien /login) |
| 3   | Split screen droite (Visuel + tagline)                                                    |

**Parcours inscription :**

```markdown
Formulaire → Email de confirmation (lien cliquable) → Dashboard
Google → Dashboard direct (pas de confirmation email, déjà vérifiée par Google)
```

#### Pages légales

Structure commune : Titre + date de dernière mise à jour · Contenu · Contact

- `/mentions-legales` : Éditeur · Hébergeur · Propriété intellectuelle
- `/cgu` : Conditions d'utilisation · Responsabilités · Résiliation · Droit applicable
- `/politique-de-confidentialite` : Données collectées · Cookies · Droits RGPD

---

### Espace Dashboard

#### Layout commun

```markdown
Sidebar gauche (fixe desktop / hamburger mobile) :
Logo BatiDevis
───────────────
Accueil
Secteurs d'activité
Questionnaires
Tarifs
Apparence
Intégration
───────────────
Devis générés
Statistiques
───────────────
Paramètres

Header haut :
Titre de la page · Notifications · Avatar (profil, déconnexion)
```

#### `/dashboard` — Accueil

| #   | Section                                                        |
| --- | -------------------------------------------------------------- |
| 1   | Message de bienvenue "Bonjour [Prénom] 👋"                     |
| 2   | Checklist onboarding (4 étapes · disparaît une fois complétée) |
| 3   | Statistiques rapides (4 cartes)                                |
| 4   | Derniers devis (5 derniers · lien → /dashboard/devis)          |
| 5   | Accès rapides                                                  |

**Checklist onboarding :**

```markdown
☐ Ajouter votre premier secteur → /dashboard/secteurs
☐ Configurer votre questionnaire → /dashboard/questionnaires
☐ Renseigner vos tarifs → /dashboard/tarifs
☐ Partager votre lien client → /dashboard/integration
```

**Statistiques rapides :**

```markdown
· Devis générés ce mois
· Devis générés au total
· Clients ayant fourni leur email
· Secteurs actifs
```

#### `/dashboard/secteurs`

| #   | Section                                                             |
| --- | ------------------------------------------------------------------- |
| 1   | Header + bouton "+ Ajouter un secteur"                              |
| 2   | Compteur secteurs (x/limite selon plan)                             |
| 3   | Liste des secteurs (cartes : nom · nb questions · statut · actions) |
| 4   | Message upgrade si limite atteinte                                  |

**Frames Figma :**

- `Dashboard / Secteurs` — état normal
- `Dashboard / Secteurs / Empty` — aucun secteur (empty state)
- `Dashboard / Secteurs / Limit` — limite atteinte (compteur + bouton disabled + Upgrade Banner + carte placeholder supprimée)

**Modale ajout secteur :**

```markdown
· Liste secteurs préconfigurés (tous plans)
· Champ secteur custom (Pro/Business uniquement)
```

#### `/dashboard/questionnaires`

**Navigation entre secteurs : liste latérale** (pas onglets — plus scalable avec secteurs illimités plan Business)

| #   | Section                                                             |
| --- | ------------------------------------------------------------------- |
| 1   | Header                                                              |
| 2   | Sectors / Sidebar (liste latérale · NavItem)                        |
| 3   | Zone questions du secteur sélectionné (drag & drop pour réordonner) |
| 4   | Modale ajout/modification question                                  |

**Modale `Modal / Add Question` :**

```markdown
· Intitulé de la question (Input)
· Type de réponse (6 cartes Type / Card) :
Texte libre · Nombre · Choix unique · Choix multiple · Cartes visuelles · Compteur
· Obligatoire ? (Toggle on/off)
· Footer : Annuler · Ajouter la question
```

#### `/dashboard/tarifs`

**Même structure que Questionnaires** : Sectors / Sidebar (liste latérale) + Pricing / Area

| #   | Section                                                  |
| --- | -------------------------------------------------------- |
| 1   | Header                                                   |
| 2   | Sectors / Sidebar (liste latérale · NavItem)             |
| 3   | Liste Pricing / Card (questions + options + badge tarif) |
| 4   | Pricing / Summary (fourchette min/max auto-calculée)     |
| 5   | Modale configuration tarif                               |

**Modale `Modal / Configure Pricing` :**

```markdown
· Header "Configurer le tarif"
· Field / Question → "Quel est l'état des murs ?"
· Field / Option → "État moyen"
· Field / Pricing Type → 4 cartes Type / Card :
Aucun impact · Prix fixe ✓ · Prix au m² · Coefficient
· Field / Amount → Input "200" + unité "€"
· Footer : Annuler · Enregistrer
```

**Règles badge tarif :**

- Tous les types de tarif → Badge `neutral`
- Valeurs affichées : "Aucun impact" / "200€" / "15€/m²" / "+20%"

#### `/dashboard/apparence`

**Onglets :**

| Onglet      | Contenu                                                                   | Plan Free     |
| ----------- | ------------------------------------------------------------------------- | ------------- |
| Identité    | Logo · Photo pro · Message accueil · URL personnalisée · Lien retour site | ✅ Accessible |
| Couleurs    | Fond · Titre · Texte · Bouton CTA fond · Bouton CTA texte                 | 🔒 Upgrade    |
| Typographie | Police titre · Police texte (Google Fonts uniquement)                     | 🔒 Upgrade    |
| Page client | Prévisualisation temps réel de [slug]/                                    | 🔒 Upgrade    |
| PDF         | Prévisualisation du PDF de devis                                          | 🔒 Upgrade    |

**Pattern plan Free :** contenu grisé à 40% + `Upgrade / Banner` + bouton "Enregistrer" disabled

**Frames Figma par onglet :**

- `Dashboard / Apparence` (Identité)
- `Dashboard / Apparence / Couleurs` + `Dashboard / Apparence / Couleurs / Free`
- `Dashboard / Apparence / Typographie` + `Dashboard / Apparence / Typographie / Free`
- `Dashboard / Apparence / Page Client` + `Dashboard / Apparence / Page Client / Free`
- `Dashboard / Apparence / PDF` + `Dashboard / Apparence / PDF / Free`

**Typographie :** Google Fonts uniquement pour le MVP. Custom font hors Google Fonts → V2.

**Personnalisation V2 :**

```markdown
Réseaux sociaux · Signature PDF · Conditions générales du pro
```

#### `/dashboard/integration`

| #   | Section                                             |
| --- | --------------------------------------------------- |
| 1   | Lien direct (URL · Copier · WhatsApp · SMS · Email) |
| 2   | Bouton intégrable (code HTML · Copier)              |
| 3   | Message pré-rédigé (texte prêt · Copier)            |
| 4   | QR Code (ImagePlaceholder · Télécharger le QR Code) |

#### `/dashboard/devis`

| #   | Section                                                           |
| --- | ----------------------------------------------------------------- |
| 1   | Filtres (Secteur · Période · Statut) + bouton Export CSV          |
| 2   | Tableau (Nom+Email · Secteur · Montant · Date · Statut · Actions) |

**Page détail `/dashboard/devis/[id]` :**

| #   | Section                                                                   |
| --- | ------------------------------------------------------------------------- |
| 1   | Back / Link "← Retour aux devis"                                          |
| 2   | Detail / Header (Nom · Numéro devis · Période validité · Badge · Boutons) |
| 3   | Client / Info (Nom · Email · Téléphone)                                   |
| 4   | Quote / Summary (Secteur · Montant min-max)                               |
| 5   | Quote / Answers (récapitulatif des réponses)                              |

**Règles métier :**

```markdown
· Statut MVP : Envoyé · Expiré
· Expiration : 30 jours après génération
· Export CSV : Business uniquement (bouton visible tous plans, à gérer en dev)
· Numéro de devis : format à définir en développement (ex: #DEV-2025-001)
· Période de validité : "Valable du [date création] au [date expiration]"
· Boutons détail : "Contacter le client" · "Télécharger le PDF"
```

#### `/dashboard/statistiques`

| Plan     | Contenu                               |
| -------- | ------------------------------------- |
| Free     | Bandeau upgrade                       |
| Pro      | Cartes basiques + graphique évolution |
| Business | Tout Pro + stats avancées + export    |

**Stats basiques (Pro + Business) :**

```markdown
· Devis générés ce mois · Devis total
· Secteur le plus demandé · Graphique évolution
```

**Stats avancées (Business uniquement) :**

```markdown
· Taux d'abandon du questionnaire
· Question à laquelle les clients abandonnent le plus
· Montant moyen des devis générés
· Graphique évolution montant moyen
· Nombre de clics sur le lien/bouton
```

#### `/dashboard/parametres`

| Onglet         | Contenu                                                                    |
| -------------- | -------------------------------------------------------------------------- |
| Mon compte     | Prénom · Nom · Email · Mot de passe · Photo · Supprimer compte             |
| Mon entreprise | Nom · Téléphone · Email pro · Ville · Zone intervention · SIRET · Site web |
| Abonnement     | Plan actuel · Date essai · Prochain prélèvement · Changer · Résilier       |
| Facturation    | Moyen paiement · Historique factures (Date · Montant · PDF)                |
| Notifications  | Email nouveau devis · Résumé hebdomadaire (Toggle)                         |

---

### Espace Client `[slug]`

#### `[slug]/` — Page d'accueil du pro

| #   | Section                                                                      |
| --- | ---------------------------------------------------------------------------- |
| 1   | Header (Logo · Bouton "Retour au site" si URL renseignée)                    |
| 2   | Présentation pro (Photo · Nom/Entreprise · Message accueil)                  |
| 3   | Informations contact (Téléphone · Email · Ville · Zone intervention)         |
| 4   | Choix secteur (1 secteur → bouton "Démarrer" · Plusieurs → cartes visuelles) |
| 5   | Mention BatiDevis (plan Free uniquement → lien batiDevis.com)                |

**Page client V2 :**

```markdown
· Avis Google / note
· Galerie photos de réalisations
```

#### `[slug]/questionnaire/` — Tunnel de devis

| #   | Section                                                                       |
| --- | ----------------------------------------------------------------------------- |
| 1   | Header (Logo · Barre de progression · Bouton Retour)                          |
| 2   | Zone question (selon type de réponse)                                         |
| 3   | Bouton Continuer (grisé si question obligatoire non répondue)                 |
| 4   | Récapitulatif latéral desktop (estimation temps réel + réponses déjà données) |
| 5   | Dernière étape (Prénom · Nom · Email · Téléphone optionnel · Consentement)    |

**Règles métier :**

```markdown
· Une question par étape
· Retour arrière possible à toute étape
· Estimation calculée en temps réel côté client
· Bouton Continuer grisé si question obligatoire non répondue
```

#### `[slug]/merci/` — Confirmation

| #   | Section                                                  |
| --- | -------------------------------------------------------- |
| 1   | Header (Logo)                                            |
| 2   | Message confirmation (✅ · Titre · Sous-titre)           |
| 3   | Récapitulatif devis (Secteur · Montant estimé · Nom pro) |
| 4   | Contact direct pro (Bouton Appeler · Bouton Email)       |
| 5   | Bouton "Retour au site" (si URL renseignée)              |
| 6   | Mention BatiDevis (plan Free uniquement)                 |

---

## 10. Cas d'utilisation

### Client final

- Accéder à la page de devis (`batiDevis.com/[slug]`)
- Choisir un secteur d'activité
- Remplir le questionnaire step-by-step
- Voir l'estimation se construire en temps réel
- Renseigner ses coordonnées (prénom, nom, email, téléphone optionnel)
- Recevoir le devis PDF par email (déclenché automatiquement)
- Contacter directement le pro depuis la page /merci

### Professionnel

- S'inscrire / se connecter (formulaire ou Google)
- Suivre la checklist d'onboarding
- Gérer ses secteurs d'activité
- Configurer les questionnaires (questions préconfigurées + custom)
- Renseigner les tarifs par réponse
- Personnaliser la page client et le PDF
- Partager le lien / bouton / QR Code
- Consulter les statistiques (basiques Pro · avancées Business)
- Consulter les devis générés
- Gérer son abonnement et sa facturation

---

## 11. Ordre de construction du projet

1. **Vision & Positionnement** ✅ — terminé
2. **Architecture technique** ✅ — terminé
3. **Trello** ✅ — terminé
4. **Arborescence** ✅ — terminé
5. **Modèle de données** ✅ — terminé
6. **Maquettes UX/UI** ✅ — terminées (Design System · Marketing · Dashboard · Espace Client)
7. **Mise en place du projet** ✅
8. **Authentification** ✅
9. **Développement** — feature par feature (en cours)
10. **Monétisation** — Stripe + plans tarifaires

---

## 12. Estimation

- **Durée** : 3 à 4 mois pour un MVP solide
- **Rythme** : mi-temps (15-20h/semaine)
- **Équipe** : 1 dev (toi) + 1 associé design (maquettes)

---

## 13. Notes importantes

- Le tableau tarifaire sera mis à jour au fur et à mesure, notamment la section "Personnalisation page client"
- L'i18n (next-intl) sera préparée dans le code dès le départ sans tout traduire
- API & webhooks ajoutés plus tard (plan Business) quand des clients en auront besoin
- Les tutoriels visuels par CMS (WordPress, Wix...) ajoutés après le MVP
- Le Trello sera mis à jour au fur et à mesure (déplacer les cartes, cocher les checklists...)
- La page `/guide` est prévue dans l'arborescence mais pas en navbar tant que le contenu n'est pas prêt
- Utiliser un générateur légal (Iubenda ou équivalent) pour les pages légales au MVP
- FAQ n'est pas dans la navbar marketing — elle apparaît en section sur la page d'accueil avec lien vers `/faq`
- Les coefficients sont toujours positifs pour le MVP
- Typographie custom hors Google Fonts → V2
- Format du numéro de devis à définir en développement

---

## 14. Trello — Structure

### Colonnes

- 📋 Backlog
- 🎯 En cours
- ✅ Terminé
- 🚧 Bloqué
- 💡 Idées futures

### Étiquettes

- 🟢 Vert → Terminé
- 🔵 Bleu → En cours
- 🟠 Orange → Bloqué
- 🟣 Violet → Design (tâches pour l'associé)
- ⚫ Noir → Technique (tâches de dev)
- 🔴 Rouge → Urgent
- 💛 Jaune → Idées futures

### État des cartes

**✅ Terminé**  

- 🎯 Vision & Positionnement — 🟢 Terminé ⚫ Technique
- 🏗️ Architecture technique — 🟢 Terminé ⚫ Technique
- 🗂️ Arborescence — 🟢 Terminé ⚫ Technique
- 🗄️ Modèle de données — 🟢 Terminé ⚫ Technique
- 🎨 Maquettes UX/UI — 🟢 Terminé 🟣 Design

**📋 Backlog**  

- 🏗️ Mise en place du projet — ⚫ Technique
- 🔐 Authentification & Multi-tenant — ⚫ Technique
- 🗄️ Base de données & Layout Dashboard — ⚫ Technique
- 🏠 Espace marketing — ⚫ Technique 🟣 Design
- 🗂️ Dashboard — Secteurs d'activité — ⚫ Technique 🟣 Design
- 📋 Dashboard — Questionnaires & Tarifs — ⚫ Technique 🟣 Design
- 🎨 Dashboard — Apparence — ⚫ Technique 🟣 Design
- 🔗 Dashboard — Intégration — ⚫ Technique 🟣 Design
- 👤 Page client — Tunnel de devis — ⚫ Technique 🟣 Design
- 📄 Génération du PDF — ⚫ Technique
- 📊 Dashboard — Statistiques — ⚫ Technique 🟣 Design
- 💳 Monétisation — Stripe — ⚫ Technique
- 🧪 Tests & Mise en ligne — ⚫ Technique 🟣 Design

**💡 Idées futures**  

- 💡 Idées futures — 💛 Idées futures

**Règles métier :**

```markdown
· Le Trello doit être mis à jour (Ajout, Modification, Suppression, Creation) au fur et à mesure
```

---

## 15. Modèle de données

### Vue d'ensemble

```markdown
auth.users (Supabase)
└── profiles
├── pro_sectors
│ ├── pro_questions
│ │ ├── pro_question_options
│ │ │ └── pro_option_pricing
│ │ └── [pricing direct si number/counter]
│ └── [FK → preconfigured_sectors]
│
├── preconfigured_option_pricing
│ └── [FK → preconfigured_question_options]
│
├── pro_question_overrides
│ └── [FK → preconfigured_questions]
│
├── quotes
│ └── quote_answers
│ └── quote_answer_options
│
└── subscriptions

preconfigured_sectors
└── preconfigured_questions
└── preconfigured_question_options
```

---

### Tables

#### `profiles`

Extension de `auth.users` — données métier du pro.

```sql
profiles
─────────────────────────────────────────────────────
id                uuid        PK · FK → auth.users(id) · ON DELETE CASCADE
slug              text        UNIQUE NOT NULL
first_name        text        NOT NULL
last_name         text        NOT NULL
company_name      text
phone             text
email_pro         text        -- pré-rempli avec l'email de connexion · modifiable
city              text
intervention_zone text
siret             text
website_url       text
logo_url          text
avatar_url        text
welcome_message   text
plan              text        NOT NULL DEFAULT 'free'  -- 'free' | 'pro' | 'business'
trial_ends_at     timestamptz
stripe_customer_id text
created_at        timestamptz NOT NULL DEFAULT now()
updated_at        timestamptz NOT NULL DEFAULT now()
```

#### `preconfigured_sectors`

```sql
preconfigured_sectors
─────────────────────────────────────────────────────
id          uuid        PK · DEFAULT gen_random_uuid()
name        text        NOT NULL UNIQUE
icon        text
is_active   bool        NOT NULL DEFAULT true
created_at  timestamptz NOT NULL DEFAULT now()
```

#### `pro_sectors`

```sql
pro_sectors
─────────────────────────────────────────────────────
id                      uuid  PK · DEFAULT gen_random_uuid()
profile_id              uuid  NOT NULL · FK → profiles(id) · ON DELETE CASCADE
preconfigured_sector_id uuid  FK → preconfigured_sectors(id) · ON DELETE SET NULL
custom_sector_name      text
is_active               bool  NOT NULL DEFAULT true
position                int   NOT NULL DEFAULT 0
created_at              timestamptz NOT NULL DEFAULT now()

CHECK (
  (preconfigured_sector_id IS NOT NULL AND custom_sector_name IS NULL)
  OR
  (preconfigured_sector_id IS NULL AND custom_sector_name IS NOT NULL)
)
```

#### `preconfigured_questions` et `pro_questions`

```sql
preconfigured_questions
─────────────────────────────────────────────────────
id                      uuid  PK · DEFAULT gen_random_uuid()
preconfigured_sector_id uuid  NOT NULL · FK → preconfigured_sectors(id) · ON DELETE CASCADE
label                   text  NOT NULL
type                    text  NOT NULL
unit                    text
is_required             bool  NOT NULL DEFAULT true
is_hidden_by_default    bool  NOT NULL DEFAULT false
position                int   NOT NULL DEFAULT 0
pricing_type            text  DEFAULT 'none'
amount                  numeric(10,2)
unit_label              text
created_at              timestamptz NOT NULL DEFAULT now()


pro_questions
─────────────────────────────────────────────────────
id             uuid  PK · DEFAULT gen_random_uuid()
pro_sector_id  uuid  NOT NULL · FK → pro_sectors(id) · ON DELETE CASCADE
label          text  NOT NULL
type           text  NOT NULL
unit           text
is_required    bool  NOT NULL DEFAULT true
position       int   NOT NULL DEFAULT 0
pricing_type   text  DEFAULT 'none'
amount         numeric(10,2)
unit_label     text
created_at     timestamptz NOT NULL DEFAULT now()
```

#### `preconfigured_question_options` et `pro_question_options`

```sql
preconfigured_question_options
─────────────────────────────────────────────────────
id           uuid  PK · DEFAULT gen_random_uuid()
question_id  uuid  NOT NULL · FK → preconfigured_questions(id) · ON DELETE CASCADE
label        text  NOT NULL
image_url    text
position     int   NOT NULL DEFAULT 0


pro_question_options
─────────────────────────────────────────────────────
id           uuid  PK · DEFAULT gen_random_uuid()
question_id  uuid  NOT NULL · FK → pro_questions(id) · ON DELETE CASCADE
label        text  NOT NULL
image_url    text
position     int   NOT NULL DEFAULT 0
```

#### `preconfigured_option_pricing` et `pro_option_pricing`

```sql
preconfigured_option_pricing
─────────────────────────────────────────────────────
id           uuid  PK · DEFAULT gen_random_uuid()
profile_id   uuid  NOT NULL · FK → profiles(id) · ON DELETE CASCADE
option_id    uuid  NOT NULL · FK → preconfigured_question_options(id) · ON DELETE CASCADE
pricing_type text  NOT NULL DEFAULT 'none'
amount       numeric(10,2)
coefficient  numeric(5,2)
unit_label   text
UNIQUE (profile_id, option_id)


pro_option_pricing
─────────────────────────────────────────────────────
id           uuid  PK · DEFAULT gen_random_uuid()
profile_id   uuid  NOT NULL · FK → profiles(id) · ON DELETE CASCADE
option_id    uuid  NOT NULL · FK → pro_question_options(id) · ON DELETE CASCADE
pricing_type text  NOT NULL DEFAULT 'none'
amount       numeric(10,2)
coefficient  numeric(5,2)
unit_label   text
UNIQUE (profile_id, option_id)
```

#### `pro_question_overrides`

```sql
pro_question_overrides
─────────────────────────────────────────────────────
id                        uuid  PK · DEFAULT gen_random_uuid()
profile_id                uuid  NOT NULL · FK → profiles(id) · ON DELETE CASCADE
preconfigured_question_id uuid  NOT NULL · FK → preconfigured_questions(id) · ON DELETE CASCADE
is_hidden                 bool  NOT NULL DEFAULT false
position_override         int
UNIQUE (profile_id, preconfigured_question_id)
```

#### `quotes`, `quote_answers`, `quote_answer_options`

```sql
quotes
─────────────────────────────────────────────────────
id            uuid        PK · DEFAULT gen_random_uuid()
profile_id    uuid        NOT NULL · FK → profiles(id) · ON DELETE CASCADE
pro_sector_id uuid        NOT NULL · FK → pro_sectors(id) · ON DELETE SET NULL
first_name    text        NOT NULL
last_name     text        NOT NULL
email         text        NOT NULL
phone         text
amount_min    numeric(10,2) NOT NULL
amount_max    numeric(10,2) NOT NULL
status        text        NOT NULL DEFAULT 'sent'
pdf_url       text
expires_at    timestamptz NOT NULL
created_at    timestamptz NOT NULL DEFAULT now()


quote_answers
─────────────────────────────────────────────────────
id                        uuid  PK · DEFAULT gen_random_uuid()
quote_id                  uuid  NOT NULL · FK → quotes(id) · ON DELETE CASCADE
preconfigured_question_id uuid  FK → preconfigured_questions(id) · ON DELETE SET NULL
pro_question_id           uuid  FK → pro_questions(id) · ON DELETE SET NULL
answer_text               text
answer_number             numeric
created_at                timestamptz NOT NULL DEFAULT now()

CHECK (
  (preconfigured_question_id IS NOT NULL AND pro_question_id IS NULL)
  OR
  (preconfigured_question_id IS NULL AND pro_question_id IS NOT NULL)
)


quote_answer_options
─────────────────────────────────────────────────────
id                      uuid  PK · DEFAULT gen_random_uuid()
quote_answer_id         uuid  NOT NULL · FK → quote_answers(id) · ON DELETE CASCADE
preconfigured_option_id uuid  FK → preconfigured_question_options(id) · ON DELETE SET NULL
pro_option_id           uuid  FK → pro_question_options(id) · ON DELETE SET NULL

CHECK (
  (preconfigured_option_id IS NOT NULL AND pro_option_id IS NULL)
  OR
  (preconfigured_option_id IS NULL AND pro_option_id IS NOT NULL)
)
```

#### `subscriptions`

```sql
subscriptions
─────────────────────────────────────────────────────
id                     uuid  PK · DEFAULT gen_random_uuid()
profile_id             uuid  NOT NULL · FK → profiles(id) · ON DELETE CASCADE
stripe_subscription_id text  UNIQUE NOT NULL
stripe_price_id        text  NOT NULL
plan                   text  NOT NULL
billing_interval       text  NOT NULL
status                 text  NOT NULL
current_period_start   timestamptz NOT NULL
current_period_end     timestamptz NOT NULL
cancel_at_period_end   bool  NOT NULL DEFAULT false
canceled_at            timestamptz
created_at             timestamptz NOT NULL DEFAULT now()
updated_at             timestamptz NOT NULL DEFAULT now()
```

---

### **Moteur de calcul du devis**

| Type question                     | Source du prix          | Calcul                      |
| --------------------------------- | ----------------------- | --------------------------- |
| `single_choice` / `single_visual` | `*_option_pricing`      | montant de l'option choisie |
| `multi_choice` / `multi_visual`   | `*_option_pricing`      | somme des options cochées   |
| `number` / `counter`              | colonne sur la question | `amount × valeur saisie`    |
| `text`                            | —                       | jamais d'impact prix        |

Devis final = somme de tous les impacts + application des coefficients en dernier.

---

## 16. Design System — Figma

### Organisation Figma

- **Projet** : WiWebApp
- **Fichier** : Projets (1 fichier pour tous les projets)
- **Page** : BatiDevis (1 page pour tout BatiDevis)
- **Sections sur le canvas** :
  - 🎨 Design System
  - 📐 Marketing
  - ⚙️ Dashboard
  - 👤 Espace Client

### Logo

- **Option retenue** : Option A
- **Icône** : maison stylisée + lignes de devis à l'intérieur
- **Couleur dominante** : ambre `#EF9F27` sur fond sombre `#412402`
- **Univers** : sérieux & professionnel + chaleureux et accessible

### Palette de couleurs

#### Primitives

| Groupe  | Token       | Valeur  |
| ------- | ----------- | ------- |
| amber   | amber/50    | #FAEEDA |
| amber   | amber/100   | #FAC775 |
| amber   | amber/200   | #EF9F27 |
| amber   | amber/400   | #BA7517 |
| amber   | amber/600   | #854F0B |
| amber   | amber/800   | #633806 |
| amber   | amber/900   | #412402 |
| green   | green/50    | #EAF3DE |
| green   | green/100   | #C0DD97 |
| green   | green/200   | #97C459 |
| green   | green/400   | #639922 |
| green   | green/600   | #3B6D11 |
| green   | green/800   | #27500A |
| green   | green/900   | #173404 |
| neutral | neutral/bg  | #F8F7F4 |
| neutral | neutral/50  | #F1EFE8 |
| neutral | neutral/100 | #D3D1C7 |
| neutral | neutral/400 | #888780 |
| neutral | neutral/600 | #5F5E5A |
| neutral | neutral/900 | #1C1A17 |
| red     | red/500     | #E24B4A |

#### Sémantiques

| Token             | Référence primitive |
| ----------------- | ------------------- |
| brand/primary     | amber/200           |
| brand/dark        | amber/900           |
| background/page   | neutral/bg          |
| background/card   | #FFFFFF             |
| background/subtle | neutral/50          |
| text/primary      | neutral/900         |
| text/secondary    | neutral/600         |
| text/tertiary     | neutral/400         |
| text/inverse      | neutral/bg          |
| border/default    | neutral/100         |
| border/subtle     | neutral/50          |
| status/success    | green/400           |
| status/success-bg | green/50            |
| status/error      | red/500             |
| status/error-bg   | #FCEBEB             |

### Typographie

| Rôle   | Police            | Poids   | Usage                         |
| ------ | ----------------- | ------- | ----------------------------- |
| Titres | Plus Jakarta Sans | 600     | H1, H2, H3, H4                |
| Corps  | Inter             | 400/500 | Body, labels, boutons, inputs |

#### Échelle

| Style     | Police            | Taille | Poids | Line-height                         |
| --------- | ----------------- | ------ | ----- | ----------------------------------- |
| title/h1  | Plus Jakarta Sans | 48px   | 600   | 1.2                                 |
| title/h2  | Plus Jakarta Sans | 36px   | 600   | 1.2                                 |
| title/h3  | Plus Jakarta Sans | 24px   | 600   | 1.3                                 |
| title/h4  | Plus Jakarta Sans | 18px   | 600   | 1.3                                 |
| body/lg   | Inter             | 18px   | 400   | 1.6                                 |
| body/md   | Inter             | 15px   | 400   | 1.6                                 |
| body/sm   | Inter             | 13px   | 400   | 1.5                                 |
| body/xs   | Inter             | 11px   | 500   | 1.4 · uppercase · letter-spacing 5% |
| ui/label  | Inter             | 14px   | 500   | 1.4                                 |
| ui/button | Inter             | 14px   | 500   | 1                                   |
| ui/input  | Inter             | 14px   | 400   | 1.4                                 |

### Espacements

| Token    | Valeur |
| -------- | ------ |
| space/1  | 4px    |
| space/2  | 8px    |
| space/3  | 12px   |
| space/4  | 16px   |
| space/6  | 24px   |
| space/8  | 32px   |
| space/12 | 48px   |
| space/16 | 64px   |

### Border radius

| Token     | Valeur |
| --------- | ------ |
| radius/sm | 8px    |
| radius/md | 12px   |

### Ombres

| Token        | Valeur                                             |
| ------------ | -------------------------------------------------- |
| shadow/sm    | Drop 0·1·2·0 #000 5%                               |
| shadow/md    | Drop 0·2·4·-2 #000 10% + Drop 0·4·6·-1 #000 10%    |
| shadow/lg    | Drop 0·4·6·-4 #000 10% + Drop 0·10·15·-3 #000 10%  |
| shadow/xl    | Drop 0·8·10·-6 #000 10% + Drop 0·20·25·-5 #000 10% |
| shadow/2xl   | Drop 0·25·50·-12 #000 25%                          |
| shadow/inner | Inner 0·2·4·0 #000 5%                              |

### Grille

| Breakpoint | Colonnes | Gouttière | Marge | Max-width |
| ---------- | -------- | --------- | ----- | --------- |
| Desktop    | 12       | 24px      | 64px  | 1280px    |
| Tablet     | 8        | 16px      | 32px  | —         |
| Mobile     | 4        | 16px      | 16px  | —         |

### Composants Design System

| Composant              | Variantes / États                                                                                      | Statut     |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ---------- |
| Bouton                 | variant (primary·outline·ghost) × size (sm·md·lg) · états md                                           | ✅ Partiel |
| Badge                  | variant (success·error·neutral·warning)                                                                | ✅         |
| Input                  | state (default·focused·error·disabled·success) · Show Label (bool) · Label (text) · Placeholder (text) | ✅         |
| Card                   | state (default·hover·selected·disabled)                                                                | ✅         |
| Avatar                 | type (image·initials·empty) × size (sm·md·lg)                                                          | ✅         |
| NotificationBadge      | state (default·dot·empty)                                                                              | ✅         |
| Navbar                 | breakpoint (desktop·mobile)                                                                            | ✅         |
| NavItem                | state (default·active·hover·disabled)                                                                  | ✅         |
| Divider                | horizontal                                                                                             | ✅         |
| Sidebar                | breakpoint (desktop·mobile)                                                                            | ✅         |
| Modal                  | type (default·confirm·danger·form)                                                                     | ✅         |
| Toast                  | type (success·error·warning·info)                                                                      | ✅         |
| DropdownItem           | state (default·hover·danger·disabled) · Show Icon (bool)                                               | ✅         |
| Dropdown               | —                                                                                                      | ✅         |
| TabItem                | state (default·active·hover·disabled)                                                                  | ✅         |
| Tabs                   | —                                                                                                      | ✅         |
| Toggle                 | state (off·on)                                                                                         | ✅         |
| Type / Card            | state (default·hover·selected)                                                                         | ✅         |
| Pricing / Card         | —                                                                                                      | ✅         |
| Upload / Image         | state (empty·filled)                                                                                   | ✅         |
| Color / Picker         | label (text) · value (text)                                                                            | ✅         |
| Select                 | state (default·focused·disabled) · label (text) · value (text)                                         | ✅         |
| Upgrade / Banner       | title (text) · description (text) · cta (text)                                                         | ✅         |
| Stat / Card            | label (text) · value (text)                                                                            | ✅         |
| Sector / Card          | state (default·selected)                                                                               | ✅         |
| Progress / Bar         | progress (number)                                                                                      | ✅         |
| Questionnaire / Header | type (default·simple)                                                                                  | ✅         |
| Questionnaire / Footer | —                                                                                                      | ✅         |
| Answer / Option        | state (default·selected)                                                                               | ✅         |
| Answer / Checkbox      | state (default·selected)                                                                               | ✅         |
| Answer / Visual Card   | state (default·selected) · label (text)                                                                | ✅         |
| Answer / Counter       | label (text)                                                                                           | ✅         |

### Composants Input — structure détaillée

```markdown
Frame Input
├── Auto-layout vertical · Gap 6px · Largeur 320px
├── Label (text) → style ui/label · couleur text/primary
│ Show Label (boolean property)
└── Field
├── Auto-layout horizontal · Fill × 40px
├── Padding horizontal 12px
├── Background background/card · Border border/default · Radius radius/sm
└── Placeholder (text) → style ui/input · couleur text/tertiary
États : default · focused · error · disabled · success
```

### Composants Dropdown — structure détaillée

```markdown
Frame Dropdown/default
├── Auto-layout vertical · Largeur 200px · Padding 8px · Gap 2px
├── Background background/card · Border border/default · Radius radius/md · Shadow shadow/lg
└── DropdownItem (composant)
├── Auto-layout horizontal · 184px × 36px · Padding horizontal 12px
├── Gap 8px · Radius radius/sm
├── Rectangle placeholder 16×16 (Show Icon boolean)
└── Texte Item label → style ui/label · couleur text/primary
États : default · hover · danger · disabled
```

### À compléter — Design System

- Bouton → états `hover`, `disabled`, `loading` pour tailles `sm` et `lg`
- Bouton → spinner pour les états `loading`
- Bouton → properties booléennes `icon left` / `icon right`
- Variante `Button/ghost/dark` si le cas revient ailleurs (déjà utilisé en override dans la Navbar)

### Décisions de style notées

- `Se connecter` dans la Navbar → `Button/ghost/md/default` avec override couleur texte `text/primary`
- FAQ n'est pas dans la navbar marketing
- Fond de page → `#F8F7F4` (gris chaud, pas blanc pur)
- Plan Free → contenu grisé à 40% + `Upgrade / Banner` + bouton "Enregistrer" disabled
- Toujours vérifier si un composant existant peut être réutilisé avant d'en créer un nouveau

---

## 17. Avancement Maquettes

### Page d'accueil `/` ✅ — terminée

**Frame Figma :** `Marketing / Home`

| Section              | Frame                      | Statut |
| -------------------- | -------------------------- | ------ |
| Navbar               | Navbar                     | ✅     |
| Hero                 | Section / Hero             | ✅     |
| Réassurance          | Section / Reassurance Bar  | ✅     |
| Problème / Solution  | Section / Problem Solution | ✅     |
| Comment ça marche    | Section / How It Works     | ✅     |
| Aperçu produit       | Section / Product Preview  | ✅     |
| Fonctionnalités clés | Section / Key Features     | ✅     |
| Tarifs               | Section / Pricing          | ✅     |
| FAQ                  | Section / FAQ              | ✅     |
| Témoignages          | Section / Testimonials     | ✅     |
| CTA final            | Section / Final CTA        | ✅     |
| Footer               | Footer                     | ✅     |

### Composants créés pour les maquettes

| Composant        | Variantes / États                                          | Statut |
| ---------------- | ---------------------------------------------------------- | ------ |
| ReassuranceItem  | —                                                          | ✅     |
| ImagePlaceholder | variant (screenshot·avatar·illustration) × size (lg·md·sm) | ✅     |
| Section Header   | show badge (bool) · text properties                        | ✅     |
| FAQ Item         | state (open·closed)                                        | ✅     |
| Feature Item     | —                                                          | ✅     |
| Testimonial Card | —                                                          | ✅     |
| Button/Google    | md                                                         | ✅     |
| Divider/Label    | —                                                          | ✅     |

### Pages marketing

| Page               | Statut |
| ------------------ | ------ |
| `/fonctionnalites` | ✅     |
| `/pricing`         | ✅     |
| `/login`           | ✅     |
| `/register`        | ✅     |
| `/forgot-password` | ✅     |
| `/contact`         | ✅     |
| `/faq`             | ✅     |

### Dashboard

| Page                        | Frames Figma                                                  | Statut |
| --------------------------- | ------------------------------------------------------------- | ------ |
| Layout commun               | Dashboard / Sidebar · Dashboard / Header                      | ✅     |
| `/dashboard`                | Dashboard / Home                                              | ✅     |
| `/dashboard/secteurs`       | Dashboard / Secteurs · / Empty · / Limit + Modal / Add Sector | ✅     |
| `/dashboard/questionnaires` | Dashboard / Questionnaires + Modal / Add Question             | ✅     |
| `/dashboard/tarifs`         | Dashboard / Tarifs + Modal / Configure Pricing                | ✅     |
| `/dashboard/apparence`      | Dashboard / Apparence (×5 onglets) + versions Free (×4)       | ✅     |
| `/dashboard/integration`    | Dashboard / Integration                                       | ✅     |
| `/dashboard/devis`          | Dashboard / Devis · Dashboard / Devis / Detail                | ✅     |
| `/dashboard/statistiques`   | Dashboard / Statistics · / Pro · / Business                   | ✅     |
| `/dashboard/parametres`     | Dashboard / Settings (×5 onglets)                             | ✅     |

### **Espace Client `[slug]`**

| Page                    | Statut                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `[slug]/`               | ✅ · `Client / Home` · `Client / Home / Multi`                                                            |
| `[slug]/questionnaire/` | ✅ · `Client / Questionnaire / Text · Number · Single · Multiple · Visual · Counter · Contact` (7 frames) |
| `[slug]/merci/`         | ✅ · `Client / Thank You`                                                                                 |

### Décisions de design

- Section Problem Solution → hybride : deux blocs côte à côte (Problems rouge / Solutions vert)
- Section Product Preview → fond sombre `brand/dark` (#412402) · screenshots de largeurs différentes · même hauteur 600px
- Section Pricing → carte Pro mise en avant avec border ambre + badge "Plus populaire" + shadow/lg
- Footer → fond `neutral/900` (#1C1A17)
- Desktop-first pour marketing et dashboard · Mobile-first pour espace client [slug]

### Décisions de design Dashboard

- Layout dashboard : Sidebar (240px fixe) + Content (fill) · Header + Main
- Navigation entre secteurs : **liste latérale** (Sectors / Sidebar · NavItem) — pas onglets
- Tableau devis : colonnes Nom (Fill) · Secteur (160px) · Montant (160px) · Date (120px) · Statut (80px) · Actions (40px)
- Modales spécifiques → frame libre (pas le composant Modal générique)
- Cards dans modales → largeur Fill
- `Modal / Add Sector` → 480px · shadow/xl · secteurs préconfigurés + champ custom avec badge Pro
- `Modal / Add Question` → 480px · shadow/xl · 6 Type/Card + Toggle obligatoire
- `Modal / Configure Pricing` → 480px · shadow/xl · Question + Option + 4 Type/Card + Input montant
- NavItem actif change selon la page active dans la Sidebar
- Plan Free → contenu grisé 40% + Upgrade/Banner + bouton disabled
- Statistiques Pro → filtre Période uniquement (pas de filtre Secteur) + Upgrade/Banner pour inciter à passer Business
- Statistiques Business → filtre Période + bouton "Exporter CSV" · stats avancées en section séparée
- `Sector / Card` → texte + chevron-right uniquement · pas d'icône secteur (non scalable avec secteurs custom)
- `Questionnaire / Footer` → 2 zones : background/card (bouton Continuer) · background/page (mention BatiDevis)
- `Questionnaire / Header` → variante `simple` (sans progression ni retour) utilisée sur `Client / Thank You`
- `Client / Home / Multi` → bouton "Démarrer mon devis" disabled par défaut · actif après sélection d'une carte
- Zone d'intervention → champ texte libre avec texte d'aide "Si plusieurs zones d'intervention, les séparer par une virgule." · tags/chips en V2

---

## 18. Remis à plus tard

### 18.1 Design / Maquettes

- Bouton → états hover/disabled/loading pour sm et lg
- Bouton → spinner loading
- Bouton → properties icon left/right
- État vide `Dashboard / Devis` (aucun devis)
- Colonne droite login/register → remplacer le placeholder texte par le vrai visuel quand l'asset est prêt (associé design)

### 18.2 Espace Client

- Récapitulatif latéral desktop sur `[slug]/questionnaire/` (V2)
- Frame desktop `Client / Questionnaire` (V2)
- État bouton Continuer disabled sur questionnaire → à gérer en dev
- Label "Optionnel" sur questions non obligatoires → à gérer en dev
- État error formulaire coordonnées → à gérer en dev
- État loading bouton "Recevoir mon devis" → à gérer en dev
- Header sans bouton "Retour au site" (quand URL non renseignée) → à gérer en dev
- Avis Google, galerie photos (espace client V2)

### 18.3 Dashboard

- Page dashboard actuelle = placeholder de test (email + déconnexion) → à remplacer par la vraie page (checklist onboarding, stats rapides...)

### 18.4 Authentification

- "Secure password change" et "Require current password" → à activer quand on développera `/dashboard/parametres` → Mon compte

### 18.5 Emails

- Templates email Resend → design simple texte pour l'instant → vraie identité visuelle (logo, couleurs ambre) à faire en session "Apparence/PDF/emails"
- Domaine custom Resend (au lieu de `onboarding@resend.dev`) → à configurer avant le lancement public

### 18.6 Infrastructure

- Tutoriels visuels CMS (WordPress, Wix...)
- API & webhooks
- Page `/guide`

### 18.7 Personnalisation V2

- Réseaux sociaux, signature PDF, CGU pro (apparence V2)
- Custom font hors Google Fonts (typographie V2)
- Zone d'intervention → tags/chips (V2)

### 18.8 À définir en développement

- Format exact du numéro de devis (ex: #DEV-2025-001)

### 18.9 Idées futures

- Support multi-devises (EUR, USD...) — à ajouter colonne `currency` sur `profiles` + utilitaire `formatCurrency()` quand l'internationalisation sera activée

### 18.10 Reporté

- Variante `warning` du Badge → token `status/warning`/`status/warning-bg` non défini dans le design system (section 16), à ajouter quand un vrai besoin se présente
- Heuristiques de la checklist onboarding (`/dashboard` accueil) provisoires → à revalider une fois les pages Secteurs/Questionnaires/Tarifs/Intégration réellement codées
- Personnalisation du `slug` par le pro (actuellement généré automatiquement à l'inscription avec suffixe UUID) → prévu dans `/dashboard/parametres`
- Seed de faux devis (dummy data) → reporté à la session du tunnel de devis `[slug]/questionnaire/`, pour que les données générées correspondent à un vrai flow

---

## 19. Avancement Développement

### Mise en place du projet ✅

**Stack installée :**

- Next.js 16.2.9 (App Router) + Turbopack
- Tailwind CSS v4 (configuration CSS-native via `@theme`, plus de `tailwind.config.ts`)
- Shadcn/ui (style new-york, composants installés via CLI `npx shadcn@latest add`)
- next-intl (locale `fr` uniquement, structure prête pour d'autres langues)
- @supabase/supabase-js + @supabase/ssr

**Décisions techniques :**

- Next.js 16.2.9 retenu (le "14+" de la doc était une bonne intuition — 16 est la version stable actuelle)
- Tailwind v4 : configuration dans `globals.css` via `@theme inline` (pas de fichier `.config.ts`)
- `src/proxy.ts` au lieu de `src/middleware.ts` — convention Next.js 16 (breaking change)
- TypeScript strict activé (`"strict": true` dans `tsconfig.json`)
- Conventions de nommage : fichiers/variables/fonctions en anglais, contenu affiché en français, commentaires en français
- `export default function` pour pages/layouts, `const X = () =>` pour composants réutilisables

**Fichiers clés créés :**

- `src/app/globals.css` — design system complet (tokens couleurs, radius, ombres, polices)
- `src/lib/config.ts` — variables d'environnement centralisées (mode lazy, pas de crash au démarrage)
- `src/lib/supabase/client.ts` — client navigateur
- `src/lib/supabase/server.ts` — client serveur (Server Components + Route Handlers)
- `src/lib/supabase/middleware.ts` — client pour proxy.ts
- `src/i18n/routing.ts` + `src/i18n/request.ts` — configuration next-intl
- `src/proxy.ts` — middleware Next.js 16 (i18n + protection routes auth)
- `.env.example` — template complet (Supabase, Resend, Stripe, App URL)
- `README.md` — documentation projet mise à jour

**Structure des routes :**

```markdown
src/app/[locale]/
├── (marketing)/     ← pages publiques
├── (dashboard)/     ← espace privé pro (auth requise)
│   └── layout.tsx   ← double protection auth (Server Component)
├── [slug]/          ← espace client public
└── auth/callback/   ← route callback OAuth + confirmation email
```

**Structure du projet (à mettre à jour en temps réel) :**
messages/
  ├── fr.json                  # Traduction en français
src/
  ├── app/
    │   └── [locale]/
    │       ├── (marketing)/     # Pages publiques (accueil, pricing, login...)
    │       ├── (dashboard)/     # Espace privé du pro (auth requise)
    │       └── [slug]/          # Espace client public du pro
    │       └── auth/            # Authentification
    │   └── api/                 # Gestion des routes api
  ├── components/
  │   ├── ui/                    # Composants Shadcn/ui
  │   ├── marketing/             # Composants pages marketing
  │   ├── dashboard/             # Composants dashboard
  │   ├── client/                # Composants espace client [slug]
  │   └── shared/                # Composants partagés
  ├── lib/
  │   ├── supabase/              # Clients Supabase (browser, server, middleware)
  │   ├── config.ts              # Variables d'environnement centralisées
  │   ├── constants.ts           # Constantes métier
  │   └── utils.ts               # Utilitaires (cn...)
  ├── hooks/                     # Hooks React custom
  ├── i18n/                      # Configuration next-intl
  ├── types/                     # Types TypeScript globaux
  ├── proxy.ts                   # Middleware Next.js
supabase/
  ├── migrations/                # Fichiers de migrations sql

**Déploiement :**

- Repo GitHub privé : `batidevis`
- Vercel connecté : [batidevis](https://batidevis-chi.vercel.app)
- Variables d'environnement configurées sur Vercel

---

### Authentification ✅

**Supabase Auth configuré :**

- Provider Email/Password (Confirm email activé, Prevent leaked passwords → plan payant uniquement)
- Provider Google OAuth (Client ID + Secret configurés, redirect URIs en place)
- SMTP custom Resend branché (`smtp.resend.com:465`, sender `onboarding@resend.dev`)
- Templates email corrigés (format `token_hash` au lieu de `ConfirmationURL`)

**Fichiers créés :**

- `src/app/[locale]/auth/callback/route.ts` — gère 2 flux : OAuth (`?code=`) + email (`?token_hash=&type=`)
- `src/app/[locale]/(marketing)/login/page.tsx` + `src/components/marketing/login-form.tsx`
- `src/app/[locale]/(marketing)/register/page.tsx` + `src/components/marketing/register-form.tsx`
- `src/app/[locale]/(marketing)/login/forgot-password/page.tsx` + `src/components/marketing/forgot-password-form.tsx`
- `src/app/[locale]/(dashboard)/layout.tsx` — protection double (proxy + Server Component)
- `src/hooks/use-auth.ts` — hook client pour accéder à la session
- `src/components/shared/password-input.tsx` — champ mot de passe avec toggle afficher/masquer

**Cycle auth validé :**

- Inscription email → email de confirmation (via Resend) → clic lien → `/dashboard` ✅
- Connexion email/password → `/dashboard` ✅
- Google OAuth → `/dashboard` ✅
- Déconnexion → `/login` ✅
- Accès `/dashboard` sans session → redirect `/login?next=...` ✅
- Accès `/login` avec session active → redirect `/dashboard` ✅
- Réinitialisation mot de passe → email (via Resend) → `/dashboard/parametres` ✅

**Composants Shadcn installés :**
`button`, `input`, `label`, `card`, `separator`

**Notes techniques :**

- `React.FormEvent` déprécié depuis React 19.2.10 → remplacé par `React.SubmitEvent<HTMLFormElement>`
- `proxy.ts` gère le préfixe locale (`/fr/dashboard` = `/dashboard` pour la comparaison de routes)
- Redirection post-connexion via `?next=` préservée dans Google OAuth via `redirectTo`

---

### Schéma base de données + Layout Dashboard ✅

**Schéma SQL (14 tables) :**

- Toutes les tables de la section 15 créées dans Supabase, avec `check` constraints sur les colonnes à valeurs fermées (`plan`, `type` de question, `pricing_type`, `status` de devis, `billing_interval`) — verrouillage en base plutôt qu'uniquement côté code
- Index sur les FK les plus interrogées (`profile_id`, `pro_sector_id`, etc.)
- Trigger `set_updated_at` sur `profiles` et `subscriptions`

**Row Level Security (RLS) activé sur les 14 tables :**

- Décision d'architecture : les pages publiques `[slug]` et la soumission de devis passeront par des **Route Handlers Next.js avec `service_role`** (bypass RLS) — pas de policy publique `SELECT`/`INSERT` sur les tables sensibles
- RLS protège uniquement l'accès **authentifié dashboard** : chaque pro ne voit/modifie que ses propres données (via `auth.uid()`, directement ou via jointure `pro_sectors`/`pro_questions`)
- Aucune policy `INSERT` sur `quotes`/`quote_answers`/`quote_answer_options` → l'écriture de devis se fera exclusivement depuis le futur Route Handler public (session à venir)

**Trigger de création automatique du profil (`handle_new_user`) :**

- Se déclenche à l'insertion dans `auth.users` (inscription email ET Google OAuth) → crée automatiquement la ligne `profiles` correspondante
- Gère les deux formats de metadata : `first_name`/`last_name` (formulaire email) et `full_name`/`avatar_url` (Google OAuth), avec repli sur `given_name`/`family_name`/`picture` selon disponibilité
- `slug` généré automatiquement (nom nettoyé + suffixe basé sur l'UUID pour garantir l'unicité sans boucle de vérification) — personnalisation manuelle du slug par le pro prévue plus tard dans `/dashboard/parametres`

**Seed référentiel :**

- `preconfigured_sectors` peuplé avec 4 secteurs de départ (Peinture, Maçonnerie, Carrelage, Rénovation), leurs questions et options — données de production (pas des dummy data), nécessaires pour peupler la modale "Ajouter un secteur"
- Décision : pas de seed de faux devis pour l'instant — prématuré tant que le tunnel de devis `[slug]/questionnaire/` n'existe pas ; à faire avec cette session future

**Layout Dashboard (Sidebar + Header) :**

- Sidebar sur-mesure (pas le composant `sidebar` officiel de Shadcn) : besoin réel = 240px fixe non-collapsible + hamburger mobile, plus simple à maintenir que le système complet de Shadcn (collapse icônes, persistance cookie, raccourcis clavier) qui répond à un besoin qu'on n'a pas
- Navigation mobile via `Sheet` (Shadcn) déclenché depuis le Header
- Header : titre de page déduit dynamiquement du pathname (source unique `dashboard-nav.ts` partagée avec la Sidebar), notifications (placeholder statique), avatar avec dropdown (profil + déconnexion fonctionnelle)
- Helper `src/i18n/navigation.ts` créé (`createNavigation`) — nécessaire pour que les liens respectent le préfixe de locale

**Page `/dashboard` (accueil) :**

- Checklist onboarding (disparaît une fois complétée) avec heuristiques **provisoires** à affiner une fois les pages Secteurs/Questionnaires/Tarifs codées (ex: "questionnaire configuré" = au moins 1 question custom ajoutée)
- 4 stats rapides, tableau des 5 derniers devis (avec état vide géré), 4 cartes d'accès rapide
- Réutilisation des composants Shadcn existants (`Card`, `Badge`) plutôt que du HTML/CSS manuel — 2 variantes ajoutées à `badge.tsx` (`success`, `neutral`) ; variante `warning` **non ajoutée** faute de token `status/warning` défini dans le design system (à ajouter en section 16 quand le besoin se présentera)

**Fichiers créés :**

- `supabase/migrations/001_schema.sql` → `005_seed_referentiel.sql`
- `src/types/index.ts` — interfaces TS miroir du schéma SQL (snake_case, pas de mapping camelCase) + types de requêtes composées (`RecentQuoteRow`)
- `src/i18n/navigation.ts`
- `src/lib/dashboard-nav.ts` — config de navigation, source unique Sidebar/Header
- `src/lib/format.ts` — `formatCurrencyRange`, `formatDateShort` (séparé de `utils.ts`, qui reste dédié aux utilitaires génériques UI comme `cn()`)
- `src/lib/utils.ts` — ajout de `getInitials`
- `src/components/dashboard/sidebar.tsx`, `header.tsx`, `dashboard-shell.tsx`
- `src/components/dashboard/stat-card.tsx`, `quote-status-badge.tsx`, `onboarding-checklist.tsx`, `quick-access-card.tsx`
- `src/app/[locale]/(dashboard)/dashboard/page.tsx` — remplace le placeholder de test

**Composants Shadcn installés :**
`avatar`, `dropdown-menu`, `sheet`, `badge` (en plus de `button`, `input`, `label`, `card`, `separator`)

**Convention actée cette session :** toujours `export interface`, même pour un type local — évite les allers-retours quand un autre fichier en a besoin plus tard.
