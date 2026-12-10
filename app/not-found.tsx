import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="rise">
        <h1 className="silver">404</h1>
        <p>Nie znaleziono tej strony.</p>
        <Link href="/" className="btn btn-primary">
          Wróć na stronę główną
        </Link>
      </div>
    </div>
  );
}
