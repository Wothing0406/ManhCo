import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PalmBlindStudio } from "@/components/studio/PalmBlindStudio";
import {
  DirectionalTransition,
  SafeViewTransition,
} from "@/components/ui/DirectionalTransition";

export default function StudioPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain">
        <DirectionalTransition>
          <Suspense
            fallback={
              <SafeViewTransition exit="slide-down" default="none">
                <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-ink-earth">
                  Đang khởi tạo Studio Vật Liệu Thật Đồng Thịnh...
                </div>
              </SafeViewTransition>
            }
          >
            <SafeViewTransition enter="slide-up" default="none">
              <div>
                <PalmBlindStudio />
              </div>
            </SafeViewTransition>
          </Suspense>
        </DirectionalTransition>
      </main>
      <SiteFooter />
    </div>
  );
}
