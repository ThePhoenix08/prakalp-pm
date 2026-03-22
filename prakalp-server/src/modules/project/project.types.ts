export interface AddMemberInput {
  userId: string;
}

export interface UserSlice {
  id: string;
  role: string;
}

export interface ProjectMemberDTO {
  id: string;
  joinedAt: Date;
  projectId: string;
  userId: string;
}