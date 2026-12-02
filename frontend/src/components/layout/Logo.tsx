"use client";

import Image from "next/image";
import Link from "next/link";

import { useConfirmLeave } from "@/features/unsaved-changes/UnsavedChangesProvider";
import { SERVICE_NAME } from "@/lib/constants";

export const Logo = () => {
  const { guardLink } = useConfirmLeave();

  return (
    <Link href="/" onNavigate={guardLink("/")} className="inline-flex items-center gap-1">
      <Image src="/icons/logo.svg" alt="" width={32} height={32} priority unoptimized />
      {/*
       * デザイン仕様のサイズ（161 × 24px）に固定する。
       * 仕様のフォント（Gotham Bold）と Noto Sans JP では文字幅が異なるため、成り行きの幅にすると 155.7px になる。
       */}
      <span className="h-6 w-40.25 text-title leading-6 font-bold whitespace-nowrap text-logo">
        {SERVICE_NAME}
      </span>
    </Link>
  );
};
