import { LuFlame } from "react-icons/lu";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="login-wrap">
      <div className="login-box" style={{ textAlign: "center" }}>
        <div className="login-logo">
          <LuFlame className="flame" aria-hidden="true" />
          <h1>Not found</h1>
          <p>The page or certificate you requested doesn&apos;t exist.</p>
        </div>
        <Link href="/" className="btn btn-primary btn-block">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
