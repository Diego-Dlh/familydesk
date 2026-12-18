import { requireUser } from "@/lib/session";
import { TabBar } from "@/components/tab-bar";
import { InstallHint } from "@/components/install-hint";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  return (
    <>
      <div className="safe-page pb-tabbar mx-auto max-w-lg px-4">{children}</div>
      <TabBar />
      <InstallHint />
    </>
  );
}
