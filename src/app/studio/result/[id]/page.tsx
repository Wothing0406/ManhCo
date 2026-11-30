import Link from "next/link";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ResultShowcaseClient, ResultDesignDto } from "./ResultShowcaseClient";

export const dynamic = "force-dynamic";

export default async function StudioResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const validId = z.string().uuid().safeParse(id).success;
  const design = validId
    ? await prisma.design.findUnique({
        where: { id },
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain">
        {!design ? (
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <h1 className="font-display text-2xl font-bold text-ink-wood">
              Không tìm thấy bản thiết kế này
            </h1>
            <Link
              href="/studio"
              className="mt-4 inline-flex rounded-md bg-seal-red px-5 py-2.5 text-sm font-bold text-paper"
            >
              Quay lại Studio
            </Link>
          </div>
        ) : (
          <ResultShowcaseClient
            design={design as unknown as ResultDesignDto}
          />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
