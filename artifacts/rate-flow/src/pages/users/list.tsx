import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListUsers, useUpdateUserRole } from "@workspace/api-client-react";
import { Redirect } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, User as UserIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListUsersQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function UsersList() {
  const { user: currentUser } = useAuth();
  const { data: users, isLoading } = useListUsers();
  const updateRoleMutation = useUpdateUserRole();
  const queryClient = useQueryClient();

  if (currentUser?.role !== "super") return <Redirect to="/" />;

  const handleRoleChange = async (userId: string, newRole: "super" | "sub") => {
    if (userId === currentUser?.id) {
      toast.error("You cannot change your own role");
      return;
    }
    
    try {
      await updateRoleMutation.mutateAsync({ id: userId, data: { role: newRole } });
      toast.success("User role updated");
      queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
    } catch (e) {
      toast.error("Failed to update role");
    }
  };

  return (
    <AppLayout>
      <PageHeader 
        title="Users" 
        description="Manage user access and permissions"
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200/60">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-right">Access Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users?.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                        {user.profileImageUrl ? (
                          <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <UserIcon className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">
                          {user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Unknown User'}
                        </div>
                        <div className="text-slate-500 text-xs">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {format(new Date(user.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        user.role === 'super' 
                          ? 'bg-purple-50 text-purple-700 border-purple-200' 
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {user.role === 'super' && <Shield className="w-3 h-3 mr-1" />}
                        {user.role === 'super' ? 'Super Admin' : 'Sub User'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Select 
                        value={user.role} 
                        onValueChange={(val: any) => handleRoleChange(user.id, val)}
                        disabled={user.id === currentUser?.id || updateRoleMutation.isPending}
                      >
                        <SelectTrigger className="w-[140px] ml-auto h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="super">Super Admin</SelectItem>
                          <SelectItem value="sub">Sub User</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
