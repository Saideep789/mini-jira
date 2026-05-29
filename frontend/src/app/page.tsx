import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <section className="flex flex-col items-center justify-center text-center min-h-screen px-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 text-sm mb-8">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Task management, simplified
        </div>

        <h1 className="text-5xl md:text-7xl font-bold max-w-4xl leading-tight tracking-tight">
          Manage Projects &amp;{" "}
          <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
            Teams Effortlessly
          </span>
        </h1>

        <p className="text-zinc-400 mt-6 text-lg max-w-xl">
          Mini Jira helps teams manage tasks, collaborate in workspaces, and
          ship faster with a modern Kanban experience.
        </p>

        <div className="flex flex-wrap gap-4 mt-10 justify-center">
          <Link href="/register">
            <button
              type="button"
              className="bg-white text-black px-8 py-4 rounded-2xl font-semibold hover:bg-zinc-200 transition text-lg"
            >
              Get started free
            </button>
          </Link>

          <Link href="/login">
            <button
              type="button"
              className="border border-zinc-700 px-8 py-4 rounded-2xl font-semibold hover:bg-zinc-900 transition text-lg"
            >
              Sign in
            </button>
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl text-left">
          {[
            {
              title: "Kanban Board",
              desc: "Drag and drop tasks between columns. Status updates in real-time.",
            },
            {
              title: "Team Workspaces",
              desc: "Invite team members, assign roles, and manage access per workspace.",
            },
            {
              title: "Task Tracking",
              desc: "Create, assign, and track tasks with priorities and due dates.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5"
            >
              <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
