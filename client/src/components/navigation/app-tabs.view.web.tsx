import type { KeyboardEvent } from 'react';
import { useRef, useState } from 'react';
import { Link, Tabs, usePathname } from 'expo-router';

const MENU_ITEMS = [
    {
        href: '/home',
        title: 'Главная',
    },
    {
        href: '/doctors',
        title: 'Врачи',
    },
    {
        href: '/appointments',
        title: 'Мои записи',
    },
    {
        href: '/profile',
        title: 'Кабинет',
    },
] as const;

export const AppTabs = () => {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const $menuButtonRef = useRef<HTMLButtonElement>(null);

    const handleCloseMenu = () => setIsMenuOpen(false);
    const handleToggleMenu = () => setIsMenuOpen(!isMenuOpen);
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Escape' || !isMenuOpen) return;
        setIsMenuOpen(false);
        $menuButtonRef.current?.focus();
    };

    return (
        <div className="web-app-layout" onKeyDown={handleKeyDown}>
            <button
                className="web-menu-backdrop"
                data-open={isMenuOpen}
                type="button"
                aria-label="Закрыть меню"
                tabIndex={-1}
                onClick={handleCloseMenu}
            />
            <aside className="web-sidebar" data-open={isMenuOpen}>
                <nav id="web-navigation" className="web-navigation" aria-label="Основная навигация">
                    {MENU_ITEMS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="web-nav-link"
                            aria-current={pathname === item.href ? 'page' : undefined}
                            onPress={handleCloseMenu}
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>
            </aside>
            <main className="web-main">
                <button
                    ref={$menuButtonRef}
                    className="web-menu-toggle"
                    type="button"
                    aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
                    aria-expanded={isMenuOpen}
                    aria-controls="web-navigation"
                    onClick={handleToggleMenu}
                >
                    <span aria-hidden="true">☰</span>
                    <span>Меню</span>
                </button>
                <Tabs screenOptions={{ headerShown: false }} tabBar={() => null}>
                    <Tabs.Screen name="home" options={{ title: 'Главная' }} />
                    <Tabs.Screen name="doctors" options={{ title: 'Врачи' }} />
                    <Tabs.Screen name="appointments" options={{ title: 'Мои записи' }} />
                </Tabs>
            </main>
        </div>
    );
};
