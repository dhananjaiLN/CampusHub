import type { ReactNode } from 'react';

type PageLayoutProps = {
  children: ReactNode;
};

export function PageLayout({ children }: PageLayoutProps) {
  return <section className="mx-auto w-full max-w-4xl">{children}</section>;
}
