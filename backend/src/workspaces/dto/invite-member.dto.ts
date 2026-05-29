import { IsEmail, IsEnum, IsOptional } from "class-validator";

import { WorkspaceRole } from "../enums/workspace-role.enum";

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsEnum([WorkspaceRole.ADMIN, WorkspaceRole.MEMBER])
  role?: WorkspaceRole;
}
