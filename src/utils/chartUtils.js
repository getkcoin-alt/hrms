// src/utils/chartUtils.js
import { buildThemeColors } from '../theme/palette';

export const getThemeColors = (themeKey = 'purple') => buildThemeColors(themeKey);
export const resolveCssVar = (value) => {
    if (typeof value !== 'string') {
        return value;
    }
    const match = value.match(/^var\((--[^)]+)\)$/);
    if (!match) {
        return value;
    }
    if (typeof window === 'undefined') {
        return value;
    }
    const resolved = getComputedStyle(document.documentElement).getPropertyValue(match[1]);
    return resolved?.trim() || value;
};

export const createGradient = (ctx, colorStart, colorEnd) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, resolveCssVar(colorStart));
    gradient.addColorStop(1, resolveCssVar(colorEnd));
    return gradient;
};

const parseHex = (value) => {
    if (typeof value !== 'string') return null;
    const hex = value.trim();
    const match = hex.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!match) return null;
    const raw = match[1];
    if (raw.length === 3) {
        return `#${raw.split('').map((c) => `${c}${c}`).join('')}`.toLowerCase();
    }
    return `#${raw}`.toLowerCase();
};

const hexToRgb = (hex) => {
    const normalized = parseHex(hex);
    if (!normalized) return null;
    const raw = normalized.slice(1);
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    return { r, g, b, a: 1 };
};

const parseRgbString = (value) => {
    if (typeof value !== 'string') return null;
    const match = value.trim().match(/^rgba?\(([^)]+)\)$/i);
    if (!match) return null;
    const parts = match[1].split(',').map((p) => p.trim());
    if (parts.length < 3) return null;
    const r = Number(parts[0]);
    const g = Number(parts[1]);
    const b = Number(parts[2]);
    const a = parts.length >= 4 ? Number(parts[3]) : 1;
    if (![r, g, b, a].every((n) => Number.isFinite(n))) return null;
    return {
        r: Math.max(0, Math.min(255, r)),
        g: Math.max(0, Math.min(255, g)),
        b: Math.max(0, Math.min(255, b)),
        a: Math.max(0, Math.min(1, a)),
    };
};

const parseColorToRgba = (value) => hexToRgb(value) || parseRgbString(value);

const rgbaToString = ({ r, g, b, a = 1 }) =>
    `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.max(0, Math.min(1, a))})`;

const mix = (from, to, amount) => ({
    r: from.r + (to.r - from.r) * amount,
    g: from.g + (to.g - from.g) * amount,
    b: from.b + (to.b - from.b) * amount,
    a: from.a,
});

const tint = (color, amount) => mix(color, { r: 255, g: 255, b: 255, a: color.a }, amount);
const shade = (color, amount) => mix(color, { r: 0, g: 0, b: 0, a: color.a }, amount);

const uniqueStrings = (items) => {
    const seen = new Set();
    return items.filter((item) => {
        if (!item) return false;
        const key = String(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

const colorDistance = (a, b) => {
    const dr = a.r - b.r;
    const dg = a.g - b.g;
    const db = a.b - b.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
};

const selectMostDistinct = (count, candidates) => {
    const picked = [];
    const pool = [...candidates];
    if (count <= 0 || pool.length === 0) return picked;

    // Seed with the first candidate (should be primary-ish).
    picked.push(pool.shift());

    while (picked.length < count && pool.length > 0) {
        let bestIndex = 0;
        let bestScore = -1;

        for (let i = 0; i < pool.length; i += 1) {
            const c = pool[i];
            const minDist = picked.reduce(
                (min, p) => Math.min(min, colorDistance(c.rgba, p.rgba)),
                Number.POSITIVE_INFINITY,
            );
            if (minDist > bestScore) {
                bestScore = minDist;
                bestIndex = i;
            }
        }

        picked.push(pool.splice(bestIndex, 1)[0]);
    }

    return picked;
};

export const generateThemeSliceColors = (count, themeColors = {}) => {
    const safeCount = Math.max(0, Number(count) || 0);
    if (safeCount === 0) return [];

    // Use theme-defined tokens (keeps chart on-theme) but still try to maximize visual separation.
    const tokenKeys = [
        // Primary scale family (via theme overrides)
        'color-indigo-50',
        'color-indigo-200',
        'color-indigo-300',
        'color-indigo-400',
        'color-indigo-500',
        'color-indigo-600',

        // Core theme accents
        'color-primary-light',
        'color-primary',
        'color-primary-dark',
        'color-secondary-light',
        'color-secondary',
        'color-secondary-dark',
        'color-info',
        'color-success',
        'color-warning',
        'color-error',
    ];

    const tokenColors = uniqueStrings(
        tokenKeys.map((key) => resolveCssVar(themeColors?.[key])).filter(Boolean),
    );

    const baseCandidates = tokenColors
        .map((raw) => ({ raw, rgba: parseColorToRgba(raw) }))
        .filter((c) => c.rgba);

    // Build extra variants by tint/shade of theme tokens (still theme-derived).
    const variantSteps = [0.55, 0.35, 0.18, -0.12, -0.24];
    const candidates = [];

    baseCandidates.forEach((c) => {
        candidates.push({ raw: rgbaToString({ ...c.rgba, a: 0.92 }), rgba: { ...c.rgba, a: 0.92 } });
        variantSteps.forEach((step) => {
            const v = step >= 0 ? tint(c.rgba, step) : shade(c.rgba, Math.abs(step));
            candidates.push({
                raw: rgbaToString({ ...v, a: 0.9 }),
                rgba: { ...v, a: 0.9 },
            });
        });
    });

    const uniqueCandidates = (() => {
        const seen = new Set();
        return candidates.filter((c) => {
            const key = c.raw;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    })();

    if (uniqueCandidates.length === 0) return [];

    // Prefer starting from primary to keep palette anchored to theme.
    const primaryRaw = resolveCssVar(themeColors?.['color-primary']);
    const primaryRgba = parseColorToRgba(primaryRaw);
    if (primaryRgba) {
        uniqueCandidates.sort((a, b) => {
            const da = colorDistance(a.rgba, primaryRgba);
            const db = colorDistance(b.rgba, primaryRgba);
            return da - db;
        });
    }

    const picked = selectMostDistinct(safeCount, uniqueCandidates);
    return picked.map((p) => p.raw);
};
