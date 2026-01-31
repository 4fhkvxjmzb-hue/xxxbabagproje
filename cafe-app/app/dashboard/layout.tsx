import Sidebar from "./Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-100 px-4 py-8 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row">
        <Sidebar />
        <main className="flex-1 rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-sm backdrop-blur">
          {children}
        </main>
      </div>
    </div>
  );
}
