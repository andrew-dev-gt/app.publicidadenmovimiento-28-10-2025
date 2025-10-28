"use client";

export default function ProtectedPage({
  children,
}: {
  children: React.ReactNode;
}) {
//   const { isAuthenticated } = useAuthStore();

//   useEffect(() => {
//     if (!isAuthenticated) {
//       router.push("/signin");
//     }
//   }, [isAuthenticated, router]);

//   if (!isAuthenticated) return null; // O mostrar un spinner

  return <>{children}</>;
}
