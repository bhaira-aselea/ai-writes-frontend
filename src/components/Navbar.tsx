import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, LogOut, User, Settings, Coins, ScanSearch, Type, DollarSign, Menu } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { Link, useLocation } from 'wouter';

interface NavbarProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export function Navbar({ onLoginClick, onSignupClick }: NavbarProps) {
  const { user, profile, logout, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast({ title: 'Logged out', description: 'You have been successfully logged out.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to log out.', variant: 'destructive' });
    } finally {
      setLoggingOut(false);
    }
  };

  const getUserInitials = (emailOrName: string) => emailOrName.substring(0, 2).toUpperCase();
  const getDisplayName = () => user?.username || user?.email || 'User';

  const navLinks = [
    { href: '/', label: 'AI Humanizer', icon: Sparkles },
    { href: '/ai-detector', label: 'AI Detector', icon: ScanSearch },
    { href: '/paraphraser', label: 'Paraphraser', icon: Type },
    { href: '/pricing', label: 'Pricing', icon: DollarSign },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">

        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-6">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-base font-bold text-foreground">
                AI Humanizer
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`text-sm font-medium ${
                    location === link.href
                      ? 'text-foreground bg-muted'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Token balance + Auth + Theme + Mobile menu */}
        <div className="flex items-center gap-2">
          {/* Token balance (authed) */}
          {isAuthenticated && profile && (
            <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground mr-1">
              <span className="font-medium">Balance</span>
              <span className="font-bold text-foreground">{profile.tokensRemaining.toLocaleString()}</span>
            </div>
          )}

          <ThemeToggle />

          {/* Auth buttons or user menu */}
          {!isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onLoginClick}>
                Login
              </Button>
              <Button
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full px-5"
                onClick={onSignupClick}
              >
                Get more words
              </Button>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                      {getUserInitials(getDisplayName())}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{getDisplayName()}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      {profile ? profile.tokensRemaining.toLocaleString() : '...'} tokens
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Coins className="mr-2 h-4 w-4" />
                  <span>Token Usage</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 pt-10">
              <div className="flex flex-col gap-2">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link key={link.href} href={link.href}>
                      <Button
                        variant={location === link.href ? 'secondary' : 'ghost'}
                        className="w-full justify-start gap-2"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon className="w-4 h-4" />
                        {link.label}
                      </Button>
                    </Link>
                  );
                })}
                <div className="border-t my-3" />
                {!isAuthenticated && (
                  <>
                    <Button variant="ghost" className="w-full justify-start" onClick={() => { setMobileOpen(false); onLoginClick(); }}>
                      Login
                    </Button>
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white" onClick={() => { setMobileOpen(false); onSignupClick(); }}>
                      Get more words
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
