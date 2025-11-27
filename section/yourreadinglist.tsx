'use client';
import React, { useState, useEffect } from 'react';

interface ApiBookDetails {
    price: string;
    published_date: string;
    no_gm?: string;
    isbn?: string;
    total_pages?: string;
    size?: string;
    format?: string;
}

interface ApiBook {
    _id: string;
    title: string;
    cover_image: string;
    author: { name: string; url?: string };
    category: { name: string; url?: string };
    summary: string;
    details: ApiBookDetails;
    tags?: { name: string; url: string }[];
    publisher: string;
}

interface ApiResponse {
    books?: ApiBook[];
    data?: { books?: ApiBook[] };
}

const isValidBookImage = (url?: string): boolean => {
    if (!url) return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    const mustContain = trimmed.includes("/img-book/");
    const validExt = /\.(jpg|jpeg|png|webp)$/i.test(trimmed);
    return mustContain && validExt;
};

const TITLE_BLACKLIST = [
    "Satine",
    "Harry Potter dan Si Anak Terkutuk: Naskah Drama Orisinal",
    "Focus on What Matters",
    "Mengelola Festival Film",
    "Belajar Kaya dari Teman SMA"
].map(t => t.toLowerCase());

const transformPriceToUSD = (rupiahPrice: string) => {
    const clean = rupiahPrice.replace(/[^0-9]/g, "");
    const amount = parseInt(clean, 10);
    if (isNaN(amount) || amount === 0) {
        return { originalPrice: 0, currentPrice: 0 };
    }
    const original = amount / 10000;
    const discount = original * 0.40;
    const current = original - discount;
    return {
        originalPrice: parseFloat(original.toFixed(2)),
        currentPrice: parseFloat(current.toFixed(2)),
    };
};

const shuffleArray = <T,>(array: T[]): T[] => {
    return array
        .map(item => ({ item, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ item }) => item);
};

const pickRandom = <T,>(array: T[], count: number): T[] => {
    const shuffled = shuffleArray(array);
    return shuffled.slice(0, count);
};

interface BookCardProps {
    imageSrc: string;
    title: string;
    category: string;
    originalPrice: number;
    currentPrice: number;
}

const BookCard: React.FC<BookCardProps> = ({
    imageSrc,
    title,
    category,
    originalPrice,
    currentPrice,
}) => {
    const isDiscounted = currentPrice < originalPrice;
    return (
        <div className="flex flex-col w-full p-4 mb-8 sm:mb-0">
            <div className="bg-gray-100 p-4 border border-gray-100 shadow-sm mb-4 aspect-[3/4] flex justify-center items-center rounded-md">
                <div className="w-full h-full bg-gray-100 flex justify-center items-center relative overflow-hidden">
                    <img
                        src={imageSrc}
                        alt={`Cover ${title}`}
                        className="w-[90%] h-[95%] bg-white shadow-xl object-contain rounded-sm"
                    />
                </div>
            </div>
            <div className="text-center sm:text-left px-1">
                <p className="text-lg font-semibold text-gray-800 mb-1 truncate" title={title}>
                    {title}
                </p>
                <p className="text-sm text-gray-500 mb-2">{category}</p>
                <div className="flex items-center space-x-2">
                    <span className="text-md font-bold text-green-600">
                        ${currentPrice.toFixed(2)}
                    </span>
                    {isDiscounted && originalPrice > 0 && (
                        <span className="text-sm text-gray-400 line-through">
                            ${originalPrice.toFixed(2)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

const YourReadingList: React.FC = () => {
    const [readingListData, setReadingListData] = useState<BookCardProps[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReadingList = async () => {
            setLoading(true);
            try {
                const query = new URLSearchParams({
                    sort: "newest",
                    page: "1",
                });
                const url =
                    `https://bukuacak-9bdcb4ef2605.herokuapp.com/api/v1/book?${query.toString()}`;
                const res = await fetch(url);
                const json: ApiResponse = await res.json();
                const books: ApiBook[] = json.books || json.data?.books || [];
                const cleaned = pickRandom(
                    books
                        .filter(b => isValidBookImage(b.cover_image))
                        .filter(b => !TITLE_BLACKLIST.includes(b.title.toLowerCase()))
                        .map(book => {
                            const priceObj = transformPriceToUSD(book.details?.price || "Rp 0");
                            return {
                                imageSrc: book.cover_image,
                                title: book.title,
                                category: (book.category?.name || "Umum").replace(/,$/, "").trim(),
                                originalPrice: priceObj.originalPrice,
                                currentPrice: priceObj.currentPrice,
                            };
                        }),
                    12
                );
                setReadingListData(cleaned);
            } catch (err) {
                console.error("Failed to fetch:", err);
                setReadingListData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchReadingList();
    }, []);

    return (
        <div className="bg-white w-full py-10 px-4 sm:px-6 lg:px-8 overflow-y-auto">
            <div className="mx-auto">
                <h2 className="text-2xl font-semibold text-gray-800 tracking-tight m-8">
                    Your Reading List
                </h2>
                <div className="w-full overflow-x-auto hide-scrollbar">
                    {loading ? (
                        <p className="text-gray-600">Memuat daftar bacaan...</p>
                    ) : (
                        <div className="flex space-x-4 pb-4">
                            {readingListData.map((book, index) => (
                                <div key={index} className="min-w-[220px] max-w-xs">
                                    <BookCard {...book} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default YourReadingList;
