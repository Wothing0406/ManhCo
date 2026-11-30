"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type VtClassMap = string | Record<string, string>;

interface SafeViewTransitionProps {
  children: React.ReactNode;
  name?: string;
  enter?: VtClassMap;
  exit?: VtClassMap;
  update?: VtClassMap;
  share?: VtClassMap;
  default?: VtClassMap;
}

// Next.js 15.5 aliases App Router 'react' to react-experimental (unstable_ViewTransition)
// when experimental.viewTransition is enabled, whereas React 19.3+ exports ViewTransition.
const reactAny = React as unknown as {
  ViewTransition?: React.ComponentType<SafeViewTransitionProps>;
  unstable_ViewTransition?: React.ComponentType<SafeViewTransitionProps>;
  addTransitionType?: (type: string) => void;
  unstable_addTransitionType?: (type: string) => void;
};

export function SafeViewTransition({
  children,
  ...props
}: SafeViewTransitionProps) {
  const VtComponent = reactAny.ViewTransition ?? reactAny.unstable_ViewTransition;
  if (!VtComponent) {
    return <>{children}</>;
  }
  return <VtComponent {...props}>{children}</VtComponent>;
}

export function triggerViewTransition(
  transitionType: string | null,
  updater: () => void
) {
  const addType =
    reactAny.addTransitionType ?? reactAny.unstable_addTransitionType;
  React.startTransition(() => {
    if (transitionType && addType) {
      addType(transitionType);
    }
    updater();
  });
}

export function DirectionalTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SafeViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "fade-in",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "fade-out",
      }}
      default="none"
    >
      <div>{children}</div>
    </SafeViewTransition>
  );
}

export function TransitionLink({
  href,
  direction = "nav-forward",
  className,
  children,
}: {
  href: string;
  direction?: "nav-forward" | "nav-back";
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        ) {
          return;
        }
        e.preventDefault();
        triggerViewTransition(direction, () => {
          router.push(href);
        });
      }}
    >
      {children}
    </Link>
  );
}
