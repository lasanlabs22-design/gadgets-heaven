import Link from "next/link";
export default function NotFound() {
  return <div className="wrap page prose"><h1>We can’t find that page</h1><p>The link may be old or mistyped.</p><Link className="btn" href="/">See the watches</Link></div>;
}
