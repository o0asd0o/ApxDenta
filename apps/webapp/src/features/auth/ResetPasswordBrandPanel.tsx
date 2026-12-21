import type React from 'react';

const ResetPasswordBrandPanel: React.FC = () => {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient.svg')] bg-cover relative overflow-hidden">
      <div className="flex flex-col justify-center px-16 text-white">
        <h2 className="text-sm font-normal mb-4 opacity-90">Almost there</h2>
        <h1 className="text-4xl font-semibold leading-tight">
          Set your new
          <br />
          password and regain
          <br />
          full access
        </h1>
      </div>
    </div>
  );
};

export default ResetPasswordBrandPanel;
