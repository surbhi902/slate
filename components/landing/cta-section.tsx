import { SignInButton } from '@/components/sign-in-button';

export function CtaSection() {
    return (
        <section className="relative overflow-hidden bg-background py-24 sm:py-32">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                <div className="relative isolate overflow-hidden bg-primary/5 px-6 py-24 text-center shadow-2xl sm:rounded-3xl sm:px-16 border border-primary/20">
                    <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        Start organizing your life today.
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
                        Join thousands of users who have already discovered a better way to manage their tasks. It takes less than a minute to sign up.
                    </p>
                    <div className="mt-10 flex items-center justify-center gap-x-6">
                        <div className="w-full max-w-sm rounded-xl border bg-card text-card-foreground shadow p-6">
                            <div className="mb-6 space-y-2">
                                <h3 className="font-semibold text-lg tracking-tight">Create your account</h3>
                                <p className="text-sm text-muted-foreground">Sign in with Google to get started instantly.</p>
                            </div>
                            <SignInButton />
                        </div>
                    </div>
                    <svg
                        viewBox="0 0 1024 1024"
                        className="absolute top-1/2 left-1/2 -z-10 h-[64rem] w-[64rem] -translate-x-1/2 [mask-image:radial-gradient(closest-side,white,transparent)]"
                        aria-hidden="true"
                    >
                        <circle cx="512" cy="512" r="512" fill="url(#gradient)" fillOpacity="0.7" />
                        <defs>
                            <radialGradient id="gradient">
                                <stop stopColor="var(--color-primary)" />
                                <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
                            </radialGradient>
                        </defs>
                    </svg>
                </div>
            </div>
        </section>
    );
}
