// "use client";
import UsersUpdateForm from "@/app/components/formsUI/users/UsersUpdateForm";
// import { useCurrentMenuStore } from "@/stores/menuStore";

export default function DashboardUsersNewPage() {
//   const { setCurrentMenuName } = useCurrentMenuStore();

  return (
    <div className=" h-full overflow-y-auto ">
      <UsersUpdateForm />
    </div>
  );
}
