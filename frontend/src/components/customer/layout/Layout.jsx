import BubbleMenu from "../../common/BubbleMenu";
import PillNav from "../../common/PillNav";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShoppingCart, User, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useCart } from "../../../context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";

const Layout = ({ children }) => {
  // Set page title for customer side
  useEffect(() => {
    document.title = "ToyStore";
  }, []);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const closeTimer = useRef(null);
  const { user, isAuthenticated, logout } = useAuth();
  const { getCartCount } = useCart();
  const { getWishlistCount } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();

  const logoElement = "🧸";

  const menuItems = [
    {
      label: "home",
      href: "/",
      ariaLabel: "Home",
      rotation: -8,
      hoverStyles: { bgColor: "#ff6b9d", textColor: "#ffffff" },
    },
    {
      label: "products",
      href: "/products",
      ariaLabel: "Products",
      rotation: 8,
      hoverStyles: { bgColor: "#fbbf24", textColor: "#ffffff" },
    },
    {
      label: "categories",
      href: "/categories",
      ariaLabel: "Categories",
      rotation: -8,
      hoverStyles: { bgColor: "#a78bfa", textColor: "#ffffff" },
    },
    {
      label: "about",
      href: "/about",
      ariaLabel: "About",
      rotation: 8,
      hoverStyles: { bgColor: "#34d399", textColor: "#ffffff" },
    },
  ];

  useEffect(() => {
    setIsAccountOpen(false);
  }, [location.pathname]);

  const openAccountMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setIsAccountOpen(true);
  };

  const scheduleCloseMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setIsAccountOpen(false), 150);
  };

  const accountLabel = (user?.first_name || user?.username || "User").toString();

  const cartCount = getCartCount();
  const wishlistCount = getWishlistCount();

  const pillNavItems = [
    {
      label: "Search",
      href: "/search",
      ariaLabel: "Search",
    },
    {
      label: `Cart${cartCount > 0 ? ` (${cartCount})` : ""}`,
      href: "/cart",
      ariaLabel: "Shopping Cart",
    },
    ...(isAuthenticated
      ? [
        {
          label: `Wishlist${wishlistCount > 0 ? ` (${wishlistCount})` : ""}`,
          href: "/wishlist",
          ariaLabel: "Wishlist",
        },
      ]
      : []),
    ...(isAuthenticated
      ? [
        ...(user?.is_admin
          ? [
            {
              label: "Admin Portal",
              href: "/admin/dashboard",
              ariaLabel: "Admin Portal",
            },
          ]
          : []),
        {
          label: accountLabel,
          href: "/profile",
          ariaLabel: "Account menu",
          onHover: openAccountMenu,
          onLeave: scheduleCloseMenu,
        },
      ]
      : [
        {
          label: "Login",
          href: "/login",
          ariaLabel: "Login",
        },
      ]),
  ];

  // Simple logo element
  const logoComponent = (
    <div className="w-full h-full bg-gradient-primary rounded-full flex items-center justify-center">
      <span className="text-2xl">🧸</span>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* PillNav at top */}
      <div className="fixed top-4 left-0 right-0 z-[9998] flex justify-center">
        <div className="relative inline-block">
          <PillNav
            logo={logoComponent}
            logoAlt="ToyStore"
            homeHref="/"
            items={pillNavItems}
            activeHref={location.pathname}
            baseColor="#ff6b9d"
            pillColor="#ffffff"
            hoveredPillTextColor="#ffffff"
            pillTextColor="#111111"
            ease="power2.easeOut"
            initialLoadAnimation={true}
          />
          {isAuthenticated && (
            <div
              className={`absolute w-48 bg-white rounded-lg shadow-xl py-2 z-[9999] border border-gray-100 transition-all duration-200 ease-out ${isAccountOpen
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 -translate-y-2 pointer-events-none"
                }`}
              style={{ top: "50px", right: 0 }}
              onMouseEnter={openAccountMenu}
              onMouseLeave={scheduleCloseMenu}
            >
              <Link
                to="/profile"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-50"
                onClick={() => setIsAccountOpen(false)}
              >
                My Profile
              </Link>
              <Link
                to="/orders"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-50"
                onClick={() => setIsAccountOpen(false)}
              >
                My Orders
              </Link>
              <Link
                to="/reviews"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-50"
                onClick={() => setIsAccountOpen(false)}
              >
                My Reviews
              </Link>
              <div className="border-t my-2" />
              <button
                onClick={() => {
                  setIsAccountOpen(false);
                  if (window.confirm("Are you sure you want to logout?")) {
                    logout();
                  }
                }}
                className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search Bar (Expandable) */}
      {isSearchOpen && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[9997] w-full max-w-md px-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const searchTerm = formData.get("search");
              if (searchTerm) {
                setIsSearchOpen(false);
                navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
              }
            }}
          >
            <input
              type="text"
              name="search"
              placeholder="Search for toys..."
              className="input-field w-full shadow-lg"
              autoFocus
            />
          </form>
        </div>
      )}

      {/* Fixed BubbleMenu on left side */}
      <div className="fixed left-4 top-24 z-[9999]">
        <BubbleMenu
          items={menuItems}
          menuAriaLabel="Toggle navigation"
          menuBg="#ffffff"
          menuContentColor="#111111"
          useFixedPosition={true}
          animationEase="back.out(1.5)"
          animationDuration={0.5}
          staggerDelay={0.12}
        />
      </div>

      <main className="flex-grow pt-20 pb-10">{children}</main>
    </div>
  );
};

export default Layout;
