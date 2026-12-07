import { BillProvider } from "@/components/pos/bill-provider";
import { RailDrawerProvider } from "@/components/pos/rail-drawer";

// Wraps every page under /dashboard (the cashier screen, Orders, Summary and
// Menu). The bill lives here, so moving between those pages doesn't lose it.
// So does whether the rail's drawer is open on phones: the ☰ button is in
// each page's header, and the drawer is in the rail.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <BillProvider>
      <RailDrawerProvider>{children}</RailDrawerProvider>
    </BillProvider>
  );
}
