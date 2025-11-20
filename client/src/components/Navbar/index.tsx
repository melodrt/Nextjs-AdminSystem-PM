import React, { useState, useEffect, useRef } from "react";
import { Menu, Moon, Search, Settings, Sun, User, Globe } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/redux";
import { setIsDarkMode, setIsSidebarCollapsed } from "@/state";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import Image from "next/image";

const Navbar = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isSidebarCollapsed = useAppSelector(
    (state) => state.global.isSidebarCollapsed,
  );
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { language, setLanguage, t } = useLanguage();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  const { user, logout } = useAuth();

  // Cerrar el menú de idiomas al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        languageMenuRef.current &&
        !languageMenuRef.current.contains(event.target as Node)
      ) {
        setShowLanguageMenu(false);
      }
    };

    if (showLanguageMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showLanguageMenu]);

  const handleSignOut = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex items-center justify-between bg-white px-4 py-3 dark:bg-black">
      {/* Search Bar */}
      <div className="flex items-center gap-8">
        {!isSidebarCollapsed ? null : (
          <button
            onClick={() => dispatch(setIsSidebarCollapsed(!isSidebarCollapsed))}
          >
            <Menu className="h-8 w-8 dark:text-white" />
          </button>
        )}
        <div className="relative flex h-min w-[200px]">
          <Search className="absolute left-[4px] top-1/2 mr-2 h-5 w-5 -translate-y-1/2 transform cursor-pointer dark:text-white" />
          <input
            className="w-full rounded border-none bg-gray-100 p-2 pl-8 placeholder-gray-500 focus:border-transparent focus:outline-none dark:bg-gray-700 dark:text-white dark:placeholder-white"
            type="search"
            placeholder={t("general.searchTask")}
          />
        </div>
      </div>

      {/* Icons */}
      <div className="flex items-center gap-2">
        {/* Language Toggle */}
        <div className="relative" ref={languageMenuRef}>
          <button
            onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            className={
              isDarkMode
                ? `rounded p-2 dark:hover:bg-gray-700`
                : `rounded p-2 hover:bg-gray-100`
            }
            title={language === "es" ? "Español" : "English"}
          >
            <Globe className="h-6 w-6 cursor-pointer dark:text-white" />
          </button>
          {showLanguageMenu && (
            <div className="absolute right-0 top-full mt-2 w-36 rounded-md bg-white shadow-lg dark:bg-gray-800 border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
              <button
                onClick={() => {
                  setLanguage("es");
                  setShowLanguageMenu(false);
                }}
                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
                  language === "es"
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className="text-lg">🇪🇸</span>
                <span>Español</span>
              </button>
              <button
                onClick={() => {
                  setLanguage("en");
                  setShowLanguageMenu(false);
                }}
                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
                  language === "en"
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className="text-lg">🇬🇧</span>
                <span>English</span>
              </button>
            </div>
          )}
        </div>
        <button
          onClick={() => dispatch(setIsDarkMode(!isDarkMode))}
          className={
            isDarkMode
              ? `rounded p-2 dark:hover:bg-gray-700`
              : `rounded p-2 hover:bg-gray-100`
          }
        >
          {isDarkMode ? (
            <Sun className="h-6 w-6 cursor-pointer dark:text-white" />
          ) : (
            <Moon className="h-6 w-6 cursor-pointer dark:text-white" />
          )}
        </button>
        <Link
          href="/settings"
          className={
            isDarkMode
              ? `h-min w-min rounded p-2 dark:hover:bg-gray-700`
              : `h-min w-min rounded p-2 hover:bg-gray-100`
          }
        >
          <Settings className="h-6 w-6 cursor-pointer dark:text-white" />
        </Link>
        <div className="ml-2 mr-5 hidden min-h-[2em] w-[0.1rem] bg-gray-200 md:inline-block"></div>
        <div className="hidden items-center justify-between md:flex">
          {user ? (
            <>
              <div className="align-center flex h-9 w-9 justify-center">
                {user.profilePictureUrl ? (
                  <Image
                    src={user.profilePictureUrl}
                    alt={user.username || "User Profile Picture"}
                    width={36}
                    height={36}
                    className="h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 cursor-pointer self-center rounded-full dark:text-white" />
                )}
              </div>
              <span className="mx-3 text-gray-800 dark:text-white">
                {user.username}
              </span>
              <button
                className="rounded bg-red-500 px-4 py-2 text-xs font-bold text-white hover:bg-red-600 transition-colors"
                onClick={handleSignOut}
              >
                {t("general.signOut")}
              </button>
            </>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 text-sm">
              No autenticado
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
