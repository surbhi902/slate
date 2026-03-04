import { SignInButton } from '@/components/sign-in-button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-background pt-24 pb-32 lg:pt-36 lg:pb-40">
            {/* Background decorations */}
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
            <div className="absolute top-0 right-0 -z-10 h-[50rem] w-[50rem] translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl rounded-full"></div>
            <div className="absolute bottom-0 left-0 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 translate-y-1/2 rounded-full bg-primary/5 blur-3xl rounded-full"></div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                <div className="text-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 animate-pulse">
                        <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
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
                        <a href="#features" className="inline-flex h-11 items-center justify-center rounded-md border border-input bg-background w-full sm:w-auto px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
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

            {/* 3D Floating Elements */}
            <div className="absolute top-[20%] left-[5%] md:left-[10%] -z-10 animate-in fade-in slide-in-from-left-12 duration-1000 delay-500 fill-mode-both hidden md:block" style={{ animation: "float 6s ease-in-out infinite" }}>
                <div className="relative h-24 w-24 sm:h-32 sm:w-32 rounded-3xl bg-gradient-to-br from-primary/40 to-purple-600/40 backdrop-blur-3xl border border-white/20 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] rotate-12 flex items-center justify-center -skew-x-12">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-white/10 rounded-3xl z-10"></div>
                    <CheckCircle2 className="h-10 w-10 text-primary opacity-80 shadow-black" />
                </div>
            </div>
            <div className="absolute top-[30%] right-[5%] md:right-[15%] -z-10 animate-in fade-in slide-in-from-right-12 duration-1000 delay-700 fill-mode-both hidden md:block" style={{ animation: "float 7s ease-in-out infinite reverse" }}>
                <div className="relative h-20 w-20 sm:h-28 sm:w-28 rounded-full bg-gradient-to-bl from-purple-500/30 to-pink-500/30 backdrop-blur-2xl border border-white/20 shadow-[0_30px_50px_-15px_rgba(0,0,0,0.4)] -rotate-12 flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-full z-10"></div>
                    <div className="w-8 h-8 rounded bg-background/80 shadow-inner"></div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                    @keyframes float {
                        0% { transform: translateY(0px) rotate(0deg); }
                        50% { transform: translateY(-20px) rotate(5deg); }
                        100% { transform: translateY(0px) rotate(0deg); }
                    }
                `}} />

            {/* App Preview Mockup */}
            <div className="mt-20 relative mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300 fill-mode-both perspective-[2000px]">
                <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-tr from-primary/40 to-purple-600/40 opacity-30 blur-2xl"></div>
                <div className="relative rounded-2xl border border-primary/20 bg-card text-card-foreground shadow-2xl p-2 sm:p-4 overflow-hidden transform-gpu rotate-x-[2deg] scale-[1.02] hover:rotate-x-0 hover:scale-100 transition-all duration-700 ease-out">
                    <div className="rounded-xl border bg-background overflow-hidden relative">
                        {/* Glassmorphism Top Bar Highlight */}
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent z-20"></div>

                        {/* Faux Window Controls */}
                        <div className="flex items-center gap-2 bg-muted/30 px-4 py-3 border-b border-border/50 backdrop-blur-sm relative z-10">
                            <div className="h-3 w-3 rounded-full bg-red-500/80 shadow-sm border border-red-600/20"></div>
                            <div className="h-3 w-3 rounded-full bg-yellow-500/80 shadow-sm border border-yellow-600/20"></div>
                            <div className="h-3 w-3 rounded-full bg-green-500/80 shadow-sm border border-green-600/20"></div>
                            <div className="ml-4 flex-1 flex justify-center pr-8">
                                <div className="flex items-center gap-2 bg-background/80 border text-muted-foreground px-3 py-1 rounded-md text-xs font-medium shadow-sm w-full max-w-sm justify-center">
                                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    slate-sk.vercel.app
                                </div>
                            </div>
                        </div>
                        {/* Faux App Content (Modernized Dashboard Preview) */}
                        <div className="flex h-[300px] sm:h-[500px] w-full bg-slate-50 dark:bg-slate-950/50">
                            {/* Sidebar mock */}
                            <div className="hidden sm:flex flex-col w-56 border-r border-border/50 bg-background/50 p-4 gap-6 backdrop-blur-sm">
                                <div className="flex items-center gap-2 mb-4 px-2">
                                    <div className="h-6 w-6 rounded bg-primary"></div>
                                    <div className="h-4 w-20 bg-foreground/90 rounded"></div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-8 bg-primary/10 border border-primary/20 rounded-md w-full flex items-center px-3 gap-2">
                                        <div className="h-4 w-4 rounded bg-primary/40"></div>
                                        <div className="h-3 w-16 bg-primary/60 rounded"></div>
                                    </div>
                                    <div className="h-8 hover:bg-muted/50 rounded-md w-full flex items-center px-3 gap-2 transition-colors">
                                        <div className="h-4 w-4 rounded bg-muted-foreground/30"></div>
                                        <div className="h-3 w-20 bg-muted-foreground/40 rounded"></div>
                                    </div>
                                    <div className="h-8 hover:bg-muted/50 rounded-md w-full flex items-center px-3 gap-2 transition-colors">
                                        <div className="h-4 w-4 rounded bg-muted-foreground/30"></div>
                                        <div className="h-3 w-14 bg-muted-foreground/40 rounded"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content mock */}
                            <div className="flex-1 p-6 sm:p-8 space-y-8 overflow-hidden bg-gradient-to-br from-background via-background/95 to-muted/20">
                                {/* Header */}
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="h-8 bg-foreground/90 rounded-md w-40 mb-2"></div>
                                        <div className="h-4 bg-muted-foreground/50 rounded w-24"></div>
                                    </div>
                                    <div className="h-10 w-28 bg-primary rounded-md shadow-sm border border-primary/20"></div>
                                </div>

                                {/* Board columns */}
                                <div className="flex gap-4 sm:gap-6 h-full">
                                    {/* Column 1 */}
                                    <div className="flex-1 w-full bg-muted/30 border border-border/50 rounded-xl p-4 flex flex-col gap-4 backdrop-blur-sm">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-20"></div>
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full"></div>
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between relative overflow-hidden group">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/60 rounded-l-xl"></div>
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-3/4"></div>
                                                <div className="h-3 bg-muted-foreground/60 rounded w-full"></div>
                                            </div>
                                            <div className="flex justify-between items-center mt-4">
                                                <div className="flex gap-1">
                                                    <div className="h-6 w-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                                                        <div className="h-3 w-3 rounded-full bg-primary"></div>
                                                    </div>
                                                </div>
                                                <div className="h-4 w-12 bg-muted rounded-full"></div>
                                            </div>
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm p-4 flex flex-col justify-between opacity-80">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-500/60 rounded-l-xl"></div>
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-2/3"></div>
                                                <div className="h-3 bg-muted-foreground/60 rounded w-5/6"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2 (hidden on smallest screens) */}
                                    <div className="hidden sm:flex flex-1 bg-muted/30 border border-border/50 rounded-xl p-4 flex-col gap-4 backdrop-blur-sm">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-24"></div>
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full"></div>
                                        </div>
                                        <div className="h-28 bg-card border border-border/80 rounded-xl shadow-sm p-4 flex flex-col justify-between">
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500/60 rounded-l-xl"></div>
                                            <div className="space-y-2">
                                                <div className="h-5 bg-foreground/90 rounded w-full"></div>
                                                <div className="h-3 bg-muted-foreground/60 rounded w-4/5"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 3 (hidden on small screens) */}
                                    <div className="hidden md:flex flex-1 bg-muted/30 border border-border/50 rounded-xl p-4 flex-col gap-4 backdrop-blur-sm opacity-50">
                                        <div className="flex items-center justify-between">
                                            <div className="h-5 bg-foreground/80 rounded w-16"></div>
                                            <div className="h-5 w-5 bg-muted-foreground/20 rounded-full"></div>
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
