"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Mic,
  Copy,
  Paintbrush,
  Library,
  Activity,
  Menu,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/tts", label: "音声合成", icon: Mic },
  { href: "/clone", label: "ボイスクローン", icon: Copy },
  { href: "/design", label: "ボイスデザイン", icon: Paintbrush },
  { href: "/voices", label: "ボイスライブラリ", icon: Library },
  { href: "/status", label: "ステータス", icon: Activity },
];

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-1 p-2">
      <div className="px-3 py-4 mb-2">
        <h1 className="text-lg font-bold tracking-tight">Qwen TTS</h1>
        <p className="text-xs text-muted-foreground">音声合成サービス</p>
      </div>
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Button
            key={item.href}
            variant={active ? "secondary" : "ghost"}
            className={cn("justify-start gap-3", active && "font-semibold")}
            asChild
            onClick={onNavigate}
          >
            <Link href={item.href}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          </Button>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-56 md:flex-col md:border-r md:bg-card h-screen sticky top-0">
      <NavContent />
    </aside>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden flex items-center justify-between border-b px-4 py-2 bg-card">
      <h1 className="text-sm font-bold">Qwen TTS</h1>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-56 p-0">
          <SheetTitle className="sr-only">ナビゲーション</SheetTitle>
          <NavContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
