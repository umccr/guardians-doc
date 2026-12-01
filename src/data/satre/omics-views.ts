// Groups the omics entries by SATRE pillar and capability for the SATRE map,
// and counts them by status and type for the map, the lists and the table in
// the report.

import { satreRequirements } from './satre';
import type { SatreRequirement } from './satre';
import { EntryStatus, omicsEntries, isDifference, isNew, statusLabels } from './omics-entries';
import type { EntryType, OmicsEntry } from './omics-entries';

export const differences = omicsEntries.filter(isDifference);

/**
 * How many of the entries have each status.
 */
export function countByStatus(entries: OmicsEntry[]) {
	const counts = new Map<EntryStatus, number>();
	for (const e of entries) counts.set(e.status, (counts.get(e.status) ?? 0) + 1);
	return counts;
}

/**
 * The status phrase, e.g. "2 open · 4 proposed".
 */
export function statusPhrase(entries: OmicsEntry[]): string {
	const counts = countByStatus(entries);
	return EntryStatus.options
		.flatMap((s) => (counts.has(s) ? [`${counts.get(s)} ${statusLabels[s].toLowerCase()}`] : []))
		.join(' · ');
}

/**
 * The plurality amount, e.g. plural(1, 'entry', 'entries') gives "1 entry".
 */
export function plural(n: number, one: string, many = `${one}s`): string {
	return `${n} ${n === 1 ? one : many}`;
}

/**
 * A SATRE requirement on the map, and the omics entry on it if there is one.
 * An entry that agrees no change is not a difference, so its square is grey.
 */
export interface MapRequirement {
	requirement: SatreRequirement;
	entry?: OmicsEntry;
}

/**
 * The entry that colours the square of a requirement, if any.
 */
export const differenceOn = (r: MapRequirement) => (r.entry && isDifference(r.entry) ? r.entry : undefined);

export interface CapabilityGroup {
	index: string;
	name: string;
	requirements: MapRequirement[];
	newRequirements: OmicsEntry[];
	differences: OmicsEntry[];
	overview?: OmicsEntry;
}

export interface PillarGroup {
	index: string;
	name: string;
	capabilities: CapabilityGroup[];
}

const entryForRequirement = new Map(omicsEntries.flatMap((e) => (e.requirement ? [[e.requirement.id, e]] : [])));

/**
 * The pillars of the map.
 */
export function pillarGroups(pillars: string[]): PillarGroup[] {
	const shown = satreRequirements.filter((r) => pillars.includes(r.pillarIndex));
	return [...Map.groupBy(shown, (r) => r.pillarIndex)].map(([index, inPillar]) => ({
		index,
		name: inPillar[0].pillar,
		capabilities: [...Map.groupBy(inPillar, (r) => r.capabilityIndex)].map(([index, inCapability]) => {
			const requirements = inCapability.map((r) => ({ requirement: r, entry: entryForRequirement.get(r.id) }));
			const newRequirements = differences.filter((e) => isNew(e) && e.capability === index);
			return {
				index,
				name: inCapability[0].capability,
				requirements,
				newRequirements,
				differences: [...requirements.flatMap((r) => differenceOn(r) ?? []), ...newRequirements],
				overview: differences.find((e) => !isNew(e) && e.capability === index),
			};
		}),
	}));
}

/**
 * The counts in the caption and the key of the SATRE map.
 */
export function mapTotals(pillars: PillarGroup[]) {
	const capabilities = pillars.flatMap((p) => p.capabilities);
	const requirements = capabilities.flatMap((c) => c.requirements);
	const onRequirements = requirements.flatMap((r) => differenceOn(r) ?? []);

	return {
		requirements: requirements.length,
		asWritten: requirements.length - onRequirements.length,
		changed: onRequirements.length,
		byType: new Map<EntryType, number>(
			[...Map.groupBy(onRequirements, (e) => e.type)].map(([type, entries]) => [type, entries.length]),
		),
		newRequirements: capabilities.flatMap((c) => c.newRequirements).length,
		byStatus: countByStatus(capabilities.flatMap((c) => c.differences)),
	};
}

/**
 * The views of the SATRE map, which its Colour by buttons switch between.
 */
export const MapView = ['status', 'type'] as const;
export type MapView = (typeof MapView)[number];

/**
 * The colour of a mark.
 */
export type MarkColour = EntryStatus | 'change' | 'note' | 'feedback';

/**
 * The colour of the mark for an entry in a view.
 */
export function markColour(view: MapView, e?: OmicsEntry): MarkColour | undefined {
	if (!e || !isDifference(e)) return undefined;
	if (view === 'status') return e.status;
	return e.type === 'note' ? 'note' : e.type === 'feedback' ? 'feedback' : 'change';
}
