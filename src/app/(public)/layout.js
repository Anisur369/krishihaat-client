import NavbarSlot from "@/components/shared/NavbarSlot";
import Footer from "@/components/shared/Footer";

export default function PublicLayout({ children }) {
  return (
    <>
      <NavbarSlot />
      {children}
      <Footer />
    </>
  );
}
