import { getData } from "@/lib/data";

/** Serve os arquivos enviados (mock: .data/uploads). Ids são UUIDs: o conteúdo nunca muda. */
export async function GET(_request: Request, ctx: RouteContext<"/api/media/[id]">) {
  const { id } = await ctx.params;
  const file = await getData().media.get(id);
  if (!file) return new Response("Arquivo não encontrado.", { status: 404 });

  return new Response(Buffer.from(file.data), {
    headers: {
      "Content-Type": file.meta.contentType,
      "Content-Length": String(file.meta.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
