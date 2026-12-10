import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';

/**
 * In modern Phone OTP Authentication (Swiggy / Rapido architecture),
 * Registration and Login are unified into a single frictionless flow.
 * Any request to /register is seamlessly redirected to /login with returnUrl preserved.
 */
export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl');

  return (
    <Navigate
      to={returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : '/login'}
      replace
    />
  );
};
