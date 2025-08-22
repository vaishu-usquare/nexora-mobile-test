'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { logout } from '@/features/auth/authSlice';
import { useRouter } from 'next/navigation';
import { clearAllAuthData, verifyStorageCleared } from '@/utils/storage';
import InviteLinksDropdown from './InviteLinksDropdown';
import WalletConnectButton from './WalletConnectButton';
import NotificationDrawer from './NotificationDrawer';
import { fetchNotifications } from '@/features/notifications/notificationSlice';
import { useAccount, useDisconnect } from 'wagmi';

const navLinks = [
    {
        label: 'Home',
        active: true,
        svg: (
            <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.8407 3.05497L4.33319 9.06747C3.48819 9.73914 3.94652 11.1583 3.13069 12.22L4.57152 20.8433C4.83152 22.3816 6.30485 23.6275 7.86485 23.6275H19.9982C21.5474 23.6275 23.0315 22.3708 23.2915 20.8433L24.7324 12.22C24.9057 11.1583 24.364 9.73914 23.5299 9.06747L16.0224 3.0658C14.8632 2.13414 12.989 2.13414 11.8407 3.05497Z" stroke="#315591" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.9316 19.5V16.25" stroke="#315591" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        label: 'Team',
        active: false,
        svg: (
            <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_36_29)">
                    <path d="M19.8417 7.75666C19.7767 7.74583 19.7009 7.74583 19.6359 7.75666C18.1409 7.70249 16.9492 6.47833 16.9492 4.96166C16.9492 3.41249 18.1951 2.16666 19.7442 2.16666C21.2934 2.16666 22.5392 3.42333 22.5392 4.96166C22.5284 6.47833 21.3367 7.70249 19.8417 7.75666Z" fill="white" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" fill="white" />
                    <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M6.80932 7.75663C6.87432 7.7458 6.95015 7.7458 7.01515 7.75663C8.51015 7.70246 9.70182 6.47829 9.70182 4.96163C9.70182 3.41246 8.45598 2.16663 6.90682 2.16663C5.35765 2.16663 4.11182 3.42329 4.11182 4.96163C4.12265 6.47829 5.31432 7.70246 6.80932 7.75663Z" fill="white" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" fill="white" />
                    <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.3417 15.8491C13.2767 15.8383 13.2009 15.8383 13.1359 15.8491C11.6409 15.7949 10.4492 14.5708 10.4492 13.0541C10.4492 11.5049 11.695 10.2591 13.2442 10.2591C14.7934 10.2591 16.0392 11.5158 16.0392 13.0541C16.0284 14.5708 14.8367 15.8058 13.3417 15.8491Z" fill="white" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.1896 19.2616C8.66207 20.2799 8.66207 21.9483 10.1896 22.9666C11.9229 24.1258 14.7612 24.1258 16.4946 22.9666C18.0221 21.9483 18.0221 20.2799 16.4946 19.2616C14.7721 18.1133 11.9229 18.1133 10.1896 19.2616Z" fill="white" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <defs>
                    <clipPath id="clip0_36_29">
                        <rect width="26" height="26" fill="white" transform="translate(0.341797)" />
                    </clipPath>
                </defs>
            </svg>
        ),
    },

    {
        label: 'Shield',
        active: false,
        svg: (
            <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_88_163)"><path d="M23.6527 12.9567C23.6527 18.2542 19.8068 23.2158 14.5527 24.6675C14.1952 24.765 13.8051 24.765 13.4476 24.6675C8.19348 23.2158 4.34766 18.2542 4.34766 12.9567V8.20081C4.34766 7.31248 5.01934 6.30498 5.85351 5.96915L11.8876 3.49918C13.2418 2.94668 14.7693 2.94668 16.1235 3.49918L22.1577 5.96915C22.981 6.30498 23.6635 7.31248 23.6635 8.20081L23.6527 12.9567Z" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></g>
                <defs><clipPath id="clip0_88_163"><rect width="26" height="26" fill="white" transform="translate(0.841797 0.910004)" /></clipPath></defs>
            </svg>
        ),
    },
    {
        label: 'Orders',
        active: false,
        svg: (
            <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_36_61)"><path d="M24.6753 6.86501V9.48668C24.6753 11.1983 23.592 12.2817 21.8803 12.2817H18.1753V4.70918C18.1753 3.50668 19.1611 2.53168 20.3636 2.53168C21.5445 2.54251 22.6278 3.01918 23.4078 3.79918C24.1878 4.59001 24.6753 5.67334 24.6753 6.86501Z" stroke="#315591" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.0083 7.94834V23.115C3.0083 24.0142 4.02663 24.5233 4.74163 23.9817L6.59413 22.595C7.02747 22.27 7.63413 22.3133 8.02413 22.7033L9.82247 24.5125C10.245 24.935 10.9383 24.935 11.3608 24.5125L13.1808 22.6925C13.56 22.3133 14.1666 22.27 14.5891 22.595L16.4416 23.9817C17.1566 24.5125 18.175 24.0033 18.175 23.115V4.69834C18.175 3.50668 19.15 2.53168 20.3416 2.53168H8.42497H7.34163C4.09163 2.53168 3.0083 4.47084 3.0083 6.86501V7.94834Z" stroke="#315591" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.5918 14.4592H13.8418" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.5918 10.1259H13.8418" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.33691 14.4484H7.34664" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.33691 10.115H7.34664" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <defs><clipPath id="clip0_36_61"><rect width="26" height="26" fill="white" transform="translate(0.841797 0.365021)" /></clipPath></defs>
            </svg>
        ),
    },
    {
        label: 'Plan',
        active: false,
        svg: (
            <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.09863 9.21387H24.7653" stroke="white" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.43164 17.8804H9.59831" stroke="white" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12.3066 17.8804H16.64" stroke="white" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.90863 3.79688H19.9445C23.8011 3.79688 24.7653 4.75021 24.7653 8.55271V17.4469C24.7653 21.2494 23.8011 22.2027 19.9553 22.2027H7.90863C4.0628 22.2135 3.09863 21.2602 3.09863 17.4577V8.55271C3.09863 4.75021 4.0628 3.79688 7.90863 3.79688Z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8.44 4H19.55C23.11 4 24 4.25897 24 5.29193V7.70805C24 8.741 23.11 8.99998 19.56 8.99998H8.44C4.89 9.00292 4 8.74394 4 7.71099V5.29193C4 4.25897 4.89 4 8.44 4Z" fill="white" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

        ),
    },
  
];

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isInviteLinksOpen, setIsInviteLinksOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const pathname = usePathname();
    const dropdownRef = useRef<HTMLDivElement>(null);
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { user } = useSelector((state: RootState) => state.auth);
    const { unreadCount } = useSelector((s: RootState) => s.notifications);

    // Wallet connection state (wagmi)
    const { isConnected } = useAccount();
    const { disconnect } = useDisconnect();

    // Set client-side flag after hydration
    useEffect(() => {
        setIsClient(true);
    }, []);

    // Auto open after login/signup once
    useEffect(() => {
        if (user) {
            const key = 'notificationsSeenOnce';
            if (!localStorage.getItem(key)) {
                setNotifOpen(true);
                dispatch(fetchNotifications());
                localStorage.setItem(key, 'true');
            }
        }
    }, [user, dispatch]);

    // Function to generate user initials from name
    const getUserInitials = () => {
        // During SSR or when user is not available, return consistent fallback
        if (!isClient || !user) return 'U';

        // Try to get initials from firstName and lastName first
        if (user.firstName && user.lastName) {
            const firstInitial = user.firstName.charAt(0).toUpperCase();
            const lastInitial = user.lastName.charAt(0).toUpperCase();
            return `${firstInitial}${lastInitial}`;
        }

        // Fallback to username
        if (user.username) {
            const username = user.username.trim();
            if (username.length >= 2) {
                return username.substring(0, 2).toUpperCase();
            }
            return username.charAt(0).toUpperCase();
        }

        // Fallback to name if available
        if (user.name) {
            const name = user.name.trim();
            if (name.length >= 2) {
                return name.substring(0, 2).toUpperCase();
            }
            return name.charAt(0).toUpperCase();
        }

        // Final fallback
        return 'U';
    };

    // Debug logging
    useEffect(() => {
        // console.log('Header - User data:', user);
        if (user) {
            // console.log('Header - Username:', user.username);
            // console.log('Header - Name:', user.name);
            // console.log('Header - User ID:', user.id);
            // console.log('Header - Unique User ID:', user.uniqueUserId);
            // console.log('Header - _id:', user._id);
            // console.log('Header - user_id:', user.user_id);
        }

        // Check localStorage
        const storedUser = localStorage.getItem('user');
        // console.log('Header - Stored user in localStorage:', storedUser);
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                // console.log('Header - Parsed localStorage user:', parsedUser);
            } catch (error) {
                // console.error('Header - Error parsing localStorage user:', error);
            }
        }
    }, [user]);

    const handleLogout = async () => {
        console.log('Header - Logout initiated');

        try {
            // If wallet is connected, disconnect it first
            if (isConnected) {
                // console.log('Header - Wallet is connected, disconnecting wallet first');
                try {
                    disconnect();
                } catch (e) {
                    // console.warn('Header - Wallet disconnect failed (continuing logout):', e);
                }
            }

            // Clear all auth data as a backup
            clearAllAuthData();

            await dispatch(logout());
            setIsDropdownOpen(false);

            // Verify localStorage is cleared
            const isCleared = verifyStorageCleared();
            if (!isCleared) {
                // console.warn('Header - Some authentication data still exists after logout');
            }

            router.push('/signin');
        } catch (err) {
            // console.error('Header - Logout error:', err);
            // Navigate to signin even if something went wrong to avoid stuck session
            router.push('/signin');
        }
    };

    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setIsScrolled(window.scrollY > 0);
        };
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);
    // Remove full-screen loading blocker; just proceed rendering header
    // if (isClient && !user) { ... } // removed

    return (

        <header className={`py-2 sticky top-0 z-50 transition-all mobile_header duration-300 ${isScrolled ? 'backdrop-blur-[40px] bg-white/10' : ''}`}>
            <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
            {notifOpen && (
                <div
                    onClick={() => setNotifOpen(false)}
                    className="fixed inset-0 z-[55] bg-white/10 backdrop-blur-sm transition-opacity animate-fadeIn"
                    aria-hidden="true"
                />
            )}
            <div className="container mx-auto flex items-center justify-between">
                <Link href="/home" className="flex items-center cursor-pointer">
                    <Image src="/images/logo.png" alt="Logo" width={120} height={40} />
                </Link>

                {/* Desktop Navigation - pixel perfect */}
                <nav className="hidden md:flex items-center gap-12">
                    {navLinks.map(({ label, svg }, idx) => {
                        const href = ["/home", "/team", "/shield", "/orders", "/plan", "/setting"][idx];
                        const isActive = pathname === href;
                        // Render SVG with correct props based on active state
                        const getNavSvg = () => {
                            switch (label) {
                                case "Home":
                                    return (
                                        <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M11.8407 3.05497L4.33319 9.06747C3.48819 9.73914 3.94652 11.1583 3.13069 12.22L4.57152 20.8433C4.83152 22.3816 6.30485 23.6275 7.86485 23.6275H19.9982C21.5474 23.6275 23.0315 22.3708 23.2915 20.8433L24.7324 12.22C24.9057 11.1583 24.364 9.73914 23.5299 9.06747L16.0224 3.0658C14.8632 2.13414 12.989 2.13414 11.8407 3.05497Z" stroke={isActive ? "white" : "#315591"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M13.9316 19.5V16.25" stroke={isActive ? "white" : "#315591"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    );
                                case "Team":
                                    return (
                                        <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clipPath="url(#clip0_36_29)">
                                                <path d="M19.8417 7.75666C19.7767 7.74583 19.7009 7.74583 19.6359 7.75666C18.1409 7.70249 16.9492 6.47833 16.9492 4.96166C16.9492 3.41249 18.1951 2.16666 19.7442 2.16666C21.2934 2.16666 22.5392 3.42333 22.5392 4.96166C22.5284 6.47833 21.3367 7.70249 19.8417 7.75666Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" fill={isActive ? "white" : "none"} />
                                                <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M6.80932 7.75663C6.87432 7.7458 6.95015 7.7458 7.01515 7.75663C8.51015 7.70246 9.70182 6.47829 9.70182 4.96163C9.70182 3.41246 8.45598 2.16663 6.90682 2.16663C5.35765 2.16663 4.11182 3.42329 4.11182 4.96163C4.12265 6.47829 5.31432 7.70246 6.80932 7.75663Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" fill={isActive ? "white" : "none"} />
                                                <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M13.3417 15.8491C13.2767 15.8383 13.2009 15.8383 13.1359 15.8491C11.6409 15.7949 10.4492 14.5708 10.4492 13.0541C10.4492 11.5049 11.695 10.2591 13.2442 10.2591C14.7934 10.2591 16.0392 11.5158 16.0392 13.0541C16.0284 14.5708 14.8367 15.8058 13.3417 15.8491Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10.1896 19.2616C8.66207 20.2799 8.66207 21.9483 10.1896 22.9666C11.9229 24.1258 14.7612 24.1258 16.4946 22.9666C18.0221 21.9483 18.0221 20.2799 16.4946 19.2616C14.7721 18.1133 11.9229 18.1133 10.1896 19.2616Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            </g>
                                            <defs>
                                                <clipPath id="clip0_36_29">
                                                    <rect width="26" height="26" fill="white" transform="translate(0.341797)" />
                                                </clipPath>
                                            </defs>
                                        </svg>
                                    );
                                case "Team":
                                    return (
                                        <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clipPath="url(#clip0_36_29)">
                                                <path d="M19.8417 7.75666C19.7767 7.74583 19.7009 7.74583 19.6359 7.75666C18.1409 7.70249 16.9492 6.47833 16.9492 4.96166C16.9492 3.41249 18.1951 2.16666 19.7442 2.16666C21.2934 2.16666 22.5392 3.42333 22.5392 4.96166C22.5284 6.47833 21.3367 7.70249 19.8417 7.75666Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" fill={isActive ? "white" : "none"} />
                                                <path d="M18.7259 15.6433C20.21 15.8925 21.8459 15.6325 22.9942 14.8633C24.5217 13.845 24.5217 12.1767 22.9942 11.1583C21.835 10.3892 20.1775 10.1292 18.6934 10.3892" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M6.80932 7.75663C6.87432 7.7458 6.95015 7.7458 7.01515 7.75663C8.51015 7.70246 9.70182 6.47829 9.70182 4.96163C9.70182 3.41246 8.45598 2.16663 6.90682 2.16663C5.35765 2.16663 4.11182 3.42329 4.11182 4.96163C4.12265 6.47829 5.31432 7.70246 6.80932 7.75663Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" fill={isActive ? "white" : "none"} />
                                                <path d="M7.92519 15.6433C6.44102 15.8925 4.80519 15.6325 3.65686 14.8633C2.12936 13.845 2.12936 12.1767 3.65686 11.1583C4.81602 10.3892 6.47352 10.1292 7.95769 10.3892" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M13.3417 15.8491C13.2767 15.8383 13.2009 15.8383 13.1359 15.8491C11.6409 15.7949 10.4492 14.5708 10.4492 13.0541C10.4492 11.5049 11.695 10.2591 13.2442 10.2591C14.7934 10.2591 16.0392 11.5158 16.0392 13.0541C16.0284 14.5708 14.8367 15.8058 13.3417 15.8491Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10.1896 19.2616C8.66207 20.2799 8.66207 21.9483 10.1896 22.9666C11.9229 24.1258 14.7612 24.1258 16.4946 22.9666C18.0221 21.9483 18.0221 20.2799 16.4946 19.2616C14.7721 18.1133 11.9229 18.1133 10.1896 19.2616Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            </g>
                                            <defs>
                                                <clipPath id="clip0_36_29">
                                                    <rect width="26" height="26" fill="white" transform="translate(0.341797)" />
                                                </clipPath>
                                            </defs>
                                        </svg>
                                    );
                                case "Shield":
                                    return (
                                        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clipPath="url(#clip0_88_163)"><path d="M23.6527 12.9567C23.6527 18.2542 19.8068 23.2158 14.5527 24.6675C14.1952 24.765 13.8051 24.765 13.4476 24.6675C8.19348 23.2158 4.34766 18.2542 4.34766 12.9567V8.20081C4.34766 7.31248 5.01934 6.30498 5.85351 5.96915L11.8876 3.49918C13.2418 2.94668 14.7693 2.94668 16.1235 3.49918L22.1577 5.96915C22.981 6.30498 23.6635 7.31248 23.6635 8.20081L23.6527 12.9567Z" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></g>
                                            <defs><clipPath id="clip0_88_163"><rect width="26" height="26" fill="white" transform="translate(0.841797 0.910004)" /></clipPath></defs>
                                        </svg>
                                    );
                                case "Orders":
                                    return (
                                        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clipPath="url(#clip0_36_61)"><path d="M24.6753 6.86501V9.48668C24.6753 11.1983 23.592 12.2817 21.8803 12.2817H18.1753V4.70918C18.1753 3.50668 19.1611 2.53168 20.3636 2.53168C21.5445 2.54251 22.6278 3.01918 23.4078 3.79918C24.1878 4.59001 24.6753 5.67334 24.6753 6.86501Z" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M3.0083 7.94834V23.115C3.0083 24.0142 4.02663 24.5233 4.74163 23.9817L6.59413 22.595C7.02747 22.27 7.63413 22.3133 8.02413 22.7033L9.82247 24.5125C10.245 24.935 10.9383 24.935 11.3608 24.5125L13.1808 22.6925C13.56 22.3133 14.1666 22.27 14.5891 22.595L16.4416 23.9817C17.1566 24.5125 18.175 24.0033 18.175 23.115V4.69834C18.175 3.50668 19.15 2.53168 20.3416 2.53168H8.42497H7.34163C4.09163 2.53168 3.0083 4.47084 3.0083 6.86501V7.94834Z" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10.5918 14.4592H13.8418" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10.5918 10.1259H13.8418" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M7.33691 14.4484H7.34664" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M7.33691 10.115H7.34664" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            </g>
                                            <defs><clipPath id="clip0_36_61"><rect width="26" height="26" fill="white" transform="translate(0.841797 0.365021)" /></clipPath></defs>
                                        </svg>
                                    );
                                case "Plan":
                                    return (
                                        <svg width="27" height="26" viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M3.09863 9.21387H24.7653" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M7.43164 17.8804H9.59831" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M12.3066 17.8804H16.64" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M7.90863 3.79688H19.9445C23.8011 3.79688 24.7653 4.75021 24.7653 8.55271V17.4469C24.7653 21.2494 23.8011 22.2027 19.9553 22.2027H7.90863C4.0628 22.2135 3.09863 21.2602 3.09863 17.4577V8.55271C3.09863 4.75021 4.0628 3.79688 7.90863 3.79688Z" stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M8.44 4H19.55C23.11 4 24 4.25897 24 5.29193V7.70805C24 8.741 23.11 8.99998 19.56 8.99998H8.44C4.89 9.00292 4 8.74394 4 7.71099V5.29193C4 4.25897 4.89 4 8.44 4Z" fill={isActive ? "white" : "none"} stroke={isActive ? "white" : "#315591"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    );
                           
                                default:
                                    return svg;
                            }
                        };
                        return (
                            <Link
                                href={href}
                                key={label}
                                className={
                                    isActive
                                        ? 'flex flex-col items-center justify-center font-medium text-white bg-[#315591] rounded-xl shadow-lg'
                                        : 'flex flex-col items-center justify-center font-medium text-blue-800 hover:text-blue-900'
                                }
                                style={
                                    isActive
                                        ? { minWidth: 78, minHeight: 82, padding: 0, boxShadow: '0 4px 10px #dbeaf7' }
                                        : { minWidth: 27, minHeight: 27, padding: 0 }
                                }
                                tabIndex={0}
                            >
                                <span className="flex items-center justify-center">{getNavSvg()}</span>
                                <span
                                    className={
                                        isActive
                                            ? 'mt-2 text-base font-medium'
                                            : 'mt-2 text-base font-medium'
                                    }
                                    style={isActive ? { color: '#fff' } : { color: '#315591' }}
                                >
                                    {label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Profile */}
                <div className='hidden md:flex items-center gap-8'>
                    <WalletConnectButton />
                    {/* Notification Bell */}
                    <button
                        onClick={() => {
                            if (!notifOpen) dispatch(fetchNotifications());
                            setNotifOpen(o => !o);
                        }}
                        className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"
                        aria-label="Notifications"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[#315591]"><path d="M12 3C8.68629 3 6 5.68629 6 9V12.5858L4.29289 14.2929C3.90237 14.6834 4.09763 15.3166 4.58579 15.4142L6 15.5858V16C6 18.2091 7.79086 20 10 20H14C16.2091 20 18 18.2091 18 16V15.5858L19.4142 15.4142C19.9024 15.3166 20.0976 14.6834 19.7071 14.2929L18 12.5858V9C18 5.68629 15.3137 3 12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded-full shadow">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </button>

                    <div className='flex items-center cursor-pointer relative' ref={dropdownRef} onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                        <div
                            className="w-12 h-12 rounded-full bg-[#315591] text-white flex items-center justify-center text-sm font-semibold"
                            
                        >
                            {getUserInitials()}
                        </div>
                        <span className="text-xl ">
                            <svg width="20" height="25" viewBox="0 0 20 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12.1578 6.91H14.8278C18.1378 6.91 19.4978 9.26 17.8378 12.13L16.4978 14.44L15.1578 16.75C13.4978 19.62 10.7878 19.62 9.12777 16.75L7.78777 14.44L6.44777 12.13C4.81777 9.26 6.16777 6.91 9.48777 6.91H12.1578Z" fill="#315591" stroke="white" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>

                        {/* User Dropdown Menu */}
                        {isDropdownOpen && (
                            <div className="absolute top-full right-0 mt-2 w-64 bg-gray-800/90 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-2xl z-50">
                                {/* User Info Section */}
                                <div className="p-4 border-b border-white/20">
                                    <Link href="/profile" className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#315591] text-white flex items-center justify-center text-sm font-semibold">
                                            {getUserInitials()}
                                        </div>
                                        <div>
                                            <div className="text-white font-medium text-base">
                                                {user?.username || user?.name || 'Unknown User'}
                                            </div>
                                            <div className="text-blue-300 text-sm">
                                                {user?.uniqueUserId || user?.id || user?._id || user?.user_id || 'No ID'}
                                            </div>
                                        </div>
                                    </Link>
                                </div>

                                {/* Menu Options */}
                                <div className="py-2">
                                    <div 
                                        className="px-4 py-3 flex items-center gap-3 text-blue-300 hover:bg-white/10 cursor-pointer transition-colors"
                                        onClick={() => {
                                            setIsInviteLinksOpen(true);
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        <svg width="19" height="18" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M13.1704 4.6275C14.6704 5.67 15.7054 7.3275 15.9154 9.24" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M3.06787 9.27751C3.26287 7.37251 4.28287 5.71501 5.76787 4.66501" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M6.59277 15.705C7.46277 16.1475 8.45277 16.395 9.49527 16.395C10.5003 16.395 11.4453 16.17 12.2928 15.7575" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M9.49516 5.77501C10.6467 5.77501 11.5802 4.84152 11.5802 3.69001C11.5802 2.5385 10.6467 1.60501 9.49516 1.60501C8.34364 1.60501 7.41016 2.5385 7.41016 3.69001C7.41016 4.84152 8.34364 5.77501 9.49516 5.77501Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M4.07279 14.94C5.22431 14.94 6.15779 14.0065 6.15779 12.855C6.15779 11.7035 5.22431 10.77 4.07279 10.77C2.92128 10.77 1.98779 11.7035 1.98779 12.855C1.98779 14.0065 2.92128 14.94 4.07279 14.94Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M14.8277 14.94C15.9792 14.94 16.9127 14.0065 16.9127 12.855C16.9127 11.7035 15.9792 10.77 14.8277 10.77C13.6762 10.77 12.7427 11.7035 12.7427 12.855C12.7427 14.0065 13.6762 14.94 14.8277 14.94Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>

                                        <span className="text-sm">Invite Links</span>
                                    </div>

                                    <Link href={'/accounting'} className="px-4 py-3 flex items-center gap-3 text-blue-300 hover:bg-white/10 cursor-pointer transition-colors">
                                        <svg width="19" height="18" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1.9502 16.5H16.9502" stroke="#6FA8C4" strokeWidth="1.3" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M7.7627 3V16.5H11.1377V3C11.1377 2.175 10.8002 1.5 9.7877 1.5H9.1127C8.1002 1.5 7.7627 2.175 7.7627 3Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M2.7002 7.5V16.5H5.7002V7.5C5.7002 6.675 5.4002 6 4.5002 6H3.9002C3.0002 6 2.7002 6.675 2.7002 7.5Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M13.2002 11.25V16.5H16.2002V11.25C16.2002 10.425 15.9002 9.75 15.0002 9.75H14.4002C13.5002 9.75 13.2002 10.425 13.2002 11.25Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>

                                        <span className="text-sm">Accounting</span>
                                    </Link>

                                    <Link href={'/setting'} className="px-4 py-3 flex items-center gap-3 text-blue-300 hover:bg-white/10 cursor-pointer transition-colors">
                                        <svg width="19" height="18" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M9.4502 11.25C10.6017 11.25 11.5352 10.3165 11.5352 9.165C11.5352 8.0135 10.6017 7.08 9.4502 7.08C8.2987 7.08 7.3652 8.0135 7.3652 9.165C7.3652 10.3165 8.2987 11.25 9.4502 11.25Z" stroke="#6FA8C4" strokeWidth="1.3" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.9502 9.84C2.2402 13.185 4.9502 15.96 8.2952 16.32C9.0752 16.425 9.8252 16.425 10.6052 16.32C13.9502 15.96 16.6602 13.185 16.9502 9.84C17.0552 9.06 17.0552 8.31 16.9502 7.53C16.6602 4.185 13.9502 1.41 10.6052 1.05C9.8252 0.945 9.0752 0.945 8.2952 1.05C4.9502 1.41 2.2402 4.185 1.9502 7.53C1.8452 8.31 1.8452 9.06 1.9502 9.84Z" stroke="#6FA8C4" strokeWidth="1.3" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M16.9502 7.53L15.7502 6.84C15.1802 6.48 14.4452 6.48 13.8752 6.84L13.0352 7.35C12.6602 7.575 12.3602 7.935 12.2252 8.37L12.0452 8.925C11.9702 9.15 11.9702 9.39 12.0452 9.615L12.2252 10.17C12.3602 10.605 12.6602 10.965 13.0352 11.19L13.8752 11.7C14.4452 12.06 15.1802 12.06 15.7502 11.7L16.9502 9.84" stroke="#6FA8C4" strokeWidth="1.3" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.9502 7.53L3.1502 6.84C3.7202 6.48 4.4552 6.48 5.0252 6.84L5.8652 7.35C6.2402 7.575 6.5402 7.935 6.6752 8.37L6.8552 8.925C6.9302 9.15 6.9302 9.39 6.8552 9.615L6.6752 10.17C6.5402 10.605 6.2402 10.965 5.8652 11.19L5.0252 11.7C4.4552 12.06 3.7202 12.06 3.1502 11.7L1.9502 9.84" stroke="#6FA8C4" strokeWidth="1.3" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>

                                        <span className="text-sm">Settings</span>
                                    </Link>

                                    {/* <div className="px-4 py-3 flex items-center gap-3 text-blue-300 hover:bg-white/10 cursor-pointer transition-colors">
                                        <svg width="19" height="18" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M9.4502 1.5C5.3252 1.5 1.9502 4.875 1.9502 9C1.9502 13.125 5.3252 16.5 9.4502 16.5C13.5752 16.5 16.9502 13.125 16.9502 9C16.9502 4.875 13.5752 1.5 9.4502 1.5Z" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M9.4502 12V8.25" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M9.4541 6H9.44737" stroke="#6FA8C4" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>

                                        <span className="text-sm">Help Desk</span>
                                    </div> */}
                                </div>

                                {/* Logout Section */}
                                <div className="border-t border-white/20">
                                    <div
                                        className="px-4 py-3 flex items-center gap-3 text-red-400 hover:bg-white/10 cursor-pointer transition-colors"
                                        onClick={handleLogout}
                                    >
                                        <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M7.125 6.21015C7.3575 3.51015 8.745 2.40765 11.7825 2.40765H11.88C15.2325 2.40765 16.575 3.75015 16.575 7.10265V11.9927C16.575 15.3452 15.2325 16.6877 11.88 16.6877H11.7825C8.7675 16.6877 7.38 15.6002 7.1325 12.9452" stroke="#FF4C4C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M1.9502 9.54016H11.6102" stroke="#FF4C4C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M9.9375 7.02766L12.45 9.54016L9.9375 12.0527" stroke="#FF4C4C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>

                                        <span className="text-sm font-medium">Logout</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Icon */}
                <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X className="text-blue-800" /> : <Menu className="text-blue-800" />}
                </button>
            </div>

            {/* Mobile Nav - with proper navigation links */}
            {isOpen && (
                <nav className="md:hidden flex flex-col mt-2 space-y-2 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg">
                    {/* Wallet Connect Button for Mobile */}
                    <div className="px-4 py-3 sm:p-2">
                        <WalletConnectButton />
                    </div>
                    
                    {/* Divider */}
                    <div className="border-t border-gray-200 my-2"></div>
                    
                    {/* Main navigation links */}
                    {navLinks.map(({ label, svg }, idx) => {
                        const href = ["/", "/team", "/shield", "/orders", "/plan", "/setting"][idx];
                        return (
                            <Link
                                href={href}
                                key={label}
                                className="flex items-center gap-3 text-blue-800 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors"
                                onClick={() => setIsOpen(false)}
                            >
                                {/* {svg} */}
                                <span className="font-medium">{label}</span>
                            </Link>
                        );
                    })}

                    {/* Additional links that are in desktop view */}
                    {/* <Link
                        href="/"
                        className="flex items-center gap-3 text-blue-800 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors"
                        onClick={() => setIsOpen(false)}
                    >
                        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8.85861 7.75669L18.0561 4.69085C22.1836 3.31502 24.4261 5.56835 23.0611 9.69585L19.9953 18.8934C17.9369 25.0792 14.5569 25.0792 12.4986 18.8934L11.5886 16.1634L8.85861 15.2534C2.67278 13.195 2.67278 9.82585 8.85861 7.75669Z" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M11.7944 15.6975L15.6728 11.8083" stroke="#315591" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="font-medium">Join</span>
                    </Link>

                    <Link
                        href="/"
                        className="flex items-center gap-3 text-blue-800 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors"
                        onClick={() => setIsOpen(false)}
                    >
                        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clipPath="url(#clip0_36_74)">
                                <path d="M13.9313 4.0625C10.3455 4.0625 7.43131 6.97667 7.43131 10.5625V13.6933C7.43131 14.3542 7.14964 15.3617 6.81381 15.925L5.56797 17.9942C4.79881 19.2725 5.32964 20.6917 6.73797 21.1683C11.4071 22.7283 16.4446 22.7283 21.1138 21.1683C22.4246 20.735 22.9988 19.1858 22.2838 17.9942L21.038 15.925C20.713 15.3617 20.4313 14.3542 20.4313 13.6933V10.5625C20.4313 6.9875 17.5063 4.0625 13.9313 4.0625Z" stroke="#315591" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M15.9356 4.37666C15.5997 4.27916 15.2531 4.20332 14.8956 4.15999C13.8556 4.02999 12.8589 4.10582 11.9272 4.37666C12.2414 3.57499 13.0214 3.01166 13.9314 3.01166C14.8414 3.01166 15.6214 3.57499 15.9356 4.37666Z" stroke="#315591" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M17.1812 21.5583C17.1812 23.3458 15.7187 24.8083 13.9312 24.8083C13.0428 24.8083 12.2195 24.44 11.6345 23.855C11.0495 23.27 10.6812 22.4467 10.6812 21.5583" stroke="#315591" strokeWidth="1.8" strokeMiterlimit="10" />
                            </g>
                            <defs>
                                <clipPath id="clip0_36_74">
                                    <rect width="26" height="26" fill="white" transform="translate(0.909668 0.910004)" />
                                </clipPath>
                            </defs>
                        </svg>
                        <span className="font-medium">News</span>
                    </Link> */}

                    {/* Divider */}
                    <div className="border-t border-gray-200 my-2"></div>

                    {/* Mobile User Profile Section */}
                    <div className="px-4 py-3">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full bg-[#315591] text-white flex items-center justify-center text-sm font-semibold">
                                {getUserInitials()}
                            </div>
                            <div>
                                <div className="text-gray-900 font-semibold text-base">
                                    {user?.username || user?.name || 'Unknown User'}
                                </div>
                                <div className="text-gray-500 text-sm">
                                    ID: {user?.uniqueUserId || user?.id || user?._id || user?.user_id}
                                </div>
                            </div>
                        </div>

                        {/* Mobile User Menu Options */}
                        <div className="space-y-1">
                            <div 
                                className="flex items-center gap-3 text-gray-700 px-2 py-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                                onClick={() => {
                                    setIsInviteLinksOpen(true);
                                    setIsOpen(false);
                                }}
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10 1L13 4H11V7H9V4H7L10 1Z" fill="#315591" />
                                    <path d="M3 7V15C3 16.1 3.9 17 5 17H15C16.1 17 17 16.1 17 15V7H15V15H5V7H3Z" fill="#315591" />
                                </svg>
                                <span className="text-sm font-medium">Invite Links</span>
                            </div>

                            <Link  href={'/accounting'} className="flex items-center gap-3 text-gray-700 px-2 py-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M2 2H18V4H2V2ZM2 6H18V8H2V6ZM2 10H18V12H2V10ZM2 14H18V16H2V14Z" fill="#315591" />
                                </svg>
                                <span className="text-sm font-medium">Accounting</span>
                            </Link>

                    

                            <div className="flex items-center gap-3 text-gray-700 px-2 py-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="10" cy="10" r="8" stroke="#315591" strokeWidth="2" fill="none" />
                                    <path d="M10 6V10L13 13" stroke="#315591" strokeWidth="2" fill="none" />
                                </svg>
                                <span className="text-sm font-medium">Help Desk</span>
                            </div>
                        </div>

                        {/* Mobile Logout Section */}
                        <div className="border-t border-gray-200 mt-4 pt-4">
                            <div
                                className="flex items-center gap-3 text-red-500 px-2 py-3 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                                onClick={handleLogout}
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M15 3H17C18.1 3 19 3.9 19 5V15C19 16.1 18.1 17 17 17H15" stroke="currentColor" strokeWidth="2" fill="none" />
                                    <path d="M10 7L15 12L10 17" stroke="currentColor" strokeWidth="2" fill="none" />
                                    <path d="M15 12H3" stroke="currentColor" strokeWidth="2" fill="none" />
                                </svg>
                                <span className="text-sm font-medium">Logout</span>
                            </div>
                        </div>
                    </div>
                </nav>
            )}

            {/* Invite Links Dropdown */}
            <InviteLinksDropdown
                isOpen={isInviteLinksOpen}
                onClose={() => setIsInviteLinksOpen(false)}
                user={user}
                getUserInitials={getUserInitials}
            />
        </header>
    );
}