'use client';

import React, { useTransition } from 'react';
import { useRouter } from 'next/navigation'; 

const styles: { [key: string]: React.CSSProperties } = {
    button: {
        padding: '10px 15px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.2s',
        minWidth: '100px',
        opacity: 1
    },
    disabled: {
        opacity: 0.6,
        cursor: 'not-allowed'
    }
};

export default function LogoutButton() {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleLogout = async () => {
        console.log("Logging out...");
        startTransition(async () => {
            try {
                const response = await fetch('/api/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    cache: 'no-store',
                });

                if (response.ok) {
                    router.push('/login');
                } else {
                    console.error("Logout failed on server.");
                }
            } catch (error) {
                console.error("Network error during logout:", error);
            }
        });
    };

    return (
        <button
            onClick={handleLogout}
            disabled={isPending}
            style={{
                ...styles.button,
                ...(isPending ? styles.disabled : {})
            }}
        >
            {isPending ? 'Logging Out...' : 'Log Out 🔒'}
        </button>
    );
}