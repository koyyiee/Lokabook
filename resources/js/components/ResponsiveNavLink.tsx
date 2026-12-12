import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active?: boolean }) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start rounded-lg px-3 py-2 ${
                active
                    ? 'bg-sky-50 text-[#0194F3] font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            } text-sm font-medium transition-colors ${className}`}
        >
            {children}
        </Link>
    );
}
