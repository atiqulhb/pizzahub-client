import Link from "next/link";
import { Flame, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center space-y-5">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
        <Flame className="h-10 w-10" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-primary">
        Error 404
      </p>
      <h1 className="text-4xl font-bold text-foreground">
        Looks like this slice got lost
      </h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        The page you are looking for doesn&apos;t exist or may have moved to
        another oven. Let&apos;s get you back to fresh pizza.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/menu">Browse Menu</Link>
        </Button>
      </div>
    </div>
  );
}
