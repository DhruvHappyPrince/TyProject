"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { UserNav } from './user-nav';
import { projects } from '@/lib/data';
import { PanelLeft } from 'lucide-react';
import { navItems } from '@/components/agilewise/main-sidebar';
import { cn } from '@/lib/utils';

export default function Header() {
    const pathname = usePathname();
    const [pathSegments, setPathSegments] = useState<string[] | null>(null);

    useEffect(() => {
        if (pathname) {
            setPathSegments(pathname.split('/').filter(Boolean));
        }
    }, [pathname]);

    const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <Sheet>
            <SheetTrigger asChild>
                <Button size="icon" variant="outline" className="sm:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="sm:max-w-xs">
                <nav className="grid gap-6 text-lg font-medium">
                    <div className="flex h-10 items-center px-2.5 text-lg font-semibold">
                        AgileWise
                    </div>
                    {navItems.map(item => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn("flex items-center gap-4 px-2.5", 
                            pathname.startsWith(item.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </SheetContent>
        </Sheet>
       <Breadcrumb className="hidden md:flex">
            <BreadcrumbList>
                {pathSegments && (
                    <>
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                            <Link href="/dashboard">Home</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        {pathSegments.map((segment, index) => {
                            const href = "/" + pathSegments.slice(0, index + 1).join('/');
                            const isLast = index === pathSegments.length - 1;

                            // If the previous segment was 'project', this segment is the project ID
                            if (pathSegments[index - 1] === 'project') {
                                const project = projects.find(p => p.id === segment);
                                const label = project ? project.name : capitalize(segment);
                                return (
                                    <React.Fragment key={href}>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {isLast ? (
                                                <BreadcrumbPage>{label}</BreadcrumbPage>
                                            ) : (
                                                <BreadcrumbLink asChild>
                                                    <Link href={href}>{label}</Link>
                                                </BreadcrumbLink>
                                            )}
                                        </BreadcrumbItem>
                                    </React.Fragment>
                                )
                            }

                            // For the 'project' segment, rename to 'Projects' and link to dashboard
                            if (segment === 'project') {
                                return (
                                    <React.Fragment key={href}>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            <BreadcrumbLink asChild>
                                                <Link href="/dashboard">Projects</Link>
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                    </React.Fragment>
                                )
                            }

                            // Default behavior for other segments
                            return (
                                <React.Fragment key={href}>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        {isLast ? (
                                            <BreadcrumbPage>{capitalize(segment)}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink asChild>
                                                <Link href={href}>{capitalize(segment)}</Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                </React.Fragment>
                            )
                        })}
                    </>
                )}
            </BreadcrumbList>
        </Breadcrumb>
      <div className="relative ml-auto flex-1 md:grow-0">
        {/* Search can go here in future */}
      </div>
      <UserNav />
    </header>
  );
}
