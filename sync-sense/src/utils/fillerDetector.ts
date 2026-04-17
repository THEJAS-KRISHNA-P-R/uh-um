import type { FillerWordMatch } from '../types';
import { FILLER_REGEX } from '../constants';
export function detectFillerWords(text: string): FillerWordMatch[] {
    const matches: FillerWordMatch[] = [];
    const timestamp = Date.now();

    const normalizedText = text.toLowerCase();
    let match: RegExpExecArray | null;

    const regex = new RegExp(FILLER_REGEX.source, FILLER_REGEX.flags);

    console.log('🔍 Checking text for fillers:', normalizedText);

    while ((match = regex.exec(normalizedText)) !== null) {
        console.log('✅ Found filler:', match[0]);
        matches.push({
            word: match[0].toLowerCase(),
            timestamp,
        });
    }

    if (matches.length === 0) {
        console.log('❌ No fillers detected in text');
    }

    return matches;
}
export function countFillerWordsInText(text: string): number {
    const matches = text.toLowerCase().match(FILLER_REGEX);
    return matches ? matches.length : 0;
}
export function getFillerWordStats(fillerWords: FillerWordMatch[]): Record<string, number> {
    const stats: Record<string, number> = {};

    for (const { word } of fillerWords) {
        const normalizedWord = word.toLowerCase();
        stats[normalizedWord] = (stats[normalizedWord] || 0) + 1;
    }

    return stats;
}
