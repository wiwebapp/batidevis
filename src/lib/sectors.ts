// src/lib/sectors.ts

import type { ProSectorListRow } from '@/types';

/**
 * Retourne le nom visible d'un secteur, personnalisé ou préconfiguré.
 * @param sector - Le secteur dont le nom doit être déterminé.
 * @returns Le nom personnalisé, préconfiguré ou « Secteur » par défaut.
 */
export const getSectorDisplayName = (sector: ProSectorListRow): string =>
  sector.custom_sector_name ?? sector.preconfigured_sectors?.name ?? 'Secteur';
