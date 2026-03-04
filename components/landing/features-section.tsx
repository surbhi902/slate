import { Layers, Zap, Shield, Smartphone, ArrowRightLeft, Users } from 'lucide-react';

const features = [
    {
        name: 'Real-time Sync',
        description: 'Changes sync instantly across all your devices. Never lose track of a task again.',
        icon: ArrowRightLeft,
    },
    {
        name: 'Intuitive Boards',
        description: 'Organize your tasks flexibly with beautiful drag-and-drop boards built for speed.',
        icon: Layers,
    },
    {
        name: 'Lightning Fast',
        description: 'Built on modern web technologies ensuring zero lag between your thoughts and actions.',
        icon: Zap,
    },
    {
        name: 'Secure by Design',
        description: 'Your data is encrypted and secure. We value your privacy as much as you do.',
        icon: Shield,
    },
    {
        name: 'Mobile Ready',
        description: 'A responsive design that feels like a native app on your phone or tablet.',
        icon: Smartphone,
    },
    {
        name: 'Collaboration Ready',
        description: 'Upcoming features to share boards and assign tasks seamlessly to your team.',
        icon: Users,
    },
];

export function FeaturesSection() {
    return (
        <section id="features" className="py-24 sm:py-32 bg-slate-50 dark:bg-slate-900/50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
                        Everything you need. <br />Nothing you don't.
                    </h2>
                    <p className="mt-6 text-lg leading-8 text-muted-foreground">
                        Slate is meticulously crafted to stay out of your way while providing the power you need to manage complex projects.
                    </p>
                </div>
                <div className="mx-auto mt-16 max-w-7xl sm:mt-20 lg:mt-24">
                    <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16">
                        {features.map((feature) => (
                            <div key={feature.name} className="relative group rounded-2xl border p-8 bg-background hover:shadow-lg hover:border-primary/50 transition-all duration-300">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                        <feature.icon className="h-6 w-6" aria-hidden="true" />
                                    </div>
                                    <dt className="text-xl font-semibold leading-7 text-foreground">
                                        {feature.name}
                                    </dt>
                                </div>
                                <dd className="mt-2 text-base leading-7 text-muted-foreground">
                                    {feature.description}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
