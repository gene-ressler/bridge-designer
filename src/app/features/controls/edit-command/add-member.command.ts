/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { BridgeModel } from '../../../shared/classes/bridge.model';
import { EditableUtility, EditCommand, EditEffect } from '../../../shared/classes/editing';
import { Geometry } from '../../../shared/classes/graphics';
import { Joint } from '../../../shared/classes/joint.model';
import { Member } from '../../../shared/classes/member.model';
import { DesignConditions } from '../../../shared/services/design-conditions.service';
import { SelectedElements } from '../../drafting/shared/selected-elements-service';
import { ToastError } from '../../toast/toast/toast-error';
import { ContextElementRef, RehydrationContext, DehydrationContext } from './dehydration-context';
import { DehydratedEditCommand } from './dehydration-context';
import { EditCommandTag } from './dehydration-context';

export class AddMemberCommand extends EditCommand {
  private members: Member[] = [];
  public override readonly effectsMask: number = EditEffect.MEMBERS | EditEffect.ADD;

  /** Constructs an add member command object. The initial description is empty because there are variants. */
  private constructor(
    private readonly bridge: BridgeModel,
    private readonly selectedElements: SelectedElements,
  ) {
    super('');
  }

  /** Create an add member command, which may include several new members if there are transecting joints. */
  public static create(member: Member, bridge: BridgeModel, selectedElements: SelectedElements): AddMemberCommand {
    const command = new AddMemberCommand(bridge, selectedElements);
    const transecting = bridge.joints
      .filter(joint => Geometry.isPointOnSegment(joint, member.a, member.b))
      .sort((x, y) => Geometry.distanceSquared2DPoints(x, member.a) - Geometry.distanceSquared2DPoints(y, member.a));
    // Handle the most common case without copying.
    const addOne = $localize`:Undo/redo list item:Add member`;
    if (transecting.length === 0) {
      command.description = addOne;
      command.members.push(member);
      return command;
    }
    let a: Joint = member.a;
    let added = 0;
    transecting.forEach(b => {
      added += addMember(a, b);
      a = b;
    });
    added += addMember(a, member.b);
    command.description =
      added <= 1 ? addOne : $localize`:Undo/redo list item:Add ${transecting.length + 1}:membersAddedCount: members`;
    return command;

    function addMember(a: Joint, b: Joint): number {
      if (bridge.members.some(member => member.hasJoints(a, b))) {
        return 0;
      }
      command.members.push(new Member(-1, a, b, member.material, member.shape));
      return 1;
    }
  }

  public override do(): void {
    if (this.members.length === 0) {
      throw new ToastError('noMembersToAddError');
    }
    if (this.bridge.members.length + this.members.length > DesignConditions.MAX_MEMBER_COUNT) {
      throw new ToastError('tooManyMembersError');
    }
    this.members.forEach((member, index) => {
      member.index = index + this.bridge.members.length;
    });
    EditableUtility.merge(this.bridge.members, this.members, this.selectedElements.selectedMembers);
  }

  public override undo(): void {
    EditableUtility.remove(this.bridge.members, this.members, this.selectedElements.selectedMembers);
  }

  override dehydrate(context: DehydrationContext): State {
    return {
      tag: 'add-member',
      description: this.description,
      members: this.members.map(member => context.getMemberRef(member)),
    };
  }

  static rehydrate(
    context: RehydrationContext,
    rawState: DehydratedEditCommand,
    bridge: BridgeModel,
    selectedElements: SelectedElements,
  ): AddMemberCommand {
    const state = rawState as State;
    const command = new AddMemberCommand(bridge, selectedElements);
    command.description = state.description;
    state.members.forEach(member => command.members.push(context.rehydrateMemberRef(member)));
    return command;
  }
}

type State = {
  tag: EditCommandTag;
  description: string;
  members: ContextElementRef[];
};
