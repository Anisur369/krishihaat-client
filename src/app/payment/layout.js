import NavbarSlot from "@/components/shared/NavbarSlot";

export default function PaymentLayout({ children }) {
  return (
    <>
      <NavbarSlot />
      {children}
    </>
  );
}
