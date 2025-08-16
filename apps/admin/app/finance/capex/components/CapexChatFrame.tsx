'use client';

import React from 'react';

type Props = { left: React.ReactNode; right?: React.ReactNode };

export function CapexChatFrame({ left, right }: Props) {
  return (
    <div className="w-full min-h-[calc(100vh-var(--header-h,64px))] grid grid-cols-10 gap-4 px-4 py-4">
      {/* Left column gets a real height so inner flex can anchor the composer */}
      <section className="col-span-10 lg:col-span-6">
        <div className="h-[calc(100vh-var(--header-h,64px)-32px)] flex flex-col">
          {left}
        </div>
      </section>
      <aside className="hidden lg:block lg:col-span-4 sticky top-[calc(var(--header-h,64px)+16px)] h-[calc(100vh-var(--header-h,64px)-32px)] overflow-y-auto">
        {right}
      </aside>
    </div>
  );
}
