import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card className="p-8 text-center space-y-6 shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/12 text-red-600 dark:text-red-400">
          <XCircle className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Checkout Cancelled
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            No charge was made to your card. Your restaurant remains on its
            current plan, and you can upgrade to Premium whenever you are ready.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/vendor">
              <ArrowLeft className="h-4 w-4" />
              Vendor Dashboard
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/vendor/subscription">
              Back to Subscription
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
