"use client";

import type { FormHTMLAttributes } from "react";

/** GET form that applies itself as soon as a select changes. */
export default function AutoSubmitForm(props: FormHTMLAttributes<HTMLFormElement>) {
  return (
    <form
      {...props}
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) event.currentTarget.requestSubmit();
      }}
    />
  );
}
