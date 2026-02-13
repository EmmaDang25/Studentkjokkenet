import type { Doc, Id, TableNames } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

export async function patchDoc<TableName extends TableNames>(
  ctx: MutationCtx,
  table: TableName,
  id: Id<TableName>,
  patch: Partial<Doc<TableName>>,
) {
  await ctx.db.patch(table, id, patch);
}
