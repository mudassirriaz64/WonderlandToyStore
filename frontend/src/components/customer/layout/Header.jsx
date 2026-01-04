import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import PillNav from '../../common/PillNav';

const Header = () => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const { getCartCount } = useCart();
    const location = useLocation();
    const navigate = useNavigate();

    // Logo as emoji/text instead of image
    const logoElement = '🧸';

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;
        navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
        setIsSearchOpen(false);
        setIsAccountOpen(false);
    };

    useEffect(() => {
        setIsAccountOpen(false);
    }, [location.pathname]);

    const accountLabel = (user?.first_name || user?.username || 'ACCOUNT').toUpperCase();

    const navItems = [
        {
            label: 'HOME',
            href: '/'
        },
        {
            label: 'PRODUCTS',
            href: '/products'
        },
        {
            label: 'COLLECTIONS',
            href: '/collections'
        },
        {
            label: 'WISHLIST',
            href: '/wishlist'
        },
        {
            label: 'SEARCH',
            href: '#',
            ariaLabel: 'Search',
            onClick: () => setIsSearchOpen(!isSearchOpen)
        },
        {
            label: `CART ${getCartCount() > 0 ? `(${getCartCount()})` : ''}`,
            href: '/cart'
        },
        isAuthenticated
            ? {
                label: accountLabel,
                href: '/profile',
                dropdownItems: [
                    { label: 'My Profile', href: '/profile' },
                    { label: 'My Orders', href: '/orders' },
                    { label: 'My Wishlist', href: '/wishlist' },
                    { label: 'View Cart', href: '/cart' },
                    { label: 'Logout', onClick: logout }
                ]
            }
            : {
                label: 'LOGIN',
                href: '/login',
                ariaLabel: 'Login'
            }
    ];

    return (
        <header className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4">
                {/* Top Bar */}
                <div className="flex items-center justify-between py-4">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                            <span className="text-2xl">{logoElement}</span>
                        </div>
                        <span className="text-2xl font-display font-bold text-gradient">
                            ToyStore
                        </span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <PillNav
                            homeHref="/"
                            items={navItems.filter(Boolean)}
                            activeHref={location.pathname}
                            baseColor="#ff6b9d"
                            pillColor="#ffffff"
                            hoveredPillTextColor="#ffffff"
                            pillTextColor="#111111"
                            ease="power2.easeOut"
                            initialLoadAnimation={false}
                        />
                    </div>
                </div>

                {/* Search Bar (Expandable) */}
                {isSearchOpen && (
                    <div className="pb-4">
                        <form onSubmit={handleSearchSubmit} className="flex gap-2">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search for toys..."
                                className="input-field"
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 text-sm font-medium"
                            >
                                Go
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
