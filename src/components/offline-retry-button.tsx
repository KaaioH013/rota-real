"use client";

import { useRouter } from "next/navigation";
import { buttonClassName } from "@/components/ui/button";

export function OfflineRetryButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className={buttonClassName("primary")}
      onClick={() => {
        router.push("/app");
        router.refresh();
      }}
    >
      Tentar novamente
    </button>
  );
}
