'use client';
import Navigation from '@/section/navigation';
import Container from '@/section/container';
import ProductCard from '@/section/productcard';
import YourReadingList from '@/section/yourreadinglist';
import BooksForYouGrid from '@/section/booksforyougrid';
import React from 'react';

export default function Home() {
  return (
    <>
      <Navigation/>
      <Container/>
      <ProductCard/>
      <YourReadingList/>
      <BooksForYouGrid/>
    </>
  );
}