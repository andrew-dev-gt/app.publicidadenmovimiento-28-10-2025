import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import ErrorMessage from "@/app/components/ErrorMessage";
import AccountUpdateForm from "@/app/components/formsUI/AccountUpdateForm";
import axiosInstance from "@/lib/axiosInstance";
import axios from "axios";
import { cookies } from "next/headers";

async function getAccount() {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get("/api/protected/users/me", {
    withCredentials: true,
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return resp;
}

export default async function DashboardUsersNewPage() {
  let user = null;
  try {
    const resp = await getAccount();
    user = resp.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status;

      if (status === 401) {
        return <SessionExpiredAlertModal open={true} />;
      } else if (status === 500) {
        return (
          <ErrorMessage
            title="Error en el servidor"
            description="Ha habido un error al cargar los datos"
          />
        );
      }
    }
  }

  return (
    <div className=" h-full overflow-y-auto ">
      <AccountUpdateForm user={user} />
    </div>
  );
}
