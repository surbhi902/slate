import { SignInButton } from '@/components/sign-in-button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ParticleBackground } from '@/components/landing/particle-background';

export function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-background pt-24 pb-32 lg:pt-36 lg:pb-40">
            {/* Subtle base radial gradient */}
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />

            {/* Animated particle canvas */}
            <ParticleBackground />

            {/* Hero content — sits above particles */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative" style={{ zIndex: 2 }}>
                <div className="text-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8">
                        <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
                        Slate is now in public beta
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-7xl mb-6 text-foreground">
                        Master Your Tasks, <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
                            Beautifully
                        </span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-lg tracking-tight text-muted-foreground sm:text-xl mb-10">
                        The intuitive, fast, and secure task manager designed to help you and your team achieve more without the clutter.
                    </p>

                    <div className="mx-auto max-w-md space-y-4 sm:space-y-0 sm:flex sm:justify-center sm:gap-4 items-center">
                        <div className="shadow-2xl shadow-primary/20 rounded-lg w-full sm:w-auto">
                            <SignInButton />
                        </div>
                        <a href="#features" className="inline-flex h-11 items-center justify-center rounded-md border border-input bg-background w-full sm:w-auto px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                            Learn more
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                    </div>

                    <div className="mt-12 flex items-center justify-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                            <span>Free forever</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                            <span>No credit card required</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* App preview mockup */}
            <div className="mt-20 relative mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300 fill-mode-both" style={{ zIndex: 2 }}>
                <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-tr from-primary/40 to-purple-600/40 opacity-30 blur-2xl" />
                <div className="relative rounded-2xl border border-primary/20 bg-card text-card-foreground shadow-2xl p-2 sm:p-4 overflow-hidden hover:scale-[0.99] transition-all duration-700 ease-out">
                    <div className="rounded-xl border bg-background overflow-hidden relative">
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent z-20" />

                        {/* Faux window controls */}
                        <div className="flex items-center gap-2 bg-muted/30 px-4 py-3 border-b border-border/50 backdrop-blur-sm">
                            <div className="h-3 w-3 rounded-full bg-red-500/80 border border-red-600/20" />
                            <div className="h-3 w-3 rounded-full bg-yellow-500/80 border border-yellow-600/20" />
                            <div className="h-3 w-3 rounded-full bg-green-500/80 border border-green-600/20" />
                            <div className="ml-4 flex-1 flex justify-center pr-8">
                                <div className="flex items-center gap-2 bg-background/80 border text-muted-foreground px-3 py-1 rounded-md text-xs font-medium shadow-sm w-full max-w-sm justify-center">
                                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    slate-sk.vercel.app
                                </div>
                            </div>
                        </div>

                        {/* Faux dashboard */}
                        <div className="flex h-[300px] sm:h-[500px] w-full bg-slate-50 dark:bg-slate-950/50">
                            {/* Sidebar */}
                            <div className="hidden sm:flex flex-col w-56 border-r border-border/50 bg-background/50 p-4 gap-6 backdrop-blur-sm">
                                <div className="flex items-center gap-2 mb-4 px-2">
                                    <div className="h-6 w-6 rounded bg-primary" />
                                    <div className="h-4 w-20 bg-foreground/90 rounded" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-8 bg-primary/10 border border-primary/20 rounded-md w-full flex items-center px-3 gap-2">
                                        <div className="h-4 w-4 rounded bg-primary/40" />
                                        <div className="h-3 w-16 bg-primary/60 rounded" />
                                    </div>
                                    <div className="h-8 rounded-md w-full flex items-center px-3 gap-2">
                                        <div className="h-4 w-4 rounded bg-muted-foreground/30" />
                                        <div className="h-3 w-20 bg-muted-foreground/40 rounded" />
                                    </div>
                                </div>
                            </div>

                            {/* Board */}
                            <div className="flex-1 p-6 sm:p-8 space-y-8 overflow-hidden bg-gradient-to-br from-background via-background/95 to-muted/20">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="h-8 bg-foreground/90 rounded-md w-40 mb-2" />
                                        <div className="h-4 bg-muted-foreground/50 rounded w-24" />
                                    </div>
                                    <div className="h-10 w-28 bg-primary rounded-md shadow-sm border border-primary/20" />
                                </div>

                                <div className="flex gap-4 sm:gap-6 h-full">
                                    {/* Column 1 */}
                                    <div className="flex-1 bg-muted/30 border border-border/50 rounded-xl p-4 flex flex-col gap-4">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-20" />
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full" />
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm p-4 flex flex-col justify-between relative overflow-hidden">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/60 rounded-l-xl" />
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-3/4" />
                                                <div className="h-3 bg-muted-foreground/60 rounded w-full" />
                                            </div>
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm p-4 flex flex-col justify-between relative overflow-hidden opacity-80">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-500/60 rounded-l-xl" />
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-2/3" />
                                                <div className="h-3 bg-muted-foreground/60 rounded w-5/6" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="hidden sm:flex flex-1 bg-muted/30 border border-border/50 rounded-xl p-4 flex-col gap-4">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-24" />
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full" />
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm p-4 flex flex-col justify-between relative overflow-hidden">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500/60 rounded-l-xl" />
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-full" />
                                                <div className="h-3 bg-muted-foreground/60 rounded w-4/5" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="hidden md:flex flex-1 bg-muted/30 border border-border/50 rounded-xl p-4 flex-col gap-4 opacity-50">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-16" />
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
