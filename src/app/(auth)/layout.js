import NavbarSlot from "@/components/shared/NavbarSlot";
import Footer from "@/components/shared/Footer";

export default function AuthLayout({ children }) {
  return (
    <>
      <NavbarSlot />
      {children}
      <Footer />
    </>
  );
}
