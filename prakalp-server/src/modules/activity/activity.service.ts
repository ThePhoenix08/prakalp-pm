import { ActivityRepository } from "./activity.repository.ts";
import type { ActivityDTO } from "./activity.types.ts";

const repo = new ActivityRepository();

export class ActivityService {

  async log({
    action,
    entity,
    entityId,
    userId,
    meta = {}
  }: ActivityDTO) {
    try {
      await repo.create({
        action,
        entity,
        entityId,
        userId,
        meta
      });
    } catch (err) {
      // IMPORTANT: never break main flow due to logging
      console.error("Activity log failed:", err);
    }
  }
}