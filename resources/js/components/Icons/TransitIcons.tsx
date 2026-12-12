import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
    className?: string;
    size?: number;
}

/**
 * Authentic Aerodynamic High-Speed Bullet Train Icon for KCIC Whoosh.
 * Replaces generic AI lightning bolts with crafted high-speed transit identity.
 */
export function WhooshIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            {/* Aerodynamic bullet train nose and fuselage */}
            <path d="M4 15V8.5C4 6.57 5.57 5 7.5 5h7c2.76 0 5.4 1.34 7.02 3.58L23 10.5v4.5a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1v-1z" fill="currentColor" fillOpacity="0.12" />
            <path d="M4 14.5h18.5" />
            {/* Cockpit panoramic windshield */}
            <path d="M14 8h3.8c1.3 0 2.5.6 3.2 1.6L22 11h-8V8z" fill="currentColor" fillOpacity="0.25" />
            {/* Twin aerodynamic passenger windows */}
            <rect x="7" y="8" width="4.5" height="3" rx="0.75" fill="currentColor" fillOpacity="0.2" />
            {/* Speed line accents */}
            <path d="M1.5 12h2" />
            <path d="M1 15h2.5" />
            {/* Wheels / Magnetic bogie tracks */}
            <circle cx="7.5" cy="17.5" r="1.5" />
            <circle cx="17.5" cy="17.5" r="1.5" />
            <path d="M6 19h14" />
        </svg>
    );
}

/**
 * Authentic Commercial Passenger Jetliner Icon for Flight tickets.
 */
export function FlightIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path
                d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 20.5 3c-1-1-3-.5-4.5 1L12.5 7.5 4.3 5.7c-.7-.2-1.4.1-1.8.7l-.4.6c-.4.6-.2 1.4.3 1.8L8 13.5l-3 3-2.5-.5c-.4-.1-.8.1-1 .4l-.3.4c-.3.4-.2.9.2 1.2l3 2.2 2.2 3c.3.4.8.5 1.2.2l.4-.3c.3-.2.5-.6.4-1l-.5-2.5 3-3 4.7 5.6c.4.5 1.2.7 1.8.3l.6-.4c.6-.4.9-1.1.7-1.8z"
                fill="currentColor"
                fillOpacity="0.12"
            />
        </svg>
    );
}

/**
 * Authentic Locomotive / Intercity Railway Icon for KAI Trains.
 */
export function TrainIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect x="4" y="3" width="16" height="15" rx="3" fill="currentColor" fillOpacity="0.12" />
            <path d="M4 11h16" />
            <path d="M12 3v8" />
            <circle cx="8" cy="14.5" r="1" fill="currentColor" />
            <circle cx="16" cy="14.5" r="1" fill="currentColor" />
            <path d="m8 18-2.5 3" />
            <path d="m16 18 2.5 3" />
            <path d="M3 21h18" />
        </svg>
    );
}

/**
 * Authentic Modern Hotel Architecture Icon for Loka Stay.
 */
export function HotelIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M10 22V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v19" fill="currentColor" fillOpacity="0.12" />
            <path d="M3 22V9a1 1 0 0 1 1-1h6v14" />
            <path d="M14 6h3" />
            <path d="M14 10h3" />
            <path d="M14 14h3" />
            <path d="M14 18h3" />
            <path d="M6 12h2" />
            <path d="M6 16h2" />
            <path d="M2 22h20" />
        </svg>
    );
}

/**
 * Intercity Executive Coach Bus Icon for Tiket Bus & Travel.
 */
export function BusIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect x="4" y="3" width="16" height="15" rx="3" fill="currentColor" fillOpacity="0.12" />
            <path d="M4 11h16" />
            <path d="M9 11V3" />
            <circle cx="7.5" cy="14.5" r="1" fill="currentColor" />
            <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
            <path d="M6 18v2.5" />
            <path d="M18 18v2.5" />
            <path d="M2.5 8v3" />
            <path d="M21.5 8v3" />
        </svg>
    );
}

/**
 * Airport Shuttle / Transfer Van Icon for Antar Jemput Bandara.
 */
export function ShuttleIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M3 14V8a2 2 0 0 1 2-2h10.5c1.2 0 2.3.6 2.9 1.6l2.2 3.4c.3.5.4 1 .4 1.6V14a2 2 0 0 1-2 2h-1.5" fill="currentColor" fillOpacity="0.12" />
            <path d="M3 16h2.5" />
            <path d="M9.5 16h5" />
            <path d="M5 10.5h15" />
            <path d="M11 6v4.5" />
            <circle cx="7.5" cy="16.5" r="2" />
            <circle cx="16.5" cy="16.5" r="2" />
            <path d="m14 2.5 2 2 2-2" />
        </svg>
    );
}

/**
 * Rental Car / Sedan Icon for Rental Mobil.
 */
export function CarIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M5 11l1.8-4.5A2 2 0 0 1 8.7 5.3h6.6a2 2 0 0 1 1.9 1.2L19 11" fill="currentColor" fillOpacity="0.12" />
            <rect x="3" y="11" width="18" height="6" rx="2" fill="currentColor" fillOpacity="0.12" />
            <circle cx="7" cy="17.5" r="1.75" />
            <circle cx="17" cy="17.5" r="1.75" />
            <path d="M5.5 14h2" />
            <path d="M16.5 14h2" />
        </svg>
    );
}
