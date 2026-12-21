import Link from "next/link";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          className="brand"
          href="/"
          aria-label="Каталог курсов — на главную"
        >
          Каталог курсов
        </Link>
        <nav className="main-nav" aria-label="Основная навигация">
          <Link href="/">Каталог</Link>
          <Link href="/search">Семантический поиск</Link>
        </nav>
        <Link className="button button-dark header-action" href="/courses/new">
          Добавить курс
        </Link>
      </div>
    </header>
  );
}
