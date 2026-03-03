import { z } from "zod";

export const maturityLevels = ["Incipient", "Nascent", "Emerging", "Intermediate", "Advanced"] as const;
export type MaturityLevel = typeof maturityLevels[number];

export const maturityNumericMap: Record<string, number> = {
  "Incipient": 1,
  "Nascent": 2,
  "Emerging": 3,
  "Intermediate": 3,
  "Advanced": 4,
};

export const countryNames = ["Georgia", "Kosovo", "Serbia"] as const;
export type CountryName = typeof countryNames[number];

export interface CountryMaturity {
  results: string;
  maturity: string;
  score: number;
}

export interface Indicator {
  pillarNumber: string;
  pillarName: string;
  indicatorNumber: number;
  indicatorName: string;
  definition: string;
  scoringCriteria: {
    advanced: string;
    emerging: string;
    nascent: string;
    incipient: string;
  };
  countries: {
    georgia: CountryMaturity;
    kosovo: CountryMaturity;
    serbia: CountryMaturity;
  };
}

export interface Pillar {
  number: string;
  name: string;
  indicators: Indicator[];
}

export interface DashboardData {
  pillars: Pillar[];
}

export interface PillarSummary {
  pillarNumber: string;
  pillarName: string;
  georgia: number;
  kosovo: number;
  serbia: number;
  indicatorCount: number;
}
