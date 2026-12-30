import type { MouseEvent, ReactNode } from "react";
import { hrefFor, type ViewId } from "../lib/view";

type Props = {
  view: ViewId;
  onNavigate: (view: ViewId) => void;
  className?: string;
  title?: string;
  current?: boolean;
  children: ReactNode;
};

/**
 * A link to a tab. It is a real link (so it can be copied or opened in a new window), but a
 * plain click switches tabs in place without reloading the page.
 */
export default function ViewLink({ view, onNavigate, className, title, current, children }: Props) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(view);
  };
  return (
    <a
      href={hrefFor(view)}
      onClick={onClick}
      className={className}
      title={title}
      aria-current={current ? "page" : undefined}
      data-view={view}
    >
      {children}
    </a>
  );
}
