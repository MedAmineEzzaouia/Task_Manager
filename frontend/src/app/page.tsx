import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const highlights = [
  {
    title: "Focused lanes",
    description: "Keep tasks flowing with a To Do, In Progress, Done rhythm.",
  },
  {
    title: "Project clarity",
    description: "Group work into projects so every task has a home.",
  },
  {
    title: "Drag to move",
    description: "Shift priorities with quick drag-and-drop updates.",
  },
];

export default function Home() {
  return (
    <div className="flex-1">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pb-10 pt-10">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 ring-1 ring-foreground/10">
            <Image
              src="/logo.png"
              alt="Envision Circle logo"
              width={500}
              height={500}
              className="h-10 w-10 object-contain"
              priority
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Envision Circle
            </p>
            <p className="text-sm font-medium">Task manager</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Create account</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 pb-16">
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
              Plan, shift, and finish your projects with a calmer board.
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              Envision Circle keeps tasks in motion with a clean three-lane flow. Log in,
              create a project, and drag cards across the board as work evolves.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">Start a workspace</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/projects">View projects</Link>
              </Button>
            </div>
          </div>
          <Card className="shadow-lg shadow-emerald-900/5">
            <CardHeader>
              <CardTitle className="text-lg">Today in motion</CardTitle>
              <CardDescription>
                A snapshot of how your tasks glide across the board.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-dashed border-foreground/15 bg-background/60 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  To Do
                </p>
                <p className="mt-2 text-sm font-medium">Draft API endpoints</p>
              </div>
              <div className="rounded-xl border border-foreground/10 bg-foreground/2 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  In Progress
                </p>
                <p className="mt-2 text-sm font-medium">Design the kanban layout</p>
              </div>
              <div className="rounded-xl border border-foreground/10 bg-foreground/2 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  Done
                </p>
                <p className="mt-2 text-sm font-medium">Wire up auth flow</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        <section className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <Card key={item.title} className="bg-background/70">
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
