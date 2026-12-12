import { SVGAttributes } from 'react';

export default function ApplicationLogo(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 256 256"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Loka Logo"
        >
            {/* Departure Pillar in Traveloka Blue */}
            <path
                fill="#0194F3"
                d="M 76 36 A 28 28 0 0 1 104 64 L 104 150 L 48 206 L 48 64 A 28 28 0 0 1 76 36 Z"
            />
            {/* Forward Takeoff Wing in Action Orange */}
            <path
                fill="#FF5E1F"
                d="M 118 162 L 186 162 A 28 28 0 0 1 214 190 A 28 28 0 0 1 186 218 L 62 218 Z"
            />
        </svg>
    );
}
