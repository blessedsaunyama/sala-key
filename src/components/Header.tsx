'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Github, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { GITHUB_URL, SITE_NAME } from '@/lib/site';

const NAV_ITEMS = [
  { href: '/', label: 'Cipher' },
  { href: '/analysis', label: 'Analysis' },
  { href: '/learn', label: 'Learn' },
];

function BrandMark() {
  return (
    <svg
      viewBox="0 0 512 512"
      className="h-8 w-8 shrink-0 rounded-lg shadow-sm"
      role="img"
      aria-label={`${SITE_NAME} logo`}
    >
      <defs>
        <linearGradient id="brand-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4338CA" />
          <stop offset="55%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#brand-bg)" />
      <circle cx="242" cy="192" r="82" fill="#FFFFFF" />
      <circle cx="242" cy="192" r="36" fill="#2DD4BF" />
      <rect x="216" y="236" width="52" height="166" rx="22" fill="#FFFFFF" />
      <rect x="268" y="318" width="54" height="30" rx="10" fill="#FFFFFF" />
      <rect x="268" y="366" width="42" height="30" rx="10" fill="#FFFFFF" />
    </svg>
  );
}

function ThemeToggle() {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Toggle theme">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-card/95 backdrop-blur border-b sticky top-0 z-50">
      <nav
        aria-label="Main navigation"
        className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-3"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <BrandMark />
          <span className="font-headline">{SITE_NAME}</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = item.href === '/learn'
              ? pathname === '/learn' || pathname.startsWith('/learn/')
              : pathname === item.href;
            return (
              <Button
                key={item.href}
                variant="ghost"
                size="sm"
                asChild
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'text-sm font-medium transition-colors',
                  active
                    ? 'text-primary bg-primary/10 hover:bg-primary/15'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Link href={item.href} className="flex items-center gap-1.5">
                  {item.href === '/learn' && <BookOpen className="h-4 w-4" />}
                  {item.label}
                </Link>
              </Button>
            );
          })}
          <Button variant="ghost" size="icon" asChild>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="SalaKey on GitHub">
              <Github className="h-[1.15rem] w-[1.15rem]" />
            </a>
          </Button>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
