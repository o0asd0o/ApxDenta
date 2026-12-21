import type { LoginFormType } from '@repo/schemas';
import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Label,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { GoogleSVG } from '@/assets/google';

type Props = {
  form: UseFormReturn<LoginFormType>;
  isPending: boolean;
  isPendingSocial: boolean;
  onLogin: (values: { email: string; password: string }) => void;
  onSocialLogin: () => void;
};

const LoginFormFields: React.FC<Props> = ({
  form,
  isPending,
  isPendingSocial,
  onLogin,
  onSocialLogin,
}) => {
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) =>
          onLogin({
            email: values.email,
            password: values.password,
          }),
        )}
        className="space-y-6"
      >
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
                  {...field}
                  type="email"
                  placeholder="me@gmail.com"
                  className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                  autoComplete="email"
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
                  type="password"
                  placeholder="••••••••••"
                  className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                  autoComplete="current-password"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-3">
          <Button
            type="submit"
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
            isLoading={isPending}
            disabled={isPendingSocial}
          >
            Login
          </Button>
          <div className="flex items-center gap-2">
            <FormField
              control={form.control}
              name="remember"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      className="mb-0"
                      checked={!!field.value}
                      onCheckedChange={(val) => field.onChange(!!val)}
                      id="remember"
                    />
                  </FormControl>
                  <Label className="text-xs" htmlFor="remember">
                    Remember me
                  </Label>
                </FormItem>
              )}
            />

            <Link
              to="/forgot-password"
              className="ml-auto inline-block text-xs underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 text-gray-500 bg-card">or</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full h-12 border-gray-300 bg-gray-50 hover:bg-gray-100 gap-2"
          disabled={isPending}
          isLoading={isPendingSocial}
          onClick={onSocialLogin}
        >
          <GoogleSVG />
          Sign in with Google
        </Button>

        <div className="text-center">
          <span className="text-sm text-gray-600">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-blue-600 font-medium hover:text-blue-700"
            >
              Sign up
            </Link>
          </span>
        </div>
      </form>
    </Form>
  );
};

export default LoginFormFields;
