import { createSchema, string, secret } from '@/adapters/validation';
import { useInvalidate } from '@/adapters/query';
import { useForm, useMutationWithFeedback } from '@/common/hooks';
import { QUERY_KEYS } from '@/common/constants';
import { createAccountWithPassword } from '@/modules/admin/services/AdminServices.js';
import { AdminConstants } from '@/modules/admin/constants/AdminConstants.js';

const { MESSAGES, MAX_NAME_LENGTH } = AdminConstants;

// The admin picks the password and hands it over: it only has to be filled in.
const accountSchema = createSchema({
  name: string({ required: MESSAGES.NAME_REQUIRED, max: [MAX_NAME_LENGTH, MESSAGES.NAME_TOO_LONG] }),
  email: string({ required: MESSAGES.EMAIL_REQUIRED, email: MESSAGES.EMAIL_INVALID }),
  password: secret({ required: MESSAGES.PASSWORD_REQUIRED }),
});

/** Adds a supervisor account with a password the admin chooses. No invitation email is sent. */
export const useAddAccountForm = () => {
  const invalidate = useInvalidate();

  const { mutateAsync } = useMutationWithFeedback({
    mutationFn: createAccountWithPassword,
    errorMessage: MESSAGES.ACCOUNT_FALLBACK_ERROR,
    silentError: true, // useForm shows the error (for example a duplicate email) under the form
    onSuccessCache: () => invalidate(QUERY_KEYS.ADMIN_SUPERVISORS),
  });

  return useForm({
    initialValues: { name: '', email: '', password: '' },
    schema: accountSchema,
    resetOnSuccess: true,
    onSubmit: (values) => mutateAsync(values),
  });
};
