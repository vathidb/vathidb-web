// The limits of the product, in small print above the footer links.
export function Notice() {
  return (
    <p className="relative mt-6 text-small opacity-70 md:mt-8">
      VathiDB is a preview release and hasn’t been audited or certified, so don’t store real secrets
      in it yet. It can detect that a file was damaged or changed, but it can’t stop someone from
      damaging it. Your data is only as safe as your password.
    </p>
  );
}
