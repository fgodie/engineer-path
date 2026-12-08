import { teachingNetworkA } from './teaching-network-a';
import { teachingNetworkB } from './teaching-network-b';
import { teachingSystems } from './teaching-systems';
import type { Teaching } from './teaching-types';

export type { Teaching, Bi, Term, Mistake, ExtraQuestion } from './teaching-types';
export const teaching: Record<string, Teaching> = { ...teachingNetworkA, ...teachingNetworkB, ...teachingSystems };
