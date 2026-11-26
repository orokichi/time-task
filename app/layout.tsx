import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "タイムタスク | 時間管理タスクツール", description: "予定時間・集中タイマー・実績をひとつに。時間で管理するタスクツール" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ja" suppressHydrationWarning><body>{children}</body></html>);
}
