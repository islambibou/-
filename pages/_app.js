import "../styles/globals.css";
import Navbar from "../components/Navbar";

export default function MyApp({ Component, pageProps }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-200">
      <Navbar />
      <main className="max-w-7xl mx-auto p-6">
        <Component {...pageProps} />
      </main>
      <footer className="text-center text-sm text-gray-500 p-6">© {new Date().getFullYear()} حوحا</footer>
    </div>
  );
}
