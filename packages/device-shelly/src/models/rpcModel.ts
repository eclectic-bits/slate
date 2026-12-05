import { z } from "zod";

/** The envelope every Gen2 RPC response arrives in: exactly one of `result` or `error`. */
export const rpcResponseSchema = z.union([
  z.object({ id: z.number(), src: z.string(), result: z.unknown() }),
  z.object({
    id: z.number(),
    src: z.string(),
    error: z.object({ code: z.number(), message: z.string() }),
  }),
]);

export type RpcResponse = z.infer<typeof rpcResponseSchema>;
