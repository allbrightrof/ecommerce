import Navbar from "@/components/layout/Navbar";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Hero from "@/components/layout/Hero";
import CategorySection from "@/components/products/CategorySection";
import FeaturedProducts from "@/components/products/FeaturedProducts";
import NewArrivals from "@/components/products/NewArrivals";
import PromoBanner from "@/components/layout/PromoBanner";
import WhyShopUs from "@/components/layout/WhyShopUs";
import Footer from "@/components/layout/Footer";
export default function Home() {
  return (
       <>
      <AnnouncementBar />
      <Navbar />

      <main>
        <Hero />
        <CategorySection/>
        <FeaturedProducts />
       <NewArrivals />
       <PromoBanner />
       <WhyShopUs />
      </main>

        <Footer />
    </>
  );
}
