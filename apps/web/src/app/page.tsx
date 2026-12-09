import Link from 'next/link';
export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">
          PaySplit
        </Link>
        <Link className="quiet-button" href="/sign-in">
          Sign in
        </Link>
      </header>
      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">Salary allocation, built carefully</p>
        <h1 id="page-title">A clear plan for every confirmed payday.</h1>
        <p className="summary">
          PaySplit helps people direct confirmed salary payments to savings Wallets and
          Beneficiaries using rules they control.
        </p>
        <p className="notice">
          <strong>Setup is in progress.</strong> Wallet and rule data only appears after it is saved
          through the API. No sample balances or payment activity are shown.
        </p>
        <Link className="primary-link" href="/register">
          Create an account
        </Link>
      </section>
      <footer>PaySplit · Web foundation preview</footer>
    </main>
  );
}
