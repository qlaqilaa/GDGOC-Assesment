"use client";
import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ShoppingCart, Share2, Eye } from 'lucide-react';
import { toggleFavorite, isFavorite, FavoriteBook } from '../utils/favorite';

interface BookDetails {
    no_gm: string;
    isbn: string;
    price: string;
    total_pages: string;
    size: string;
    published_date: string;
    format: string;
}

interface BookTag {
    name: string;
    url: string;
}

interface BookAuthor {
    name: string;
    url: string;
}

interface BookItem {
    _id: string;
    title: string;
    cover_image: string;
    author: BookAuthor;
    category: { name: string; url: string };
    summary: string;
    details: BookDetails;
    tags: BookTag[];
    publisher: string;
}

interface ProductProps {
    id?: string;
    title: string;
    price: string;
    availability: 'In Stock' | 'Out of Stock';
    description: string;
    tags: string[];
    pages: number;
    publisher: string;
    isbn: string;
    publishedDate: string;
    imageUrl: string;
}

const rawApiData: BookItem = {
    _id: "67822f5a79bd51cee772b59f",
    title: "The Mystical Office",
    cover_image: "https://gpu.id/data-gpu/images/img-book/94335/Hum_-_The_Mystical_Office.jpg",
    author: { name: "Awaldi,", url: "https://gpu.id/author/40540/awaldi" },
    category: { name: "Self-Improvement", url: "https://gpu.id/categories/nonfiction/self-improvement" },
    summary: "“Membaca buku ini dari bab ke bab kita diajak untuk kontemplasi melihat dengan mata batin keajaiban yang tersembunyi dalam semesta ini untuk meraih pemenuhan diri dengan energi spiritual dan aura kebahagiaan. Sebuah lapisan dan gelombang energi semesta yang lembut yang hanya bisa ditangkap dan dirasakan oleh mata batin yang bening dan suci. Saking melimpahnya kasih Tuhan yang dihadirkan oleh semesta, kita cenderung menganggap semua itu sebagai taken for granted...",
    details: {
        no_gm: "0",
        isbn: "0",
        price: "Rp 160,000",
        total_pages: "144 pages",
        size: "13,5 x 20 cm",
        published_date: "29 November 2023",
        format: "Soft Cover"
    },
    tags: [
        { name: "Self Improvement", url: "https://gpu.id/tag/14/self-improvement" },
        { name: "pengembangan diri", url: "https://gpu.id/tag/189/pengembangan-diri" },
    ],
    publisher: "Gramedia Pustaka Utama"
};

const toProductProps = (raw: BookItem): ProductProps => ({
    id: raw._id,
    title: raw.title,
    price: raw.details.price,
    availability: 'In Stock',
    description: raw.summary.substring(0, 300) + '... (Author: ' + raw.author.name.replace(',', '') + ')',
    tags: raw.tags?.map(tag => tag.name) || [],
    pages: parseInt(raw.details.total_pages.replace(' pages', '').trim(), 10) || 0,
    publisher: raw.publisher,
    isbn: raw.details.isbn,
    publishedDate: raw.details.published_date,
    imageUrl: raw.cover_image,
});

const ProductCard: React.FC = () => {
    const [product, setProduct] = useState<ProductProps>(toProductProps(rawApiData));
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let mounted = true;
        const fetchRandom = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({});
                const res = await fetch(`https://bukuacak-9bdcb4ef2605.herokuapp.com/api/v1/random_book?${params.toString()}`);
                const json = await res.json();

                let bookObj: BookItem | null = null;
                if (Array.isArray(json)) {
                    bookObj = json[0] || null;
                } else if (json.book) {
                    bookObj = json.book;
                } else if (json.data?.book) {
                    bookObj = json.data.book;
                } else if (json.books?.length) {
                    bookObj = json.books[0];
                } else if (json._id) {
                    bookObj = json as BookItem;
                }

                if (bookObj && mounted) {
                    setProduct(toProductProps(bookObj));
                }
            } catch (err) {
                console.error('Failed to fetch random book:', err);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        fetchRandom();
        return () => { mounted = false; };
    }, []);

    const [favorited, setFavorited] = useState<boolean>(false);

    useEffect(() => {
        setFavorited(isFavorite(product.id));

        const onChange = (e: Event) => {
            const list = (e as CustomEvent).detail as FavoriteBook[];
            setFavorited(list.some(b => b._id === product.id));
        };

        window.addEventListener('favorites-changed', onChange as EventListener);
        return () => window.removeEventListener('favorites-changed', onChange as EventListener);
    }, [product.id]);

    const handleToggleFavorite = () => {
        const minimal: FavoriteBook = { _id: product.id, title: product.title, cover_image: product.imageUrl, author: { name: '' }, details: { price: product.price } };
        toggleFavorite(minimal);
        setFavorited(prev => !prev);
    };

    const { title, price, availability, description, tags, pages, publisher, isbn, publishedDate, imageUrl } = product;
    const isAvailable = availability === 'In Stock';

    if (loading) {
        return (
            <div className="w-full h-[598px] flex items-center justify-center bg-white sm:p-8">
                <p className="text-gray-600">Memuat buku acak...</p>
            </div>
        );
    }

    return (
        <div className="w-full h-[598px] flex justify-center items-center min-h-screen bg-white sm:p-8">
            <div className="flex flex-col p-8 lg:flex-row bg-white rounded-lg shadow-xl overflow-hidden max-w-5xl w-full">
                <div className="lg:w-1/2 p-6 bg-gray-200 flex justify-center items-center relative rounded-md">
                    <button className="absolute left-4 p-2 text-gray-700 hover:text-black transition duration-150">
                        <ChevronLeft size={24} />
                    </button>
                    <div className="h-auto w-1/2 shadow-2xl">
                        <img
                            src={imageUrl}
                            alt={`Cover ${title}`}
                            className="w-full h-full object-contain rounded-sm"
                        />
                    </div>
                    <button className="absolute right-4 p-2 text-gray-700 hover:text-black transition duration-150">
                        <ChevronRight size={24} />
                    </button>
                </div>
                <div className="lg:w-1/2 p-8 flex flex-col space-y-4">
                    <div className="flex space-x-2">
                        {tags.map((tag) => (
                            <span
                                key={tag}
                                className="text-xs font-semibold px-3 py-1 bg-gray-200 text-gray-800 rounded-full border border-gray-300"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-gray-900">{title}</h1>
                    <p className="text-2xl font-semibold text-gray-700">{price}</p>
                    <p className="text-sm text-gray-500">
                        Availability :{' '}
                        <span className={`font-semibold ${isAvailable ? 'text-blue-600' : 'text-red-600'}`}>
                            {availability}
                        </span>
                    </p>
                    <p className="text-base text-gray-600 border-b pb-4 leading-relaxed">
                        {description}
                    </p>
                    <ul className="text-sm space-y-1 text-gray-700">
                        <li>Pages: {pages}</li>
                        <li>Publisher: {publisher}</li>
                        <li>ISBN: {isbn || 'N/A'}</li> 
                        <li>Published: {publishedDate}</li>
                    </ul>
                    <div className="flex space-x-3 pt-4">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition duration-200 shadow-md">
                            Buy Now
                        </button>
                        <button onClick={handleToggleFavorite} aria-pressed={favorited} className={`p-2 border rounded-lg transition duration-200 ${favorited ? 'bg-red-50 border-red-300 text-red-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}>
                            <Heart size={20} />
                        </button>
                        <button className="p-2 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg transition duration-200">
                            <ShoppingCart size={20} />
                        </button>
                        <button className="p-2 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg transition duration-200">
                            <Eye size={20}/>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
