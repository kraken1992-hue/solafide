interface HeaderProps {
  onJumpAudit: () => void;
}

export function Header({ onJumpAudit }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-serif-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-[var(--text-primary)]"
        >
          칠극소녀록
        </a>

        <nav
          aria-label="주요 메뉴"
          className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex"
        >
          <a
            href="#characters"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--text-primary)]"
          >
            인물 도감
          </a>
          <a
            href="#virtues"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--text-primary)]"
          >
            편목 7소녀
          </a>
          <a
            href="#graph"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--text-primary)]"
          >
            관계 그래프
          </a>
          <a
            href="#archive"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--text-primary)]"
          >
            아카이브
          </a>
        </nav>

        <button
          type="button"
          onClick={onJumpAudit}
          className="shrink-0 whitespace-nowrap rounded-md bg-[var(--accent-cinnabar)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-cinnabar-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cinnabar)]"
        >
          검증 현황
        </button>
      </div>
    </header>
  );
}
