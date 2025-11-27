import React, { useState, useEffect } from 'react';

interface Author { name: string; }

interface BookApiData {
  _id: string;
  title: string;
  cover_image: string;
  author: Author;
  category: { name: string | null };
  details: { 
    price: string;
    discounted_price?: string;
  };
}

function convertRupiahToUSD(rupiahString: string, rate = 16000) {
  const numeric = parseInt(rupiahString.replace(/[^0-9]/g, ""), 10);
  if (!numeric || isNaN(numeric)) return "0.00";
  return (numeric / rate).toFixed(2);
}

const TITLE_BLACKLIST = [
  "satine",
  "harry potter",
  "focus on what matters",
  "mengelola festival film",
  "belajar kaya dari teman sma"
];

const isBlacklistedTitle = (title: string) => {
  const lower = title.toLowerCase();
  return TITLE_BLACKLIST.some((bad) => lower.includes(bad));
};

interface BookCardProps {
  imageSrc: string;
  title: string;
  authorName: string;
  categoryName: string;
  discountPriceUSD: string;
  originalPriceUSD?: string;
}

const BookCard: React.FC<BookCardProps> = ({
  imageSrc,
  title,
  authorName,
  categoryName,
  discountPriceUSD,
  originalPriceUSD,
}) => {
  return (
    <div className="flex flex-col w-full p-4 mb-10 sm:px-2">
      <div className="bg-white p-4 border border-gray-100 rounded-lg shadow-sm mb-4 aspect-[3/4] flex justify-center items-center overflow-hidden">
        <img
          src={imageSrc}
          alt={title}
          className="w-full h-full object-cover rounded-md shadow-md"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            t.onerror = null;
            t.src = 'placeholder/default-cover.jpg';
            t.className = 'w-1/2 h-1/2 object-contain';
          }}
        />
      </div>

      <div className="text-center sm:text-left">
        <p className="text-base font-medium text-gray-800 mb-0.5 truncate">{title}</p>
        <p className="text-sm text-gray-500 mb-1 truncate">
          {authorName} {categoryName && `(${categoryName})`}
        </p>
        
        <div className="flex items-center justify-center sm:justify-start space-x-2">
          {/* Harga Diskon (Hijau) */}
          <p className="text-md font-bold text-green-600">${discountPriceUSD}</p>

          {/* Harga Asli (Coret) - Tampil jika ada dan berbeda dari harga diskon */}
          {originalPriceUSD && originalPriceUSD !== discountPriceUSD && (
            <p className="text-sm text-gray-400 line-through">
              ${originalPriceUSD}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// =======================================================
// Data Dummy dimodifikasi untuk memastikan DISKON terlihat 
// jika API gagal dimuat.
// =======================================================
const DUMMY_API_DATA = {
  books: [
    {
      _id: "67822f5a79bd51cee772b59f",
      title: "The Mystical Office (Diskon)",
      cover_image: "https://gpu.id/data-gpu/images/img-book/94335/Hum_-_The_Mystical_Office.jpg",
      author: { name: "Awaldi" },
      category: { name: "Self-Improvement" },
      details: { 
        price: "Rp 160,000",
        discounted_price: "Rp 96,000" // 40% Diskon
      }
    },
    {
      _id: "77822f5a79bd51cee772b59z",
      title: "The Undiscounted Book",
      cover_image: "https://gpu.id/data-gpu/images/img-book/94335/Hum_-_The_Mystical_Office.jpg",
      author: { name: "Zulkifli" },
      category: { name: "Fiksi" },
      details: { 
        price: "Rp 80,000", // Harga tanpa diskon
      } 
    },
  ]
};

const hasValidCover = (book: any) => {
  const c = book?.cover_image?.toString().trim();
  if (!c) return false;
  if (c === 'null') return false;
  if (c === 'undefined') return false;
  if (c.length < 10) return false;
  if (!c.startsWith('http')) return false;
  return true;
};

const BooksForYouGridPadded: React.FC = () => {
  const [books, setBooks] = useState<BookApiData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          "https://bukuacak-9bdcb4ef2605.herokuapp.com/api/v1/book?sort=newest&page=1"
        );
        const json = await res.json();

        let fetched = Array.isArray(json)
          ? json
          : json.books || json.data?.books || [];

        fetched = fetched.filter((b) => hasValidCover(b));
        fetched = fetched.filter((b) => !isBlacklistedTitle(b.title));
        fetched = [...fetched].sort(() => Math.random() - 0.5);

        setBooks(fetched);
      } catch (err) {
        console.error("Failed fetching API:", err);

        // FALLBACK: Menggunakan Dummy Data 
        let fallback = DUMMY_API_DATA.books.filter((b) => hasValidCover(b));
        fallback = fallback.filter((b) => !isBlacklistedTitle(b.title));
        fallback = [...fallback].sort(() => Math.random() - 0.5);

        setBooks(fallback as BookApiData[]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  if (loading) {
    return (
      <div className="bg-white py-16 text-center">
        <p className="text-gray-600">Memuat buku...</p>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="bg-white py-16 text-center">
        <p className="text-gray-600">Tidak ada buku yang ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="bg-white w-full py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Books For You</h2>

        <div className="w-full overflow-x-auto hide-scrollbar">
          <div className="flex space-x-4 pb-4">
            {books.map((book) => {
              const originalPriceUSD = convertRupiahToUSD(book.details.price);
              
              let discountPriceUSD: string;
              
              // Cek harga diskon dari API atau dummy data
              if (book.details.discounted_price) {
                discountPriceUSD = convertRupiahToUSD(book.details.discounted_price);
              } else {
                // Jika tidak ada harga diskon, gunakan harga asli
                discountPriceUSD = originalPriceUSD;
              }

              return (
                <div key={book._id} className="min-w-[220px] max-w-xs">
                  <BookCard
                    imageSrc={book.cover_image}
                    title={book.title}
                    authorName={book.author.name.replace(/,$/, "")}
                    categoryName={book.category.name || "Umum"}
                    discountPriceUSD={discountPriceUSD}
                    originalPriceUSD={originalPriceUSD}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BooksForYouGridPadded;