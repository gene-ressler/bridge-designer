/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { Member } from '../../../shared/classes/member.model';

/** Localized templates for member messages; escapes are replaced by localized member number list. */
export type MemberFormatTemplates = Record<'0' | '1' | 'many' | 'truncated', string>;

const LIST_ESCAPE = '{{list}}';
const PREFIX_ESCAPE = '{{prefix}}';
const SUFFIX_ESCAPE = '{{suffix}}';
const KEY_MATCH = new RegExp(`${PREFIX_ESCAPE}|${SUFFIX_ESCAPE}`, 'g');

/**
 * Helper function to build member-related description text based on templates with embedded number list escapes.
 * ```
 * const FORMAT_TEMPLATES: MemberFormatTemplates = {
 *   0: $localize`Delete member`,
 *   1: $localize`Delete member {{list}}`,
 *   many: $localize`Delete members {{list}}`,
 *   truncated: $localize`Delete members {{prefix}}, … {{suffix}}`,
 * };
 * ```
 *
 * Prefix does not include a final separator, so the template must if the language requires one (as English does).
 *
 * Examples:
 *   Delete member
 *   Delete member 3
 *   Delete members 1 and 2
 *   Delete members 12, 34, 42, 91, 100, and 101
 *   Delete members 1, 2, 3, ... 48, 49, and 50
 */

/** List formatter. Lazily created for access to Angular locale. */
let listFormatter: Intl.ListFormat;

export function formatMemberMessage(members: Member[], templates: MemberFormatTemplates): string {
  switch (members.length) {
    case 0:
      return templates['0'];
    case 1:
      return templates['1'].replace(LIST_ESCAPE, getMemberNumber(members[0]));
    default:
      listFormatter ||= new Intl.ListFormat($localize.locale ?? 'en-US', {
        type: 'conjunction',
        style: 'short',
      });
      const ixLength = 3; // prefix and/or suffix length
      if (members.length <= 2 * ixLength) {
        return templates['many'].replace(LIST_ESCAPE, formatWithAnd(members));
      }
      return templates['truncated'].replaceAll(KEY_MATCH, key =>
        key === PREFIX_ESCAPE ? formatWithoutAnd(members.slice(0, ixLength)) : formatWithAnd(members.slice(-ixLength)),
      );
  }
}

function getMemberNumber(member: Member): string {
  return member.number.toLocaleString($localize.locale ?? 'en-US');
}

/** Returns a locale-formatted list of member numbers including "and" literal before the final element. */
function formatWithAnd(members: Member[]): string {
  return listFormatter.format(members.map(getMemberNumber));
}

/** Returns a locale-formatted list of member numbers with no "and" literal before the final element. */
function formatWithoutAnd(members: Member[]): string {
  const sentinel = '@'; // Any non-number will do.
  const parts = listFormatter.formatToParts([...members.map(getMemberNumber), sentinel, 'X']);
  const sentinelIndex = parts.findIndex(item => item.value === sentinel);
  // Chop sentinel plus any final literal, which should be a separator if present.
  // The separator is optional, depending on language. Template includes it if needed.
  parts.length = parts[sentinelIndex - 1].type === 'literal' ? sentinelIndex - 1 : sentinelIndex;
  return parts.map(part => part.value).join('');
}
