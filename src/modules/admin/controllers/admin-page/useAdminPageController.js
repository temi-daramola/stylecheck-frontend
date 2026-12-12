import { useAuth } from '@/application';
import { useSupervisorsList, useAddSupervisorForm, useAddAccountForm, useSupervisorActions } from '@/modules/admin/hooks';

export const useAdminPageController = () => {
  const { user } = useAuth();
  const list = useSupervisorsList();
  const addForm = useAddSupervisorForm();
  const accountForm = useAddAccountForm();
  const actions = useSupervisorActions();

  return { currentUserId: user?.id, list, addForm, accountForm, actions };
};
