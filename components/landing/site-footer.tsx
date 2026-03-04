import Link from 'next/link';

export function SiteFooter() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t bg-background">
            <div className="container mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-8">
                {/* Developer section */}
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/20">
                            <span className="text-sm font-bold text-primary">SK</span>
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-semibold text-foreground">Surabhi Kumari</p>
                            <p className="text-xs text-muted-foreground">Senior Software Engineer</p>
                        </div>
                    </div>
                    <p className="max-w-sm text-xs text-muted-foreground leading-relaxed">
                        Architecting distributed systems &amp; AI-driven solutions at scale.
                        Building scalable products that ship faster and smarter.
                    </p>
                    <Link
                        href="https://surabhi-portfolio-one.vercel.app/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-primary hover:underline underline-offset-4 transition-colors"
                    >
                        View Portfolio →
                    </Link>
                </div>

                {/* Divider */}
                <div className="mt-10 border-t border-border/50 pt-8">
                    <p className="text-center text-xs leading-5 text-muted-foreground">
                        &copy; {currentYear} Slate. Built by Surabhi Kumari.
                    </p>
                </div>
            </div>
        </footer>
    );
}
