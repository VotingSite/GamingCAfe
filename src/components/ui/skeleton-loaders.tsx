import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function RevenueAnalyticsSkeleton() {
  return (
    <Card className="glass border-border overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <Skeleton className="h-6 w-48" />
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/30">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-20 mb-2" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass rounded-xl p-4 border border-border">
            <Skeleton className="h-5 w-32 mb-4" />
            <Skeleton className="h-[200px] w-full" />
          </div>
          <div className="glass rounded-xl p-4 border border-border">
            <Skeleton className="h-5 w-32 mb-4" />
            <Skeleton className="h-[200px] w-full" />
          </div>
        </div>
        <div className="glass rounded-xl p-4 border border-border">
          <Skeleton className="h-5 w-40 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function SystemUsageStatsSkeleton() {
  return (
    <Card className="glass border-border overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <Skeleton className="h-6 w-56" />
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/30">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-12 mb-2" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-40 mb-3" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RecentActivityLogSkeleton() {
  return (
    <Card className="glass border-border overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <Skeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/30">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 flex items-start gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function BookingScheduleSkeleton() {
  return (
    <Card className="glass border-border">
      <CardHeader>
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-10 w-36" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 rounded-lg border border-border/30">
            <div className="flex justify-between items-center mb-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex gap-2">
              {[...Array(4)].map((_, j) => (
                <Skeleton key={j} className="h-8 w-24 rounded" />
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function BookingManagerSkeleton() {
  return (
    <Card className="glass border-border">
      <CardHeader>
        <Skeleton className="h-6 w-48" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border/30">
              <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
