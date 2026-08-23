// src/lib/tests/sectors.test.ts

import { describe, expect, it } from 'vitest';
import { getSectorDisplayName } from '@/lib/sectors';
import type { ProSectorListRow } from '@/types';

const sector = (
	overrides: Partial<ProSectorListRow> = {},
): ProSectorListRow => ({
	id: 'sector-1',
	custom_sector_name: null,
	is_active: true,
	position: 0,
	preconfigured_sector_id: 'preconfigured-1',
	preconfigured_sectors: { name: 'Rénovation' },
	...overrides,
});

describe('getSectorDisplayName', () => {
	it('retourne le nom personnalisé quand il existe', () => {
		expect(
			getSectorDisplayName(sector({ custom_sector_name: 'Maçonnerie' })),
		).toBe('Maçonnerie');
	});

	it('privilégie le nom personnalisé au nom préconfiguré', () => {
		expect(
			getSectorDisplayName(
				sector({
					custom_sector_name: 'Travaux personnalisés',
					preconfigured_sectors: { name: 'Rénovation' },
				}),
			),
		).toBe('Travaux personnalisés');
	});

	it('retourne le nom préconfiguré sans nom personnalisé', () => {
		expect(getSectorDisplayName(sector())).toBe('Rénovation');
	});

	it('retourne « Secteur » sans nom personnalisé ni préconfiguré', () => {
		expect(
			getSectorDisplayName(
				sector({
					preconfigured_sector_id: null,
					preconfigured_sectors: null,
				}),
			),
		).toBe('Secteur');
	});
});
