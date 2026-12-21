import Link from "next/link";
export default function NotFound() {
  return (
    <section className="inner-page container state-panel not-found">
      <span className="eyebrow">404 / НЕ НАЙДЕНО</span>
      <h1>Такой страницы нет.</h1>
      <p>Возможно, курс был удалён или ссылка устарела.</p>
      <Link className="button button-dark" href="/">
        Вернуться в каталог
      </Link>
    </section>
  );
}
