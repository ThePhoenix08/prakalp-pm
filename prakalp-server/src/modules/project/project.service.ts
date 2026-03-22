import { Role, type Project } from "@prisma/client";
import { ProjectsRepository } from "./project.repository.ts";
import type { ProjectMemberDTO, UserSlice } from "./project.types.ts";
import type { BulkAddMembersInput, CreateProjectInput } from "./project.schema.ts";
import { errors } from "../../utils/errors/errors.ts";
import { assertFound } from "../../utils/assert.ts";

// Create Project =	ADMIN, PROJECT_MANAGER
// View Projects =	All (filtered)
// View Project =	Members + creator + ADMIN
// Add Members = Creator + ADMIN
// Update Project =	Creator + ADMIN
// Delete Project =	ADMIN only

const repo = new ProjectsRepository();

export class ProjectsService {

  async createProject(data: CreateProjectInput, user: UserSlice): Promise<Project | null> {
    const allowedRoles: Role[] = [Role.ADMIN, Role.PROJECT_MANAGER];

    if (!allowedRoles.includes(user.role as Role)) {
      throw errors.forbidden("User of developer role cannot create a project.")
    }

    return repo.create({
      ...data,
      createdById: user.id
    });
  }

  async getProjects(user: UserSlice): Promise<Project[] | null> {
    return repo.findAllForUser(user.id, user.role as Role);
  }

  async getProjectById(projectId: string, user: any): Promise<Project | null> {

    const project = assertFound(await repo.findById(projectId), "project");

    if (user.role !== Role.ADMIN) {
      const isMember =
        project.createdById === user.id ||
        project.members.some(m => m.userId === user.id);

      if (!isMember) {
        throw errors.forbidden();
      }
    }

    return project;
  }

  async addMember(projectId: string, userId: string, currentUser: UserSlice): Promise<ProjectMemberDTO | null> {

    const project = assertFound(await repo.findById(projectId), "project");

    if (
      currentUser.role !== Role.ADMIN &&
      project.createdById !== currentUser.id
    ) {
      throw errors.forbidden();
    }

    return repo.addMember(projectId, userId);
  }

  async updateProject(projectId: string, data: any, user: UserSlice): Promise<Project | null> {

    const project = assertFound(await repo.findById(projectId), "project");

    if (
      user.role !== Role.ADMIN &&
      project.createdById !== user.id
    ) {
      throw errors.forbidden();
    }

    return repo.update(projectId, data);
  }

  async deleteProject(projectId: string, user: UserSlice): Promise<Project | null> {

    if (user.role !== Role.ADMIN) {
      throw errors.forbidden("Only admin can delete projects");
    }

    assertFound(await repo.findById(projectId), "project");

    return repo.delete(projectId);
  }

  async bulkAddMembers(projectId: string, input: BulkAddMembersInput, currentUser: UserSlice) {
    let project = await repo.findById(projectId);
    project = assertFound(project, "project");

    if (
      currentUser.role !== "ADMIN" && project.createdById !== currentUser.id
    ) {
      throw errors.forbidden();
    }

    const data = input.userIds.map(userId => ({ projectId, userId }));

    return await repo.bulkAddMembers(data);
  }

  async bulkRemoveMembers(projectId: string, input: BulkAddMembersInput, user: UserSlice) {
    let project = await repo.findById(projectId);
    project = assertFound(project, "project");

    if (
      user.role !== "ADMIN" && project.createdById !== user.id
    ) {
      throw errors.forbidden();
    }

    return await repo.bulkRemoveMembers(projectId, input)
  }

  async getProjectMembers(projectId: string, user: UserSlice) {
    let project = await repo.findById(projectId);
    project = assertFound(project, "project");

    const isAllowed =
      user.role === "ADMIN" ||
      project.createdById === user.id ||
      project.members.some(m => m.userId === user.id);

    if (!isAllowed) {
      throw errors.forbidden();
    }

    return await repo.getProjectMembers(projectId);
  }
}