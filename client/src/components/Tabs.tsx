export type TabItem = {
  id: string;
  label: string;
  count?: number;
};

type TabsProps = {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
};

export function Tabs({ tabs, activeTab, onChange, className = '' }: TabsProps) {
  return (
    <div className={`flex items-center gap-2 border-b border-slate-200 pb-px overflow-x-auto ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              isActive
                ? 'text-[#FF5A5F]'
                : 'text-slate-500 hover:text-[#161326] hover:bg-slate-100/60 rounded-xl'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  isActive
                    ? 'bg-[#FF5A5F]/15 text-[#FF5A5F]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#FF5A5F]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
