import { SettingsConstants } from '@/modules/settings/constants/SettingsConstants.js';

const { EXCLUDED_VERIFIABILITY, MESSAGES } = SettingsConstants;

const isExcluded = (rule) => EXCLUDED_VERIFIABILITY.includes(rule.verifiability);

/**
 * Splits a manual's rules into those checked on every chapter and those that never apply to a chapter
 * (physical, or only part of the compiled project). Manuals processed before reasons were recorded get a
 * general reason so every excluded rule still says why.
 */
export const splitManualRules = (rules = []) => ({
  checked: rules.filter((rule) => !isExcluded(rule)),
  excluded: rules
    .filter(isExcluded)
    .map((rule) => ({ ...rule, exclusionReason: rule.exclusionReason || MESSAGES.LEGACY_EXCLUSION_REASON })),
});
