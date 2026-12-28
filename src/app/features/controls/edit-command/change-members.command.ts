/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { BridgeModel } from '../../../shared/classes/bridge.model';
import { EditableUtility, EditCommand, EditEffect } from '../../../shared/classes/editing';
import { Member } from '../../../shared/classes/member.model';
import { InventoryService } from '../../../shared/services/inventory.service';
import { SelectedSet } from '../../drafting/shared/selected-elements-service';
import { ContextElementRef, RehydrationContext, DehydrationContext } from './dehydration-context';
import { formatMemberMessage, MemberFormatTemplates } from './edit-command-description';
import { DehydratedEditCommand } from './dehydration-context';
import { EditCommandTag } from './dehydration-context';

const UPDATE_FORMAT_TEMPLATES: MemberFormatTemplates = {
  0: $localize`:Undo/redo list item:Update member material`,
  1: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Update material of member {{list}}`,
  many: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Update material of members {{list}}`,
  truncated: $localize`:Undo/redo list item; don't translate placeholders {{prefix}} and {{suffix}}, only the text and ellipsis:Update material of members {{prefix}}, … {{suffix}}`,
};

const UPSIZE_FORMAT_TEMPLATES: MemberFormatTemplates = {
  0: $localize`:Undo/redo list item:Up-size member`,
  1: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Up-size member {{list}}`,
  many: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Up-size members {{list}}`,
  truncated: $localize`:Undo/redo list item; don't translate placeholders {{prefix}} and {{suffix}}, only the text and ellipsis:Up-size members {{prefix}}, … {{suffix}}`,
};

const DOWNSIZE_FORMAT_TEMPLATES: MemberFormatTemplates = {
  0: $localize`:Undo/redo list item:Down-size member`,
  1: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Down-size member {{list}}`,
  many: $localize`:Undo/redo list item; don't translate placeholder {{list}}, only the preceding text:Down-size members {{list}}`,
  truncated: $localize`:Undo/redo list item; don't translate placeholders {{prefix}} and {{suffix}}, only the text and ellipsis:Down-size members {{prefix}}, … {{suffix}}`,
};

export class ChangeMembersCommand extends EditCommand {
  public override readonly effectsMask: number = EditEffect.MEMBERS | EditEffect.CHANGE;

  private constructor(
    description: string,
    private readonly members: Member[],
    private readonly updatedMembers: Member[],
  ) {
    super(description);
  }

  /** Returns a command that updates selected items of the bridge members list to a new material. */
  public static forMemberMaterialsUpdate(members: Member[], updatedMembers: Member[]): ChangeMembersCommand {
    const description = formatMemberMessage(updatedMembers, UPDATE_FORMAT_TEMPLATES);
    return new ChangeMembersCommand(description, members, updatedMembers);
  }

  /** Returns a command that in/decrements the sizes of selected items of the bridge members list. */
  public static forMemberSizeIncrement(
    members: Member[],
    selected: SelectedSet,
    increment: number = 1,
  ): ChangeMembersCommand {
    const updatedMembers = [];
    for (const index of selected) {
      const member = members[index];
      const newShape = InventoryService.getShapeWithSizeIncrement(member.shape, increment);
      if (newShape !== member.shape) {
        updatedMembers.push(new Member(member.index, member.a, member.b, member.material, newShape));
      }
    }
    const templates = increment > 0 ? UPSIZE_FORMAT_TEMPLATES : DOWNSIZE_FORMAT_TEMPLATES;
    const description = formatMemberMessage(updatedMembers, templates);
    return new ChangeMembersCommand(description, members, updatedMembers);
  }

  public override do(): void {
    EditableUtility.exchangeAll(this.members, this.updatedMembers);
  }

  public override undo(): void {
    EditableUtility.exchangeAll(this.members, this.updatedMembers);
  }

  override dehydrate(context: DehydrationContext): State {
    return {
      tag: 'change-members',
      description: this.description,
      updatedMembers: this.updatedMembers.map(member => context.getMemberRef(member)),
    };
  }

  static rehydrate(
    context: RehydrationContext,
    rawState: DehydratedEditCommand,
    bridge: BridgeModel,
  ): ChangeMembersCommand {
    const state = rawState as State;
    return new ChangeMembersCommand(
      state.description,
      bridge.members,
      state.updatedMembers.map(member => context.rehydrateMemberRef(member)),
    );
  }
}

type State = {
  tag: EditCommandTag;
  description: string;
  updatedMembers: ContextElementRef[];
};
