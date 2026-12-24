import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { ContactFormData } from '../types/types';

const API_BASE = import.meta.env.REACT_APP_API_URL || '';

const EMAILJS_SERVICE_ID  = import.meta.env.REACT_APP_EMAILJS_SERVICE_ID  || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.REACT_APP_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY  = import.meta.env.REACT_APP_EMAILJS_PUBLIC_KEY  || '';

export default function useContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    handleSubmit,
    control,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm<ContactFormData>({
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const submitForm = async (data: ContactFormData, turnstileToken: string) => {
    // 1) Store in Firebase (only when configured). Firebase and EmailJS are
    // loaded on submit so they stay out of the initial page load.
    const { getFirebaseDatabase } = await import('../../firebase/firebaseConfig');
    const db = getFirebaseDatabase();
    if (db) {
      const { ref, push } = await import('firebase/database');
      const messagesRef = ref(db, 'messages');
      await push(messagesRef, {
        ...data,
        timestamp: new Date().toISOString(),
      });
    }

    // 2) Send email notification via EmailJS (if configured with real credentials)
    const emailjsReady = EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY
      && !EMAILJS_SERVICE_ID.startsWith('your_')
      && !EMAILJS_TEMPLATE_ID.startsWith('your_')
      && !EMAILJS_PUBLIC_KEY.startsWith('your_');
    if (emailjsReady) {
      try {
        const { default: emailjs } = await import('@emailjs/browser');
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name:  data.name,
            from_email: data.email,
            subject:    data.subject,
            message:    data.message,
          },
          { publicKey: EMAILJS_PUBLIC_KEY }
        );
      } catch (err) {
        console.warn('EmailJS notification failed (non-fatal):', err);
      }
    }

    // 3) Send to backend API (only if API_BASE is configured — skipped on localhost)
    if (API_BASE) {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, turnstileToken }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || 'Failed to send message.');
      }
    }

    reset();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 6000);
  };

  return {
    handleSubmit,
    control,
    errors,
    isValid,
    isSubmitting,
    submitted,
    submitForm,
  };
}
