import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { TabBar } from "@/components/tab-bar";
import { InstallHint } from "@/components/install-hint";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  const marketCount = await db.product.count({ where: { stock: { not: "HAVE" } } });
  return (
    <>
      <div className="safe-page pb-tabbar mx-auto max-w-lg px-4">{children}</div>
      <TabBar marketCount={marketCount} />
      <InstallHint />
    </>
  );
}
