import { Skeleton } from "@/components/ui/skeleton";

export function TaskBoardSkeleton() {
    return (
        <div className="container mx-auto p-6">
            {/* Header skeleton */}
            <div className="mb-8 space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
            </div>

            {/* Three column layout matching the actual task board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Todo column */}
                <ColumnSkeleton title="To Do" />

                {/* In Progress column */}
                <ColumnSkeleton title="In Progress" />

                {/* Done column */}
                <ColumnSkeleton title="Done" />
            </div>
        </div>
    );
}

function ColumnSkeleton({ title }: { title: string }) {
    return (
        <div className="space-y-4">
            {/* Column header */}
            <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-5 w-8 rounded-full" />
            </div>

            {/* Task card skeletons */}
            <div className="space-y-3">
                <TaskCardSkeleton />
                <TaskCardSkeleton />
                <TaskCardSkeleton />
            </div>
        </div>
    );
}

function TaskCardSkeleton() {
    return (
        <div className="rounded-lg border bg-card p-4 space-y-3">
            {/* Task title */}
            <Skeleton className="h-5 w-3/4" />

            {/* Task description */}
            <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>

            {/* Task actions */}
            <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
            </div>
        </div>
    );
}
