import { Flex, Box, Text, Button, HStack, InlineAlert } from '@/common/components';
import { COLORS } from '@/common/constants';
import { DocumentIcon, SuccessIcon, WarningIcon, RefreshIcon } from '@/adapters/icons';
import { formatBytes, formatLongDate, MANUAL_STATE } from '@/common/utils';
import { splitManualRules } from '@/modules/settings/utils/ManualRules.js';
import { SettingsConstants } from '@/modules/settings/constants/SettingsConstants.js';

const { MESSAGES } = SettingsConstants;

const RuleSource = ({ sourceRef }) =>
  sourceRef ? <Text as="span" color={COLORS.body.muted}> [{sourceRef.replace(/^\[|\]$/g, '')}]</Text> : null;

const CheckedRules = ({ rules }) => (
  <Box as="ol" mt="2" ps="5">
    {rules.map((rule) => (
      <Box as="li" key={rule.ruleId} py="1" fontSize="14px" color={COLORS.body.base}>
        <Text as="span" fontWeight="600">{rule.ruleName}</Text>
        <RuleSource sourceRef={rule.sourceRef} />
        <Text as="span" color={COLORS.body.muted}>: {rule.description}</Text>
      </Box>
    ))}
  </Box>
);

/** The rules left out of every check, each with the reason, so the owner can confirm nothing was dropped wrongly. */
const ExcludedRules = ({ rules }) => (
  <Box mt="4" pt="3" borderTopWidth="1px" borderColor={COLORS.secondary.subtle}>
    <Text fontSize="13px" fontWeight="700" color={COLORS.body.heading}>{MESSAGES.EXCLUDED_TITLE} ({rules.length})</Text>
    <Text mt="1" fontSize="13px" color={COLORS.body.muted}>{MESSAGES.EXCLUDED_DESCRIPTION}</Text>
    <Box as="ul" mt="2" ps="5">
      {rules.map((rule) => (
        <Box as="li" key={rule.ruleId} py="1" fontSize="14px" color={COLORS.body.muted}>
          <Text as="span" fontWeight="600">{rule.ruleName}</Text>
          <RuleSource sourceRef={rule.sourceRef} />
          <Text as="span">: {rule.description}</Text>
          <Text fontSize="13px" color={COLORS.warning.base}>Why: {rule.exclusionReason}</Text>
        </Box>
      ))}
    </Box>
  </Box>
);

const StatusBadge = ({ state }) =>
  state === MANUAL_STATE.READY ? (
    <HStack gap="1.5" px="3" py="1" borderRadius="full" bg={COLORS.success.subtle} color={COLORS.success.base} fontSize="13px" fontWeight="600" flexShrink={0}>
      <SuccessIcon size={14} /> Active
    </HStack>
  ) : (
    <HStack gap="1.5" px="3" py="1" borderRadius="full" bg={COLORS.warning.subtle} color={COLORS.warning.base} fontSize="13px" fontWeight="600" flexShrink={0}>
      <WarningIcon size={14} /> Not processed
    </HStack>
  );

/**
 * The saved style manual. `state` is 'ready' (rules available) or 'uploaded' (saved, rules not extracted yet).
 * A ready manual can also have a newer file waiting (`manual.pending`): the current one stays in use until then.
 */
export const ManualFileCard = ({ manual, state, isRulesOpen, onToggleRules, onProcess, isProcessing, processError }) => {
  const isReady = state === MANUAL_STATE.READY;
  const waitingName = isReady ? manual.pending?.fileName : manual.fileName;
  const needsProcessing = !isReady || Boolean(manual.pending);
  const { checked, excluded } = splitManualRules(manual.rules);
  const ruleSummary = excluded.length
    ? ` · ${checked.length} rules checked, ${excluded.length} not checked in chapters`
    : ` · ${checked.length} rules checked`;

  return (
    <Box borderRadius="14px" borderWidth="1px" borderColor={COLORS.secondary.subtle} bg={COLORS.stage.surface}>
      <Flex align="center" gap="4" p="4">
        <Flex align="center" justify="center" boxSize="48px" borderRadius="12px" bg={COLORS.primary.subtle} color={COLORS.primary.base} flexShrink={0}>
          <DocumentIcon size={24} />
        </Flex>
        <Box flex="1" minWidth="0">
          <Text fontWeight="600" color={COLORS.body.heading} truncate>{manual.fileName}</Text>
          <Text fontSize="13px" color={COLORS.body.muted}>
            Uploaded on {formatLongDate(manual.uploadDate)} · {manual.fileType.toUpperCase()} · {formatBytes(manual.fileSize)}
            {isReady && ruleSummary}
          </Text>
        </Box>
        <StatusBadge state={state} />
      </Flex>

      {isReady && (
        <Box px="4" pb="3">
          <Button variant="ghost" tone="primary" size="xs" onClick={onToggleRules}>
            {isRulesOpen ? 'Hide extracted rules' : 'View extracted rules'}
          </Button>
          {isRulesOpen && (
            <Box maxHeight="360px" overflowY="auto">
              <CheckedRules rules={checked} />
              {excluded.length > 0 && <ExcludedRules rules={excluded} />}
            </Box>
          )}
        </Box>
      )}

      {needsProcessing && (
        <Box px="4" pb="4">
          <InlineAlert
            status="warning"
            title={isReady ? `A new file is saved but not processed yet: ${waitingName}` : 'Saved, but not processed yet'}
            description={
              isReady
                ? 'Your current style manual stays in use until the new one is processed.'
                : 'Checks stay locked until the style rules have been extracted from this file.'
            }
            action={
              <Button tone="warning" onClick={onProcess} loading={isProcessing} loadingText="Reading every rule (about a minute)...">
                <RefreshIcon size={16} /> Process now
              </Button>
            }
          />
          {processError && <InlineAlert mt="3" status="error" title="Processing failed" description={processError} />}
        </Box>
      )}
    </Box>
  );
};
