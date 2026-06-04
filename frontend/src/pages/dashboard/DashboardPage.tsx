import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const overview = [
  { title: "Notes Created", value: "24", delta: "+8% this week" },
  { title: "Tasks Completed", value: "17", delta: "+5 today" },
  { title: "Study Streak", value: "12 days", delta: "Personal best" },
  { title: "Room Sessions", value: "6", delta: "2 active now" },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">Monitor your study consistency and collaborative progress.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overview.map((item) => (
          <Card key={item.title}>
            <CardHeader className="pb-3">
              <CardDescription>{item.title}</CardDescription>
              <CardTitle className="text-2xl">{item.value}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-cyan-200">{item.delta}</CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Focus Analytics</CardTitle>
            <CardDescription>Placeholder chart area for focus sessions and productivity trends.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 rounded-xl border border-white/10 bg-gradient-to-br from-cyan-500/10 to-transparent" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest events from your study workspace.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">Created a new note: "Organic Chemistry Recap"</div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">Completed task: "Revise DSA patterns"</div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">Joined room: "Night Study Sprint"</div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
