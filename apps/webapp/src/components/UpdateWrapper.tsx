import { Form, Loader, SheetFooter } from '@repo/ui/components';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-client';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';

type Props<T extends {}> = {
  isLoading: boolean;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => Promise<void>;
  children: React.ReactNode;
};

const updateWrapper = <T extends {}>({
  isLoading,
  form,
  onSubmit,
  children,
}: Props<T>) => {
  if (form.formState.isLoading) {
    return (
      <Loader className="[&>svg]:size-[50px] [&>svg]:text-gray-300 h-full" />
    );
  }

  return (
    <Form {...form}>
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <AnimatePresence>
          <motion.div
            initial={{ y: 5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -5, opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="min-h-0 flex-1 overflow-y-auto px-6 py-4"
          >
            {children}
          </motion.div>
        </AnimatePresence>
        <SheetFooter className={DIALOG_DRAWER_FOOTER_CLASS}>
          <SheetFormActions
            submitLabel="Update"
            busy={isLoading}
            loadingText="Saving..."
            submitDisabled={!form.formState.isDirty}
          />
        </SheetFooter>
      </form>
    </Form>
  );
};

const UpdateWrapper = updateWrapper;

export default UpdateWrapper;
