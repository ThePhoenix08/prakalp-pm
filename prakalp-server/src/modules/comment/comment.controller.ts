import { assertParam, assertUser } from "../../utils/assert.ts";
import { CommentsService } from "./comment.service.ts";
import type { Request, Response } from "express";

const service = new CommentsService();

export class CommentsController {

  async create(req: Request, res: Response) {
    assertUser(req.user);
    const comment = await service.createComment(req.body, req.user);

    res.status(201).json({
      success: true,
      message: "Comment added",
      data: comment
    });
  }

  async getByTask(req: Request, res: Response) {
    assertParam(req.params["taskId"], "taskId");
    assertUser(req.user);
    const comments = await service.getComments(req.params["taskId"] as string, req.user);

    res.json({
      success: true,
      message: "Comments fetched",
      data: comments
    });
  }

  async update(req: Request, res: Response) {
    assertParam(req.params["id"], "id");
    assertUser(req.user);
    const comment = await service.updateComment(
      req.params["id"] as string,
      req.body,
      req.user
    );

    res.json({
      success: true,
      message: "Comment updated",
      data: comment
    });
  }

  async delete(req: Request, res: Response) {
    assertParam(req.params["id"], "id");
    assertUser(req.user);
    await service.deleteComment(req.params["id"] as string, req.user);

    res.json({
      success: true,
      message: "Comment deleted"
    });
  }
}