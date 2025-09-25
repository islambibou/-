import Link from "next/link";
export default function Navbar() {
  return (
    <nav className="bg-white/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="حوحا" className="w-10 h-10 rounded-full" />
          <h1 className="font-bold text-lg">حوحا</h1>
        </div>
        <ul className="flex gap-6">
          <li><Link href="/today" className="hover:text-blue-600">مباريات اليوم</Link></li>
          <li><Link href="/yesterday" className="hover:text-blue-600">مباريات الأمس</Link></li>
          <li><Link href="/tomorrow" className="hover:text-blue-600">مباريات الغد</Link></li>
          <li><Link href="/standings" className="hover:text-blue-600">ترتيب الدوريات</Link></li>
          <li><Link href="/scorers" className="hover:text-blue-600">الهدافون</Link></li>
        </ul>
      </div>
    </nav>
  );
}
