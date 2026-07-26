import axios from 'axios';
import type { ApiErrorResponse } from '@/types/auth';

const statusMessages: Record<number, string> = {
  400: 'Please check your input and try again.',
  401: 'Your session expired. Please log in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource could not be found.',
  422: 'Some fields are invalid. Please review the form.',
  500: 'Something went wrong on our side. Please try again.',
};

export function getFriendlyErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Something went wrong. Please try again.';
  }

  const response = error.response;

  if (!response) {
    return 'Network error. Please check your connection and try again.';
  }

  const responseData = response.data as ApiErrorResponse | undefined;

  if (response.status === 400 && responseData?.errors?.length) {
    return responseData.errors[0].message;
  }

  return (
    responseData?.message ??
    statusMessages[response.status] ??
    'Something went wrong. Please try again.'
  );
}
