import type { RegistrationFormType } from '@repo/schemas';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

type Props = {
  form: UseFormReturn<RegistrationFormType>;
  isInvited: boolean;
  isPending: boolean;
  onSubmit: (values: RegistrationFormType) => void;
};

const RegistrationFormFields: React.FC<Props> = ({
  form,
  isInvited,
  isPending,
  onSubmit,
}) => {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  First name
                </FormLabel>
                <FormControl>
                  <Input
                    disabled={isInvited}
                    {...field}
                    value={field.value ?? ''}
                    placeholder="John"
                    className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Last name
                </FormLabel>
                <FormControl>
                  <Input
                    disabled={isInvited}
                    {...field}
                    value={field.value ?? ''}
                    placeholder="Doe"
                    className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Email
              </FormLabel>
              <FormControl>
                <Input
                  disabled={isInvited}
                  {...field}
                  value={field.value ?? ''}
                  type="email"
                  placeholder="john.doe@example.com"
                  className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Password
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••••"
                  className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="passwordConfirmation"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-gray-700">
                Confirm Password
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••••"
                  className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            'Create Account'
          )}
        </Button>

        <div className="text-center">
          <span className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-blue-600 font-medium hover:text-blue-700"
            >
              Sign in
            </Link>
          </span>
        </div>
      </form>
    </Form>
  );
};

export default RegistrationFormFields;
