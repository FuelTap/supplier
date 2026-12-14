import Link from "next/link";

export default function BackToLogin() {
  return (
    <Link
      href="/login"
      className="text-primary-500 mt-6 block text-center text-lg font-medium hover:underline"
    >
      Back to Log In
    </Link>
  );
}
