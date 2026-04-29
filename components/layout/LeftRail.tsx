'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, CheckSquare, FileText, LayoutTemplate, Settings, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { href: '/sessions/new', icon: Plus, label: 'New Session', shortcut: '⌘N' },
  { href: '/records', icon: FileText, label: 'Decision Records', shortcut: null },
  { href: '/templates', icon: LayoutTemplate, label: 'Templates', shortcut: null },
  { href: '/search', icon: Search, label: 'Search', shortcut: '/' },
];

export function LeftRail() {
  const pathname = usePathname();

  return (
    <aside className="w-14 shrink-0 border-r border-border flex flex-col items-center py-3 gap-1 bg-background">
      <Link href="/" className="flex items-center justify-center w-8 h-8 mb-2">
        <CheckSquare className="w-6 h-6 text-primary" />
      </Link>
      <Separator className="w-8 mb-1" />
      {navItems.map((item) => (
        <Tooltip key={item.href} delayDuration={300}>
          <TooltipTrigger asChild>
            <Link href={item.href}>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'w-10 h-10',
                  pathname === item.href && 'bg-accent text-accent-foreground'
                )}
                aria-label={item.label}
              >
                <item.icon className="w-4 h-4" />
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">
            <span>{item.label}</span>
            {item.shortcut && <span className="ml-2 text-muted-foreground">{item.shortcut}</span>}
          </TooltipContent>
        </Tooltip>
      ))}
      <div className="flex-1" />
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <Link href="/settings">
            <Button
              variant="ghost"
              size="icon"
              className={cn('w-10 h-10', pathname === '/settings' && 'bg-accent text-accent-foreground')}
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">Settings</TooltipContent>
      </Tooltip>
    </aside>
  );
}
